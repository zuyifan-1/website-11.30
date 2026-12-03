# Cut every video frame out of its paper background and pack each clip into a WebP sprite sheet.
import os, math
from PIL import Image
from cutout import cutout

OUT = '../Yifan.Zu_Website/images/about-sprite'
FW, FH = 405, 720
# every other source frame (24fps -> 12fps); clips share their boundary frame so they chain seamlessly
CLIPS = {'blink': range(0, 23, 2), 'smile': range(22, 53, 2), 'wave': range(52, 97, 2)}
os.makedirs(OUT, exist_ok=True)
for name, frames in CLIPS.items():
    frames = list(frames)
    cols = math.ceil(math.sqrt(len(frames) * FH / FW))
    rows = math.ceil(len(frames) / cols)
    sheet = Image.new('RGBA', (cols * FW, rows * FH), (0, 0, 0, 0))
    for k, i in enumerate(frames):
        bgra = cutout(f'all/f{i:04d}.jpg')
        im = Image.fromarray(bgra[:, :, [2, 1, 0, 3]]).resize((FW, FH), Image.LANCZOS)
        sheet.paste(im, ((k % cols) * FW, (k // cols) * FH))
        if i == 0:
            im.save(f'{OUT}/poster.webp', 'WEBP', quality=82, method=6)
    path = f'{OUT}/{name}.webp'
    sheet.save(path, 'WEBP', quality=78, method=6)
    print(name, 'frames', frames[0], '-', frames[-1], 'grid', cols, 'x', rows, sheet.size, os.path.getsize(path) // 1024, 'KB')
print('poster', os.path.getsize(f'{OUT}/poster.webp') // 1024, 'KB')
