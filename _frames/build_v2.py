# Build the About character: a sharp, fully-outpainted base (Nano Banana edit of video frame 0)
# plus per-clip sprite sheets that only cover the region the video animates.
# Every animated frame = base with the colour-matched, sharpened video frame blended in under a
# feathered mask, so idle shows the crisp base and the clips stay pixel-aligned with it.
import os, math, json
import cv2, numpy as np
from PIL import Image

OUT = '../Yifan.Zu_Website/images/about-sprite'
BASE = cv2.imread('gen/images/out_f0.png')           # 1086x1448, hand on table, hair complete
WAVE_BASE = cv2.imread('gen/images/out_nohand.png')  # same base with the resting forearm removed (arm is raised)
H, W = BASE.shape[:2]
SCALE = 936 / W                                      # 2x of the 468px CSS width
CLIPS = {'blink': list(range(0, 23, 2)), 'smile': list(range(22, 53, 2)), 'wave': list(range(52, 97, 2))}
BG = np.array([198, 215, 238], np.float32)             # BGR of the generated paper background
sift = cv2.SIFT_create(4000)


def affine(src, dst):
    k1, d1 = sift.detectAndCompute(cv2.cvtColor(src, cv2.COLOR_BGR2GRAY), None)
    k2, d2 = sift.detectAndCompute(cv2.cvtColor(dst, cv2.COLOR_BGR2GRAY), None)
    m = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .75 * b.distance]
    M, _ = cv2.estimateAffinePartial2D(np.float32([k1[a.queryIdx].pt for a in m]),
                                       np.float32([k2[a.trainIdx].pt for a in m]), ransacReprojThreshold=4)
    return M


video = lambda i: cv2.imread(f'all/f{i:04d}.jpg')
MV = affine(video(0), BASE)
warp = lambda im, M=MV: cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

# region of the canvas the video covers, shrunk and feathered so seams never sit on its hard edge
rect = cv2.warpAffine(np.full((1280, 720), 255, np.uint8), MV, (W, H))
rect = cv2.erode(rect, np.ones((5, 5), np.uint8), iterations=8)
rect = cv2.GaussianBlur(rect.astype(np.float32) / 255, (0, 0), 14)

# per-channel colour transfer video -> base, measured on frame 0 inside the covered region
v0 = warp(video(0)).astype(np.float32)
sel = rect > .9
gain = BASE[sel].astype(np.float32).std(0) / v0[sel].std(0)
bias = BASE[sel].astype(np.float32).mean(0) - v0[sel].mean(0) * gain


def video_frame(i):
    f = warp(video(i)).astype(np.float32) * gain + bias
    blur = cv2.GaussianBlur(f, (0, 0), 1.3)
    return np.clip(f + .7 * (f - blur), 0, 255)          # unsharp mask: the source is soft


VIDEO_PAPER = np.array([207, 223, 240], np.int16)


def video_fg(i):
    """Figure mask of a video frame: everything not edge-connected to the paper background."""
    img = video(i)
    h, w = img.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    flags = 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    for x, y in [(x, 0) for x in range(0, w, 40)] + [(0, y) for y in range(0, int(h * .55), 40)] + [(w - 1, y) for y in range(0, int(h * .55), 40)]:
        if mask[y + 1, x + 1] or np.abs(img[y, x].astype(np.int16) - VIDEO_PAPER).max() > 16: continue
        cv2.floodFill(img, mask, (x, y), 0, (7, 7, 7), (7, 7, 7), flags)
    fg = 255 - mask[1:-1, 1:-1]
    # paper pockets enclosed by hair/arms are not edge-connected: drop those by colour as well
    paper = (np.abs(img.astype(np.int16) - VIDEO_PAPER).max(2) <= 9).astype(np.uint8) * 255
    paper = cv2.morphologyEx(paper, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    fg[paper > 0] = 0
    fg = cv2.erode(fg, np.ones((5, 5), np.uint8), iterations=3)
    fg = cv2.warpAffine(fg, MV, (W, H), borderValue=255)
    return cv2.GaussianBlur(fg.astype(np.float32) / 255, (0, 0), 4)


def change_mask(frames):
    ref = video_frame(frames[0])
    acc = np.zeros((H, W), np.float32)
    for i in frames:
        d = cv2.GaussianBlur(np.abs(video_frame(i) - ref).max(2), (0, 0), 4)
        acc = np.maximum(acc, d)
    m = (acc > 24).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = cv2.dilate(m, np.ones((5, 5), np.uint8), iterations=12)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((41, 41), np.uint8))
    m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 18)
    return np.clip(m * 1.6, 0, 1) * rect


