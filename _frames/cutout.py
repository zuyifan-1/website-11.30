import cv2, numpy as np, sys, os, glob

SRC = 'all'
BG = np.array([207, 223, 240], dtype=np.int16)  # BGR of the video's paper background


def cutout(path):
    img = cv2.imread(path)
    h, w = img.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    flags = 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    seeds = [(x, 0) for x in range(0, w, 40)] + [(0, y) for y in range(0, int(h * 0.55), 40)] + [(w - 1, y) for y in range(0, int(h * 0.55), 40)]
    for x, y in seeds:
        if mask[y + 1, x + 1]: continue
        if np.abs(img[y, x].astype(np.int16) - BG).max() > 16: continue  # seed only on paper, not hair/bag
        cv2.floodFill(img, mask, (x, y), 0, (7, 7, 7), (7, 7, 7), flags)
    bg = mask[1:-1, 1:-1]
    bg = cv2.morphologyEx(bg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    alpha = 255 - bg
    alpha = cv2.erode(alpha, np.ones((3, 3), np.uint8), iterations=3)  # drop the pale anti-aliased rim
    alpha = cv2.GaussianBlur(alpha, (0, 0), 1.6)
    # the figure is cropped by the frame bottom: fade the last stretch out instead of a hard cut
    fade = np.ones(h, np.float32)
    start = int(h * 0.86)
    fade[start:] = np.linspace(1, 0, h - start) ** 1.4
    # sleeves run off the left/right frame edges in the lower half: soften those cut edges too
    side = np.ones((h, w), np.float32)
    ramp = np.linspace(0, 1, int(w * 0.06)) ** 0.8
    rows = np.clip((np.arange(h) - h * 0.5) / (h * 0.12), 0, 1)[:, None]
    side[:, :ramp.size] = 1 - rows * (1 - ramp[None, :])
    side[:, -ramp.size:] = 1 - rows * (1 - ramp[None, ::-1])
    alpha = (alpha.astype(np.float32) * fade[:, None] * side).astype(np.uint8)
    return np.dstack([img, alpha])


if __name__ == '__main__':
    for i in map(int, sys.argv[1:]):
        out = cutout(f'{SRC}/f{i:04d}.jpg')
        cv2.imwrite(f'cut_{i:04d}.png', out)
