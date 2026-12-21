# 导出 B 方案全套图标（网站 favicon / PWA / maskable）
from PIL import Image
import os

OUT = os.path.dirname(os.path.abspath(__file__))
base = Image.open(os.path.join(OUT, 'icon-b-512.png')).convert('RGBA')

SIZES = [16, 32, 48, 64, 128, 180, 192, 512]
for s in SIZES:
    base.resize((s, s), Image.LANCZOS).save(os.path.join(OUT, 'icon-b-%d.png' % s))

# favicon.ico（多尺寸）
base.resize((256, 256), Image.LANCZOS).save(
    os.path.join(OUT, 'favicon.ico'),
    sizes=[(16, 16), (32, 32), (48, 48), (64, 64)]
)

# maskable：整块底色 + 80% 安全区，供 Android/PWA 使用
BG = (15, 23, 42, 255)
for size in [192, 512]:
    canvas = Image.new('RGBA', (size, size), BG)
    inner = base.resize((int(size * 0.8), int(size * 0.8)), Image.LANCZOS)
    off = (size - inner.size[0]) // 2
    canvas.paste(inner, (off, off), inner)
    canvas.save(os.path.join(OUT, 'icon-b-maskable-%d.png' % size))

print('exported:', ', '.join(str(s) for s in SIZES), '+ favicon.ico + maskable 192/512')
for name in ['icon-b-64.png', 'icon-b-192.png', 'icon-b-512.png', 'favicon.ico', 'icon-b-maskable-512.png']:
    im = Image.open(os.path.join(OUT, name))
    print(' ', name, im.size, im.mode)
