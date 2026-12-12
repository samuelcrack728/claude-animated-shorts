# light/shadow metrics on rendered stills, same formulas and crop as camstats.py (ours)
import sys, glob, numpy as np, cv2
CX0, CX1, CY0, CY1 = .02, .80, .09, .84; CAP = (.575, .68)
V = []
for f in sorted(glob.glob(sys.argv[1] + '/s_*.jpg')):
    im = cv2.imread(f); H, W = im.shape[:2]
    im = im[int(H * CY0):int(H * CY1), int(W * CX0):int(W * CX1)]; im = cv2.resize(im, (360, int(360 * im.shape[0] / im.shape[1])))
    h, w = im.shape[:2]; m = np.ones((h, w), bool); m[int((CAP[0] - CY0) / (CY1 - CY0) * h):int((CAP[1] - CY0) / (CY1 - CY0) * h)] = False
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0][m] * 100 / 255; A = lab[..., 1][m] - 128; B = lab[..., 2][m] - 128
    gr = np.sqrt(cv2.Sobel(g, cv2.CV_32F, 1, 0) ** 2 + cv2.Sobel(g, cv2.CV_32F, 0, 1) ** 2)[m]
    sh = (gr < 40) & (L > 12) & (L < 45)
    V.append([np.percentile(L, 5), np.percentile(L, 50), np.percentile(L, 95), sh.mean() * 100, (L <= 12).mean() * 100, A[sh].mean(), B[sh].mean(), cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1][m].mean() / 2.55])
v = np.mean(V, 0)
print(f"L5 {v[0]:.0f} (14) | L50 {v[1]:.0f} (49) | L95 {v[2]:.0f} (86) | sombra {v[3]:.1f}% (26.4) | tinta {v[4]:.1f}% (8.8) | tinte a {v[5]:+.1f} (+13.9) b {v[6]:+.1f} (-2.7) | sat {v[7]:.0f}% (45)")
