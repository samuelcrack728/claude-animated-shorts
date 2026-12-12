import sys, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, 'tools'); import os; os.environ['TRIM'] = '2'
from ease import shots_of
fig, ax = plt.subplots(2, 1, figsize=(12, 7), dpi=90)
for a, (nm, files) in zip(ax, [('RicksClips (r2, r4)', ['r2', 'r4']), ('Nuestra prueba (cable)', ['ours'])]):
    t0 = 0
    for f in files:
        for V in shots_of(f'stats/{f}.json')[:14 if f != 'ours' else 12]:
            s = np.linalg.norm(V, axis=1); x = t0 + np.arange(len(s)) / 30
            a.plot(x, s, lw=1.4); a.axvline(t0, color='#bbb', lw=.6); t0 = x[-1] + .3
    a.set_title(nm); a.set_ylabel('velocidad cámara (%/s)'); a.set_ylim(0, 80)
ax[1].set_xlabel('segundos (planos uno tras otro; líneas grises = cortes)')
plt.tight_layout(); plt.savefig('curvas.png')
