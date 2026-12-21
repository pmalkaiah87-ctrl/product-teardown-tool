import os
from PIL import Image

root = r"C:\Users\a3574\Desktop\家居健身事业部\家居健身事业部产品营销资料"
out = r"C:\Users\a3574\Documents\deepseek-harness\default-workspace\product-teardown-tool\img"
os.makedirs(out, exist_ok=True)

tread = os.path.join(root, "SP1025101-YB & SP1025102-YB 平板走步机", "白底主图.jpg")
bike = os.path.join(root, "SP1025001-YB 动感单车-黄黑色-镂空款", "2026新01单车详情页", "01动感单车.17.jpg")
shelf1 = os.path.join(root, "TS0125001-B 竹节置物架-四层", "主图+详情", "1_画板 1.jpg")
shelf2 = os.path.join(root, "TS0225001+TS0325001 葫芦孔置物架", "木板款资料TS0225001-B", "产品图片", "主图 (1).jpg")
shelf3 = os.path.join(root, "TS0225001+TS0325001 葫芦孔置物架", "铁板款资料TS0325001-B", "产品图片", "主图 (1).jpg")
bed_base = os.path.join(root, "基础款铁架床（圆脚）", "基础款", "1")
bed_head = os.path.join(root, "床头款铁架床图片")

pairs = [
    ("wp200", tread),
    ("sb500", bike),
    ("tm1025101", tread),
    ("tm1025102", tread),
    ("bk1025001", bike),
    ("ts0125001", shelf1),
    ("ts0225001", shelf2),
    ("ts0325001", shelf3),
    ("bed2401", os.path.join(bed_base, "单人床", "尺寸.jpg")),
    ("bed2402", os.path.join(bed_base, "双人床", "尺寸138x188.jpg")),
    ("bed2403", os.path.join(bed_base, "双人床", "尺寸158x198.jpg")),
    ("bed2501", os.path.join(bed_head, "场景一", "单人床", "白底.jpg")),
    ("bed2502", os.path.join(bed_head, "场景一", "双人床", "白底.jpg")),
    ("bed2503", os.path.join(bed_head, "场景二", "双人", "白底.jpg")),
]

for name, src in pairs:
    if not os.path.exists(src):
        print("MISSING", name, src)
        continue
    im = Image.open(src).convert("RGB")
    im.thumbnail((900, 900), Image.LANCZOS)
    dst = os.path.join(out, name + ".jpg")
    im.save(dst, "JPEG", quality=82, optimize=True)
    print("OK", name, im.size, os.path.getsize(dst))