def alpha_of(img):
    """Transparent background: flood-fill the paper from the top/side edges, keep the table strip."""
    h, w = img.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    flags = 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    seeds = [(x, 0) for x in range(0, w, 30)] + [(0, y) for y in range(0, TABLE_Y - 4, 30)] + [(w - 1, y) for y in range(0, TABLE_Y - 4, 30)]
    for x, y in seeds:
        if mask[y + 1, x + 1] or np.abs(img[y, x].astype(np.float32) - BG).max() > 14: continue
        cv2.floodFill(img, mask, (x, y), 0, (6, 6, 6), (6, 6, 6), flags)
    a = 255 - mask[1:-1, 1:-1]
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    a = cv2.erode(a, np.ones((3, 3), np.uint8), iterations=3)  # the render has a pale rim on the hair
    a = cv2.GaussianBlur(a, (0, 0), 1.1).astype(np.float32)
    # the desk strip: fade its left/right ends and its front edge so it reads as a soft surface
    xs = np.linspace(0, 1, w)
    ends = np.clip(np.minimum(xs, 1 - xs) / .25, 0, 1) ** 1.5
    rows = np.arange(h)
    depth = np.clip(1 - (rows - TABLE_Y) / (h - TABLE_Y), 0, 1) ** .7
    table = (ends[None, :] * depth[:, None] * 220).astype(np.float32)
    on_desk = (np.abs(img.astype(np.int16) - TABLE_RGB).max(2) > 40).astype(np.uint8) * 255
    on_desk = cv2.GaussianBlur(cv2.morphologyEx(on_desk, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)), (0, 0), 1.5).astype(np.float32)
    a = np.where(rows[:, None] >= TABLE_Y, np.maximum(table, on_desk), a)
    return a.clip(0, 255).astype(np.uint8)


# desk top edge: first row where the far-left column turns from paper to wood
col = BASE[:, 8].astype(np.int16)
TABLE_Y = int(np.argmax(np.abs(col - BG).max(1) > 20 + 0 * col[:, 0]))
TABLE_RGB = BASE[min(H - 1, TABLE_Y + 40), 8].astype(np.int16)
print('table top', TABLE_Y, 'colour', TABLE_RGB)

# lower body swap for the wave: the resting hand leaves the desk once the arm is raised
lower = np.zeros((H, W), np.float32)
lower[int(H * .74):, int(W * .20):int(W * .92)] = 1
lower = cv2.GaussianBlur(lower, (0, 0), 16)


def compose(i, m, ramp, lift):
    base = BASE.astype(np.float32)
    if lift: base = base * (1 - lower[..., None] * lift) + WAVE_BASE.astype(np.float32) * lower[..., None] * lift
    v = video_frame(i)
    # never paint the video's paper background over the (wider) generated hair
    fg = video_fg(i)
    k = (m * ramp * fg)[..., None]
    out = base * (1 - k) + v * k
    return out.clip(0, 255).astype(np.uint8)


def to_rgba(bgr):
    a = alpha_of(bgr.copy())
    return cv2.cvtColor(np.dstack([bgr, a]), cv2.COLOR_BGRA2RGBA)


os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
size = (round(W * SCALE), round(H * SCALE))
base_rgba = Image.fromarray(to_rgba(BASE)).resize(size, Image.LANCZOS)
base_rgba.save(f'{OUT}/base.webp', 'WEBP', quality=86, method=6)

meta = {'width': size[0], 'height': size[1], 'clips': {}}
masks = {name: change_mask(fr) for name, fr in CLIPS.items()}
# blink / smile only move the face; keep their patches off the hair outline
face = np.zeros((H, W), np.float32)
face[int(H * .20):int(H * .50), int(W * .22):int(W * .72)] = 1
face = cv2.GaussianBlur(face, (0, 0), 20)
for name in ('blink', 'smile'): masks[name] = masks[name] * face
masks['wave'] = np.maximum(masks['wave'], masks['smile'])   # wave starts from the smile pose
for name, frames in CLIPS.items():
    m = masks[name]
    n = len(frames)
    cover = np.maximum(m, lower) if name == 'wave' else m
    ys, xs = np.where(cover > .02)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    # the wave changes the silhouette (raised arm, desk, hair edges), so it replaces the whole base
    # instead of being layered on it: semi-transparent overlay pixels would let the base show through
    if name == 'wave': x0, y0, x1, y1 = 0, 0, W, H
    cells = []
    for k, i in enumerate(frames):
        # blink: fade the video patch in/out at both ends so the crisp base never "pops"
        # smile: fade in only (it is reversed back to frame 0 by the player)
        ramp = min(1, k / 2) if name != 'wave' else 1
        if name == 'blink': ramp = min(ramp, (n - 1 - k) / 2, 1)
        lift = 0 if name != 'wave' else min(1, k / 3)
        rgba = to_rgba(compose(i, m, ramp, lift))
        cells.append(Image.fromarray(rgba[y0:y1, x0:x1]))
    cw, ch = round((x1 - x0) * SCALE), round((y1 - y0) * SCALE)
    cols = math.ceil(math.sqrt(n * ch / cw)); rows = math.ceil(n / cols)
    sheet = Image.new('RGBA', (cols * cw, rows * ch))
    for k, c in enumerate(cells):
        sheet.paste(c.resize((cw, ch), Image.LANCZOS), ((k % cols) * cw, (k // cols) * ch))
    sheet.save(f'{OUT}/{name}.webp', 'WEBP', quality=78 if name == 'wave' else 82, method=6)
    meta['clips'][name] = {'full': name == 'wave', 'frames': n, 'cols': cols, 'rows': rows,
                           'x': round(x0 * SCALE), 'y': round(y0 * SCALE), 'w': cw, 'h': ch}
    print(name, meta['clips'][name], os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')
print('base', os.path.getsize(f'{OUT}/base.webp') // 1024, 'KB')
print(json.dumps(meta))
