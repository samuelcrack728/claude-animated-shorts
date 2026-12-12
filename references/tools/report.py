# Summarise camstats JSON files: cuts, shot lengths, camera-motion %, movement segments, clarity, shadows.
import json, sys, numpy as np
FPS = 30
TH_T, TH_Z, TH_R = 1.0, 1.0, 0.5      # perceptible: translation %width/s, zoom %/s, roll deg/s
CLASSES = [(3, 'sutil'), (8, 'suave'), (20, 'clara'), (1e9, 'fuerte')]

def med(a, k=5):
    a = np.asarray(a, float); out = a.copy(); r = k // 2
    for i in range(len(a)): out[i] = np.median(a[max(0, i - r):i + r + 1])
    return out

def analyse(path):
    d = json.load(open(path)); R = d['rows'][1:]; w = d['w']; n = len(R)
    hc = np.array([r['hcorr'] for r in R]); mad = np.array([r['mad'] for r in R])
    inl = np.array([r.get('inl', 0) for r in R])
    dup = mad < 0.35
    dis = np.convolve(1 - hc, np.ones(5), 'same')          # crossfades: gradual colour change over several frames
    cutf = (hc < .6) | ((mad > 28) & (inl < .3)) | np.array(['tx' not in r for r in R]) | (dis > .25)
    # cut events: merge flagged frames closer than 3
    cuts = []; i = 0
    while i < n:
        if cutf[i]:
            j = i
            while j + 1 < n and (cutf[j + 1] or (j + 2 < n and cutf[j + 2])): j += 1
            cuts.append((i, j)); i = j + 1
        else: i += 1
    bounds = [0] + [c[0] for c in cuts] + [n]
    shots = [(a, b) for a, b in zip(bounds[:-1], bounds[1:]) if b - a >= 3]
    tsp = np.array([np.hypot(r.get('tx', 0), r.get('ty', 0)) for r in R]) / w * 100 * FPS
    zm = np.array([(r.get('s', 1) - 1) * 100 * FPS for r in R]); rt = np.array([r.get('rot', 0) * FPS for r in R])
    moving = np.zeros(n, bool); valid = np.zeros(n, bool); segs = []
    perc = np.zeros(n)
    for a, b in shots:
        idx = [k for k in range(a, b) if not cutf[k] and not dup[k]]
        if len(idx) < 3: continue
        T, Z, Rr = med(tsp[idx]), med(zm[idx]), med(rt[idx])
        mv = (T >= TH_T) | (abs(Z) >= TH_Z) | (abs(Rr) >= TH_R)
        p = np.maximum.reduce([T, abs(Z), abs(Rr) * 2])
        for k, m, q in zip(idx, mv, p): moving[k] = m; valid[k] = True; perc[k] = q
        # runs (fill gaps <= 3 frames)
        run = None
        for j, m in enumerate(mv):
            if m:
                if run and j - run[1] <= 4: run[1] = j
                else:
                    if run: segs.append(run + [idx, T, Z, Rr])
                    run = [j, j]
        if run: segs.append(run + [idx, T, Z, Rr])
    S = []
    for j0, j1, idx, T, Z, Rr in segs:
        dur = (j1 - j0 + 1) / FPS
        if dur < 0.2: continue
        sl = slice(j0, j1 + 1); pk = float(np.median(np.maximum.reduce([T[sl], abs(Z[sl]), abs(Rr[sl]) * 2])))
        kind = max([('paneo/desplazamiento', T[sl].mean()), ('zoom/push', abs(Z[sl]).mean()), ('giro (roll)', abs(Rr[sl]).mean() * 2)], key=lambda x: x[1])[0]
        S.append(dict(t0=idx[j0] / FPS, dur=dur, peak=float(pk), meanT=float(T[sl].mean()), meanZ=float(Z[sl].mean()), meanR=float(Rr[sl].mean()), kind=kind,
                      cls=next(c for lim, c in CLASSES if pk < lim)))
    sh = lambda k: float(np.mean([r[k] for r in R]))
    shot_len = np.array([(b - a) / FPS for a, b in shots])
    vm = valid.sum()
    return dict(name=path, dur=n / FPS, cuts=len(cuts), cuts_per_min=len(cuts) / (n / FPS) * 60,
                trans_frames=float(np.mean([c[1] - c[0] + 1 for c in cuts])) if cuts else 0,
                shot_med=float(np.median(shot_len)), shot_mean=float(shot_len.mean()),
                dup_pct=float(dup.mean() * 100), moving_pct=float(moving.sum() / max(1, vm) * 100), clear_pct=float((perc[valid] >= 3).mean() * 100) if vm else 0, strong_pct=float((perc[valid] >= 8).mean() * 100) if vm else 0,
                still_pct=float((valid & ~moving).sum() / max(1, vm) * 100),
                cls_pct={c: float(sum(s['dur'] for s in S if s['cls'] == c) / max(1e-9, sum(s['dur'] for s in S)) * 100) for _, c in CLASSES},
                seg_n=len(S), seg_dur_med=float(np.median([s['dur'] for s in S])) if S else 0, seg_dur_mean=float(np.mean([s['dur'] for s in S])) if S else 0,
                seg_peak_med=float(np.median([s['peak'] for s in S])) if S else 0,
                kind_pct={k: float(sum(s['dur'] for s in S if s['kind'] == k) / max(1e-9, sum(s['dur'] for s in S)) * 100) for k in ('paneo/desplazamiento', 'zoom/push', 'giro (roll)')},
                speed_med=float(np.median(perc[valid])) if vm else 0, speed_p90=float(np.percentile(perc[valid], 90)) if vm else 0,
                shadow=sh('shadow') * 100, ink=sh('ink') * 100, Lp5=sh('Lp5'), Lp50=sh('Lp50'), Lp95=sh('Lp95'),
                contrast=sh('Lp95') - sh('Lp5'), sh_a=sh('sh_a'), sh_b=sh('sh_b'), sat=sh('sat') * 100, segs=S)

if __name__ == '__main__':
    out = [analyse(p) for p in sys.argv[1:]]
    json.dump(out, open('stats/summary.json', 'w'), indent=1, ensure_ascii=False)
    for o in out:
        print(f"{o['name']}: {o['dur']:.1f}s cuts {o['cuts']} ({o['cuts_per_min']:.0f}/min, trans {o['trans_frames']:.1f}f) shot med {o['shot_med']:.2f}s | dup {o['dup_pct']:.0f}% | moving {o['moving_pct']:.0f}% (>=3: {o['clear_pct']:.0f}%, >=8: {o['strong_pct']:.0f}%) | segs {o['seg_n']} dur med {o['seg_dur_med']:.2f}s mean {o['seg_dur_mean']:.2f} peak med {o['seg_peak_med']:.1f} | speed med {o['speed_med']:.1f} p90 {o['speed_p90']:.1f}")
        print('   cls', {k: round(v) for k, v in o['cls_pct'].items()}, 'kind', {k: round(v) for k, v in o['kind_pct'].items()})
        print(f"   shadow {o['shadow']:.1f}% ink {o['ink']:.1f}% L5/50/95 {o['Lp5']:.0f}/{o['Lp50']:.0f}/{o['Lp95']:.0f} tint a {o['sh_a']:.1f} b {o['sh_b']:.1f} sat {o['sat']:.0f}%")
