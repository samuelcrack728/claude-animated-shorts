# Frame-by-frame camera / cut / shadow analysis at 30 fps.
# usage: python3 -I camstats.py <video> <kind: ricks|ours> <out.json> [t_end]
import sys, json, subprocess, numpy as np, cv2

path, kind, outp = sys.argv[1], sys.argv[2], sys.argv[3]
t_end = float(sys.argv[4]) if len(sys.argv) > 4 else None
AW = 360  # analysis width (px)

# normalized crop of the *video picture* (fractions of picture width/height); caption band masked
if kind == 'ricks':   # phone screen recording 1180x2556; picture occupies y 180..2310 at full width
    PX0, PY0, PW, PH = 0, 180, 1180, 2130
    CAP = (.63, .74)
else:                 # our render, 1080x1920
    PX0, PY0, PW, PH = 0, 0, 1080, 1920
    CAP = (.575, .68)
CX0, CX1, CY0, CY1 = .02, .80, .09, .84   # avoids right-side buttons, top bar, bottom title (same fractions for both)

cw_, ch_ = int(PW * (CX1 - CX0)) // 2 * 2, int(PH * (CY1 - CY0)) // 2 * 2
w = AW; h = int(round(ch_ / cw_ * AW / 2)) * 2
cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf',
       f'fps=30,crop={PW}:{PH}:{PX0}:{PY0},crop={cw_}:{ch_}:{int(PW*CX0)}:{int(PH*CY0)},scale={w}:{h}',
       '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-']
if t_end: cmd[3:3] = ['-t', str(t_end)]
raw = subprocess.run(cmd, capture_output=True).stdout
n = len(raw) // (w * h * 3)
F = np.frombuffer(raw[:n * w * h * 3], np.uint8).reshape(n, h, w, 3)
# caption mask (in crop coordinates)
m = np.full((h, w), 255, np.uint8)
y0 = int((CAP[0] - CY0) / (CY1 - CY0) * h); y1 = int((CAP[1] - CY0) / (CY1 - CY0) * h)
m[max(0, y0):min(h, y1)] = 0

rows = []
prev = None
for i in range(n):
    g = cv2.cvtColor(F[i], cv2.COLOR_BGR2GRAY)
    hist = cv2.calcHist([F[i]], [0, 1, 2], m, [8, 8, 8], [0, 256] * 3); cv2.normalize(hist, hist)
    r = {'f': i}
    if prev is not None:
        pg, ph = prev
        r['hcorr'] = float(cv2.compareHist(ph, hist, cv2.HISTCMP_CORREL))
        r['mad'] = float(np.mean(cv2.absdiff(pg, g)[m > 0]))
        pts = cv2.goodFeaturesToTrack(pg, 400, .01, 6, mask=m)
        if pts is not None and len(pts) >= 12:
            nx, st, _ = cv2.calcOpticalFlowPyrLK(pg, g, pts, None, winSize=(21, 21), maxLevel=3)
            ok = st.ravel() == 1
            a, b = pts[ok].reshape(-1, 2), nx[ok].reshape(-1, 2)
            if len(a) >= 12:
                M, inl = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=1.0, maxIters=3000)
                if M is not None:
                    s = float(np.hypot(M[0, 0], M[1, 0])); rot = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
                    # translation of the frame centre
                    c = np.array([w / 2, h / 2]); cc = M[:, :2] @ c + M[:, 2]
                    r.update(tx=float(cc[0] - c[0]), ty=float(cc[1] - c[1]), s=s, rot=rot,
                             inl=float(inl.mean()), npts=int(len(a)))
    # shadows / light (Lab), caption band excluded
    lab = cv2.cvtColor(F[i], cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0][m > 0] * 100 / 255; A = lab[..., 1][m > 0] - 128; B = lab[..., 2][m > 0] - 128
    grad = cv2.Sobel(g, cv2.CV_32F, 1, 0) ** 2 + cv2.Sobel(g, cv2.CV_32F, 0, 1) ** 2
    flat = (np.sqrt(grad) < 40)[m > 0]               # exclude ink lines / edges
    sh = flat & (L > 12) & (L < 45)                    # shaded but not ink-black
    r.update(Lp5=float(np.percentile(L, 5)), Lp50=float(np.percentile(L, 50)), Lp95=float(np.percentile(L, 95)),
             shadow=float(sh.mean()), ink=float((L <= 12).mean()),
             sh_a=float(A[sh].mean()) if sh.any() else 0., sh_b=float(B[sh].mean()) if sh.any() else 0.,
             sat=float(cv2.cvtColor(F[i], cv2.COLOR_BGR2HSV)[..., 1][m > 0].mean() / 255))
    rows.append(r); prev = (g, hist)
json.dump({'video': path, 'kind': kind, 'w': w, 'h': h, 'n': n, 'rows': rows}, open(outp, 'w'))
print(path, n, 'frames', w, 'x', h)
