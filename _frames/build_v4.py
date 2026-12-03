# About character, v4: the new greeting video (cgt-20261201120405-ojjt3.mp4, 3326x2494 landscape).
# Every frame is cropped to the figure, cut off its paper background, and packed into sprite
# sheets for ac-interactive.js to autoplay. Pure video frames only, so the outfit stays consistent.
import os, sys, math
import cv2, numpy as np
from PIL import Image

SRC = 'all2'
OUT = '../Yifan.Zu_Website/images/about-sprite'
X0, X1 = .05, .89              # horizontal crop (fractions of the source width); covers the wave
WORK = .5                      # matte is computed at half resolution, then upsampled
CW = 702                       # cell width: 1.5x the 468px CSS width
STEP = 2                       # 24fps source -> 12fps playback
SHEETS = {'greet-a': range(0, 33, STEP), 'greet-b': range(34, 65, STEP), 'greet-c': range(66, 97, STEP)}


SESSION = None


def matte(img):
    """Figure alpha from a segmentation model (the hand/sleeves are too close to the pink paper
    for a colour flood fill)."""
    global SESSION
    from rembg import new_session, remove
    if SESSION is None: SESSION = new_session('isnet-general-use')
    small = cv2.resize(img, None, fx=WORK, fy=WORK, interpolation=cv2.INTER_AREA)
    rgba = np.asarray(remove(Image.fromarray(small[..., ::-1]), session=SESSION))
    a = rgba[..., 3]
    return cv2.resize(a, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_LINEAR)


def frame(i, size):
    img = cv2.imread(f'{SRC}/f{i:04d}.jpg')
    H, W = img.shape[:2]
    img = img[:, int(W * X0):int(W * X1)]
    a = matte(img).astype(np.float32)
    h, w = a.shape
    # the figure runs off the frame at the top (crown) and bottom (arms): fade those cut edges
    rows = np.arange(h, dtype=np.float32)
    top = np.clip(rows / (h * .05), 0, 1) ** .7
    bot = np.clip((h - rows) / (h * .16), 0, 1) ** 1.3
    a *= (top * bot)[:, None]
    rgb = img.astype(np.float32)
    rgb = np.clip(rgb + .5 * (rgb - cv2.GaussianBlur(rgb, (0, 0), 2.0)), 0, 255)
    rgba = np.dstack([rgb[..., ::-1], a]).astype(np.uint8)
    return Image.fromarray(rgba).resize(size, Image.LANCZOS)


if __name__ == '__main__':
    probe = cv2.imread(f'{SRC}/f0000.jpg')
    ph, pw = probe.shape[:2]
    CH = round(CW * ph / (pw * (X1 - X0)))
    if len(sys.argv) > 1:          # preview mode: python3 build_v4.py 0 24 60 96
        ims = [frame(int(i), (CW // 2, CH // 2)) for i in sys.argv[1:]]
        s = Image.new('RGBA', (CW // 2 * len(ims), CH // 2), (226, 229, 220, 255))
        for k, im in enumerate(ims): s.alpha_composite(im, (k * (CW // 2), 0))
        s.convert('RGB').save('v4_preview.jpg'); sys.exit()
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
    for name, frames in SHEETS.items():
        frames = list(frames)
        cols, rows = 5, math.ceil(len(frames) / 5)
        sheet = Image.new('RGBA', (cols * CW, rows * CH))
        for k, i in enumerate(frames):
            im = frame(i, (CW, CH))
            sheet.paste(im, ((k % cols) * CW, (k // cols) * CH))
            if i == 0: im.save(f'{OUT}/poster.webp', 'WEBP', quality=84, method=6)
        sheet.save(f'{OUT}/{name}.webp', 'WEBP', quality=80, method=6)
        print(name, len(frames), 'frames', cols, 'x', rows, 'cell', CW, 'x', CH, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')
    print('poster', os.path.getsize(f'{OUT}/poster.webp') // 1024, 'KB')
