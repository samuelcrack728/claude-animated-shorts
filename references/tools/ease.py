# Ease-in / ease-out profile of camera motion inside each shot.
import json, sys, numpy as np
sys.path.insert(0, 'tools'); from report import med
FPS = 30
import os; TRIM = int(os.environ.get("TRIM", 0))
def shots_of(path):
    d = json.load(open(path)); R = d['rows'][1:]; w = d['w']; n = len(R)
    hc = np.array([r['hcorr'] for r in R]); mad = np.array([r['mad'] for r in R]); inl = np.array([r.get('inl', 0) for r in R])
    dis = np.convolve(1 - hc, np.ones(5), 'same')
    cut = (hc < .6) | ((mad > 28) & (inl < .3)) | np.array(['tx' not in r for r in R]) | (dis > .25)
    # velocity as a vector: pan x, pan y, zoom, roll (all in %/s-equivalent)
    V = np.array([[r.get('tx', 0) / w * 100 * FPS, r.get('ty', 0) / w * 100 * FPS, (r.get('s', 1) - 1) * 100 * FPS, r.get('rot', 0) * FPS * 2] for r in R])
    out = []; a = None
    for i in range(n + 1):
        if i < n and not cut[i]:
            a = i if a is None else a
        elif a is not None:
            if i - a >= 24 + 2 * TRIM: out.append(np.array([med(V[a + TRIM:i - TRIM, k], 7) for k in range(4)]).T)
            a = None
    return out
def profile(shots, bins=20):
    P = []; rin = []; rout = []; still = []; edge = []
    for V in shots:
        s = np.linalg.norm(V, axis=1); pk = np.percentile(s, 90)
        if pk < 2: still.append(1); continue
        still.append(0)
        x = np.linspace(0, 1, len(s)); P.append(np.interp(np.linspace(0, 1, bins), x, s / pk))
        i80 = np.argmax(s >= .8 * pk); j80 = len(s) - 1 - np.argmax(s[::-1] >= .8 * pk)
        rin.append(i80 / FPS); rout.append((len(s) - 1 - j80) / FPS)
        k = max(2, len(s) // 8); edge.append((s[:k].mean() / pk, s[-k:].mean() / pk))
    P = np.array(P); e = np.array(edge)
    return dict(n=len(P), prof=P.mean(0), ramp_in=np.median(rin), ramp_out=np.median(rout), start=np.median(e[:, 0]), end=np.median(e[:, 1]),
                eased_in=float((e[:, 0] < .6).mean() * 100), eased_out=float((e[:, 1] < .6).mean() * 100), still=float(np.mean(still) * 100))
ricks = [s for f in ['r1', 'r2', 'r3', 'r4', 'r5'] for s in shots_of(f'stats/{f}.json')]
ours = shots_of('stats/ours.json')
for nm, L in [('RICKS', ricks), ('OURS', ours)]:
    p = profile(L)
    print(nm, 'shots', p['n'], f"ramp-in {p['ramp_in']:.2f}s ramp-out {p['ramp_out']:.2f}s | start/peak {p['start']:.2f} end/peak {p['end']:.2f} | shots eased-in {p['eased_in']:.0f}% eased-out {p['eased_out']:.0f}% | nearly-still shots {p['still']:.0f}%")
    print('   profile (0→1 of shot):', ' '.join(f'{v:.2f}' for v in p['prof']))
