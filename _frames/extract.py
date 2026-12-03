import cv2, sys, os
src, out, step = sys.argv[1], sys.argv[2], float(sys.argv[3])
os.makedirs(out, exist_ok=True)
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
print("fps", fps, "frames", n, "size", cap.get(3), cap.get(4), "dur", n / fps)
i = 0; k = 0
every = max(1, round(fps * step))
while True:
    ok, f = cap.read()
    if not ok: break
    if i % every == 0:
        cv2.imwrite(f"{out}/f{i:04d}.jpg", f); k += 1
    i += 1
print("wrote", k)
