# Each camera move as a speed "bump": rise time, fall time, smoothness.
import sys, os, numpy as np
sys.path.insert(0, 'tools'); os.environ['TRIM'] = '3'
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()): from ease import shots_of
FPS = 30
def bumps(shots):
    out = []
    for V in shots:
        s = np.linalg.norm(V, axis=1); n = len(s)
        s = np.convolve(s, np.ones(3) / 3, 'same')
        i = 1
        while i < n - 1:
            if s[i] >= s[i - 1] and s[i] >= s[i + 1] and s[i] >= 3:
                pk = s[i]; a = i
                while a > 0 and s[a - 1] < s[a] and s[a - 1] > .2 * pk: a -= 1
                b = i
                while b < n - 1 and s[b + 1] < s[b] and s[b + 1] > .2 * pk: b += 1
                lo_a, lo_b = s[a], s[b]
                if pk - max(lo_a, lo_b) >= .4 * pk:   # a real bump, not noise on a plateau
                    def cross(seg, lvl): return np.argmax(seg >= lvl)
                    up = s[a:i + 1]; dn = s[i:b + 1][::-1]
                    rise = (cross(up, .8 * pk) - cross(up, .2 * pk if up[0] < .2 * pk else up[0])) / FPS
                    fall = (cross(dn, .8 * pk) - cross(dn, .2 * pk if dn[0] < .2 * pk else dn[0])) / FPS
                    out.append(dict(peak=pk, dur=(b - a + 1) / FPS, rise=max(rise, 0), fall=max(fall, 0), edge_start=a == 0, edge_end=b == n - 1))
                i = b + 1
            else: i += 1
    return out
def flat(shots):  # share of shot time spent in a near-constant drift (speed change < 10 %/s per second)
    tot = c = 0
    for V in shots:
        s = np.convolve(np.linalg.norm(V, axis=1), np.ones(5) / 5, 'same'); acc = np.abs(np.diff(s)) * FPS
        c += ((acc < 10) & (s[1:] > 1)).sum(); tot += len(acc)
    return c / tot * 100
for nm, files in [('RICKS', ['r1', 'r2', 'r3', 'r4', 'r5']), ('OURS', ['ours'])]:
    sh = [x for f in files for x in shots_of(f'stats/{f}.json')]
    B = [b for b in bumps(sh) if b['peak'] < 150]
    inner = [b for b in B if not b['edge_start'] and not b['edge_end']]
    r = np.array([b['rise'] for b in inner]); f = np.array([b['fall'] for b in inner]); d = np.array([b['dur'] for b in inner])
    print(f"{nm}: bumps {len(B)} ({len(B) / sum(len(x) for x in sh) * FPS * 60:.0f}/min de plano), completos {len(inner)}")
    print(f"   duración loma med {np.median(d):.2f}s | subida 20→80% med {np.median(r):.2f}s | bajada med {np.median(f):.2f}s")
    print(f"   arranque suave (subida ≥0,15 s) {np.mean(r >= .15) * 100:.0f}% | frenado suave {np.mean(f >= .15) * 100:.0f}% | de golpe (≤1 cuadro) subida {np.mean(r <= 1 / FPS) * 100:.0f}% bajada {np.mean(f <= 1 / FPS) * 100:.0f}%")
    print(f"   lomas que empiezan justo en el corte {np.mean([b['edge_start'] for b in B]) * 100:.0f}% | tiempo en deriva constante {flat(sh):.0f}%")
