# Teardown Lab - GitHub Pages deploy script (Windows PowerShell compatible)
# Usage: cd product-teardown-tool ; powershell -ExecutionPolicy Bypass -File deploy-pages.ps1
# Requires: git; user env var GITHUB_PERSONAL_ACCESS_TOKEN with repo scope.
$ErrorActionPreference = 'Stop'

$src = $PSScriptRoot
$site = Join-Path (Split-Path $src -Parent) '.pages-site'
$remote = 'https://github.com/pmalkaiah87-ctrl/pmalkaiah87-ctrl.github.io.git'
$url = 'https://pmalkaiah87-ctrl.github.io/'

$token = (Get-ItemProperty -Path 'HKCU:\Environment' -Name GITHUB_PERSONAL_ACCESS_TOKEN -ErrorAction SilentlyContinue).GITHUB_PERSONAL_ACCESS_TOKEN
if (-not $token) { throw 'Missing user env var GITHUB_PERSONAL_ACCESS_TOKEN (needs repo scope)' }

# 上线前按当前种子产品自动重建每个产品的拆解图 SVG
Push-Location $src
try {
  node (Join-Path $src 'tools\build-product-diagrams.mjs')
  if ($LASTEXITCODE -ne 0) { throw "build-product-diagrams failed ($LASTEXITCODE)" }
} finally {
  Pop-Location
}

if (-not (Test-Path (Join-Path $site '.git'))) {
  if (Test-Path $site) { Remove-Item $site -Recurse -Force }
  New-Item -ItemType Directory -Path $site | Out-Null
  git -C $site init -b main | Out-Null
  git -C $site remote add origin $remote
}

Copy-Item (Join-Path $src 'index.html') $site -Force
Copy-Item (Join-Path $src 'styles.css') $site -Force
Copy-Item (Join-Path $src 'README.md') $site -Force
if (Test-Path (Join-Path $src 'img')) {
  if (Test-Path (Join-Path $site 'img')) { Remove-Item (Join-Path $site 'img') -Recurse -Force }
  Copy-Item (Join-Path $src 'img') $site -Recurse -Force
}
if (Test-Path (Join-Path $src 'icon')) {
  if (Test-Path (Join-Path $site 'icon')) { Remove-Item (Join-Path $site 'icon') -Recurse -Force }
  Copy-Item (Join-Path $src 'icon') $site -Recurse -Force
}
if (Test-Path (Join-Path $site 'js')) { Remove-Item (Join-Path $site 'js') -Recurse -Force }
Copy-Item (Join-Path $src 'js') $site -Recurse -Force
if (Test-Path (Join-Path $src 'diagrams')) {
  if (Test-Path (Join-Path $site 'diagrams')) { Remove-Item (Join-Path $site 'diagrams') -Recurse -Force }
  Copy-Item (Join-Path $src 'diagrams') $site -Recurse -Force
}
if (-not (Test-Path (Join-Path $site '.nojekyll'))) { New-Item -ItemType File -Path (Join-Path $site '.nojekyll') | Out-Null }

Set-Location $site
git add -A
$dirty = git status --porcelain
if (-not $dirty) { Write-Host 'No changes, skip.'; exit 0 }
git -c user.name='pmalkaiah87-ctrl' -c user.email='pmalkaiah87@gmail.com' commit -m ("update: " + (Get-Date -Format 'yyyy-MM-dd HH:mm')) | Out-Null

$ask = Join-Path $env:TEMP 'gh-askpass-deploy.cmd'
Set-Content -Path $ask -Value @(
  '@echo off',
  'echo %~1 | findstr /I /C:"Username" >nul',
  'if %errorlevel%==0 (echo x-access-token) else (echo %GIT_PASS%)'
) -Encoding ASCII
$env:GIT_PASS = $token
$env:GIT_ASKPASS = $ask
$env:GIT_TERMINAL_PROMPT = '0'
# Windows 系统代理（IE/WinINET）设置；git 默认不走系统代理，需显式传入
$inet = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings'
$proxy = (Get-ItemProperty -Path $inet -Name ProxyServer -ErrorAction SilentlyContinue).ProxyServer
$proxyOn = (Get-ItemProperty -Path $inet -Name ProxyEnable -ErrorAction SilentlyContinue).ProxyEnable
$gitProxy = @()
if ($proxyOn -eq 1 -and $proxy -and $proxy -notmatch '^(socks|socket)') {
  $env:HTTPS_PROXY = 'http://' + $proxy
  $env:HTTP_PROXY = 'http://' + $proxy
  $gitProxy = @('-c', ('http.proxy=http://' + $proxy), '-c', ('https.proxy=http://' + $proxy))
}
try {
  git -c credential.helper= @gitProxy push origin main
  if ($LASTEXITCODE -ne 0 -and $gitProxy.Count -gt 0) {
    Write-Host 'Proxy push failed, retry direct...'
    git -c credential.helper= -c http.proxy= -c https.proxy= push origin main
  }
  if ($LASTEXITCODE -ne 0) { throw "git push failed ($LASTEXITCODE)" }
  Write-Host ("Pushed. Page rebuilds in 1-2 min: " + $url)
} finally {
  Remove-Item $ask -Force -ErrorAction SilentlyContinue
  Remove-Item Env:\GIT_PASS -ErrorAction SilentlyContinue
}
