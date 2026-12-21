# 拆解台应用图标：3 个方案，输出 64x64 PNG（透明背景、圆角方形底）+ 512 预览 + 选型大图
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import os
import math

OUT = os.path.dirname(os.path.abspath(__file__))
N = 2048  # 超采样画布

SLATE_900 = (15, 23, 42)
SLATE_700 = (51, 65, 85)
SLATE_600 = (71, 85, 105)
SLATE_500 = (100, 116, 139)
SLATE_400 = (148, 163, 184)
SLATE_300 = (203, 213, 225)
SLATE_200 = (226, 232, 240)
SKY = (56, 189, 248)
SKY_SOFT = (125, 211, 252)

def rounded_gradient(size, radius, top, bottom, inset):
    grad = np.linspace(0, 1, size)[:, None]
    arr = np.zeros((size, size, 3), dtype=np.float32)
    for i in range(3):
        arr[:, :, i] = top[i] * (1 - grad) + bottom[i] * grad
    img = Image.fromarray(arr.astype(np.uint8), 'RGB').convert('RGBA')
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([inset, inset, size - inset, size - inset], radius=radius, fill=255)
    img.putalpha(mask)
    return img

def dashed_line(d, p1, p2, fill, width, dash, gap):
    x1, y1 = p1
    x2, y2 = p2
    length = math.hypot(x2 - x1, y2 - y1)
    if length == 0:
        return
    ux, uy = (x2 - x1) / length, (y2 - y1) / length
    pos = 0.0
    while pos < length:
        end = min(pos + dash, length)
        d.line([x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end], fill=fill, width=width)
        pos = end + gap

def hex_points(cx, cy, r):
    return [(cx + r * math.cos(math.radians(-90 + i * 60)), cy + r * math.sin(math.radians(-90 + i * 60))) for i in range(6)]

def base_layer(inset=64):
    radius = int((N - 2 * inset) * 0.22)
    img = rounded_gradient(N, radius, (36, 48, 66), (10, 16, 28), inset)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([inset + 2, inset + 2, N - inset - 2, N - inset - 2],
                        radius=radius - 2, outline=(255, 255, 255, 26), width=3)
    return img, d

def save(img, name):
    img64 = img.resize((64, 64), Image.LANCZOS)
    img64.save(os.path.join(OUT, name + '-64.png'))
    img.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, name + '-512.png'))
    return img64

# ---------- 方案 A：爆炸层叠 ----------
def icon_a():
    img, d = base_layer()
    cx = N // 2
    d.ellipse([cx - 34, 150, cx + 34, 218], fill=SKY)
    dashed_line(d, (cx, 236), (cx, 960), SKY, 16, 42, 30)
    for y, w, h, color in [(280, 720, 86, SLATE_200), (540, 720, 86, SLATE_300), (800, 720, 86, SLATE_500)]:
        d.rounded_rectangle([cx - w // 2, y, cx + w // 2, y + h], radius=30, fill=color)
    right = N - 200
    for y, w, color in [(1150, 520, SLATE_500), (1240, 380, SLATE_600), (1330, 240, SKY)]:
        d.rounded_rectangle([right - w, y, right, y + 46], radius=23, fill=color)
    return img

# ---------- 方案 B：六角螺母 + 清单 ----------
def icon_b():
    img, d = base_layer()
    cx, cy, r = 700, 900, 330
    pts = hex_points(cx, cy, r)
    for i in range(6):
        if i == 2:
            continue
        d.line([pts[i], pts[(i + 1) % 6]], fill=SLATE_300, width=70, joint='curve')
    d.ellipse([cx - 130, cy - 130, cx + 130, cy + 130], outline=SKY, width=44)
    right = N - 200
    for y, w, color in [(640, 700, SLATE_500), (800, 560, SLATE_400), (960, 380, SKY)]:
        d.rounded_rectangle([right - w, y, right, y + 62], radius=31, fill=color)
    return img

# ---------- 方案 C：2x2 装配方块 ----------
def icon_c():
    img, d = base_layer()
    size, gap = 560, 64
    total = size * 2 + gap
    x0 = (N - total) // 2
    y0 = (N - total) // 2
    specs = [
        (0, 0, SLATE_600, False),
        (1, 0, None, True),
        (0, 1, SLATE_500, False),
        (1, 1, SKY_SOFT, False),
    ]
    for col, row, color, dashed in specs:
        x = x0 + col * (size + gap)
        y = y0 + row * (size + gap)
        if dashed:
            dashed_line(d, (x, y), (x + size, y), SKY, 16, 44, 32)
            dashed_line(d, (x + size, y), (x + size, y + size), SKY, 16, 44, 32)
            dashed_line(d, (x + size, y + size), (x, y + size), SKY, 16, 44, 32)
            dashed_line(d, (x, y + size), (x, y), SKY, 16, 44, 32)
        else:
            d.rounded_rectangle([x, y, x + size, y + size], radius=64, fill=color)
    return img

icons = {'a': icon_a(), 'b': icon_b(), 'c': icon_c()}
names = {'a': 'A 爆炸层叠', 'b': 'B 螺母清单', 'c': 'C 方块装配'}

for k, im in icons.items():
    save(im, 'icon-' + k)

# 预览拼图：浅色卡片，3 列，每列 512 / 128 / 64
card = Image.new('RGBA', (1900, 1120), (247, 248, 250, 255))
d = ImageDraw.Draw(card)
font_path = 'C:/Windows/Fonts/msyh.ttc'
def font(sz):
    try:
        return ImageFont.truetype(font_path, sz)
    except Exception:
        return ImageFont.load_default()

for i, k in enumerate(['a', 'b', 'c']):
    im512 = Image.open(os.path.join(OUT, 'icon-' + k + '-512.png'))
    im128 = im512.resize((128, 128), Image.LANCZOS)
    im64 = im512.resize((64, 64), Image.LANCZOS)
    cx = 60 + i * 620
    card.paste(im512, (cx, 170), im512)
    d.text((cx, 90), names[k], fill=(15, 23, 42), font=font(38))
    card.paste(im128, (cx, 730), im128)
    d.text((cx + 150, 770), '128 px', fill=(100, 116, 139), font=font(26))
    card.paste(im64, (cx, 900), im64)
    d.text((cx + 90, 916), '64 px', fill=(100, 116, 139), font=font(26))
    if i < 2:
        d.line([(cx + 560, 80), (cx + 560, 1040)], fill=(226, 232, 240), width=3)

card.save(os.path.join(OUT, 'preview-3-options.png'))
print('done')
for k in ['a', 'b', 'c']:
    for s in ['-64', '-512']:
        p = os.path.join(OUT, 'icon-' + k + s + '.png')
        im = Image.open(p)
        print(' ', os.path.basename(p), im.size, im.mode)
