# About character, v3: the greeting video itself (blink -> smile -> wave), every frame cut off its
# paper background, sharpened, and packed into sprite sheets for ac-interactive.js to autoplay.
# No generated/outpainted art is mixed in, so clothes and hair stay consistent across frames.
import os, math
import cv2, numpy as np
from PIL import Image
from cutout import cutout

OUT = '../Yifan.Zu_Website/images/about-sprite'
CROP = 1050                    # keep the source down to the forearms; the rest fades out
CW, CH = 585, 853              # cell size: 1.25x the 468px CSS width
STEP = 2                       # 24fps source -> 12fps playback
SHEETS = {'greet-a': range(0, 33, STEP), 'greet-b': range(34, 65, STEP), 'greet-c': range(66, 97, STEP)}


def frame(i):
    bgra = cutout(f'all/f{i:04d}.jpg')[:CROP].astype(np.float32)
    rgb = bgra[..., :3]
    rgb = np.clip(rgb + .8 * (rgb - cv2.GaussianBlur(rgb, (0, 0), 1.4)), 0, 255)  # source is soft
    a = bgra[..., 3]
    fade = np.ones(CROP, np.float32)
    start = int(CROP * .84)
    fade[start:] = np.linspace(1, 0, CROP - start) ** 1.3
    a = a * fade[:, None]
    rgba = np.dstack([rgb[..., ::-1], a]).astype(np.uint8)
    return Image.fromarray(rgba).resize((CW, CH), Image.LANCZOS)


os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
for name, frames in SHEETS.items():
    frames = list(frames)
    cols = math.ceil(math.sqrt(len(frames) * CH / CW)); rows = math.ceil(len(frames) / cols)
    sheet = Image.new('RGBA', (cols * CW, rows * CH))
    for k, i in enumerate(frames):
        im = frame(i)
        sheet.paste(im, ((k % cols) * CW, (k // cols) * CH))
        if i == 0: im.save(f'{OUT}/poster.webp', 'WEBP', quality=84, method=6)
    sheet.save(f'{OUT}/{name}.webp', 'WEBP', quality=80, method=6)
    print(name, len(frames), 'frames', cols, 'x', rows, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')
print('poster', os.path.getsize(f'{OUT}/poster.webp') // 1024, 'KB')
