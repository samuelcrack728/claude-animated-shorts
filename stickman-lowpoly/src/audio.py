# Synthesized music bed + SFX, ducked under the voice. numpy only.
import numpy as np, subprocess, json, sys, wave
SR = 48000
rng = np.random.default_rng(7)
def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1, d=None):
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR)); e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R); return e
def lp(x, k):  # one-pole lowpass, k in (0,1)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += k * (x[i] - s); y[i] = s
    return y
def lp_fast(x, cutoff):
    # FFT brickwall-ish smooth lowpass
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x))
def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 - 1 / (1 + (f / max(cutoff, 1)) ** 4); return np.fft.irfft(X, len(x))
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def saw(f, tt): return 2 * ((f * tt) % 1) - 1
# ---------- SFX ----------
def whoosh(d=0.6, up=True):
    n = noise(d); tt = t_(d); out = np.zeros_like(n)
    seg = 2048
    for i in range(0, len(n), seg):
        c = 300 + 4000 * (i / len(n) if up else 1 - i / len(n))
        out[i:i + seg] = lp_fast(n[i:i + seg], c)
    return out * np.sin(np.pi * tt / d) ** 2 * 1.4
def boom(d=1.4):
    tt = t_(d); f = 90 * np.exp(-tt * 3) + 35
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.5)
    return (s + lp_fast(noise(d), 600) * np.exp(-tt * 6) * 0.8) * 0.9
def thud(d=0.4):
    tt = t_(d); return np.sin(2 * np.pi * np.cumsum(120 * np.exp(-tt * 12) + 50) / SR) * np.exp(-tt * 14)
def screech(d=0.9):
    tt = t_(d); f = 1400 * np.exp(-tt * 2.2) + 200
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * .3) * env(len(tt), .01, .3) * 0.5
def rumble(d=3):
    tt = t_(d); return lp_fast(noise(d), 120) * 3 * env(len(tt), .3, .8)
def ding(f=1318):
    tt = t_(1.2); s = 0
    for k, (ff, dl) in enumerate([(f, 0), (f * 1.5, 0.12)]):
        x = np.sin(2 * np.pi * ff * tt) * np.exp(-tt * 5); x = np.roll(x, int(dl * SR)); x[:int(dl * SR)] = 0; s = s + x
    return s * 0.5
def glitch(d=0.4):
    n = noise(d); step = 400; out = np.repeat(n[::step], step)[:len(n)]
    return np.round(out * 4) / 4 * 0.4 * env(len(n), .002, .05)
def riser(d=2.0):
    tt = t_(d); f = 200 * np.exp(tt * 1.6)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + hp_fast(noise(d), 2000) * 0.3) * (tt / d) ** 2
def pop():
    tt = t_(0.15); return np.sin(2 * np.pi * np.cumsum(600 + 900 * tt / .15) / SR) * np.exp(-tt * 30) * .5
def siren(d=1.8):
    tt = t_(d); f = 700 + 250 * np.sign(np.sin(2 * np.pi * 2.5 * tt))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 * env(len(tt), .1, .4)
def chime():
    tt = t_(2); s = 0
    for i, f in enumerate([1046, 1318, 1568, 2093]):
        x = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3); sh = int(i * 0.07 * SR); x = np.roll(x, sh); x[:sh] = 0; s = s + x
    return s * .25
def wave_sfx(d=3):
    tt = t_(d); return lp_fast(noise(d), 900) * 1.6 * env(len(tt), 1.0, 1.2)
def tick():
    tt = t_(0.06); return np.sin(2 * np.pi * 2500 * tt) * np.exp(-tt * 80) * .4
def hum(d=2):
    tt = t_(d); return (np.sin(2 * np.pi * 110 * tt) + .5 * np.sin(2 * np.pi * 220.5 * tt)) * .15 * env(len(tt), .3, .5)
def camera_click():
    tt = t_(.12); return hp_fast(noise(.12), 3000) * np.exp(-tt * 50) * .8
def crickets(d=1.6):
    tt = t_(d); car = np.sin(2 * np.pi * 4300 * tt); am = (np.sin(2 * np.pi * 28 * tt) > .3) * (np.sin(2 * np.pi * 2.2 * tt) > 0)
    return car * am * .18 * env(len(tt), .1, .3)
def ring(d=1.0):
    tt = t_(d); x = (np.sin(2 * np.pi * 1400 * tt) + np.sin(2 * np.pi * 1750 * tt)) * (np.sin(2 * np.pi * 20 * tt) > 0) * (tt % .5 < .35)
    return x * .2
def cartroll(d=2.5):
    tt = t_(d); return lp_fast(noise(d), 300) * 1.5 * (1 + .5 * np.sin(2 * np.pi * 9 * tt)) * env(len(tt), .2, .4)
def crunch():
    tt = t_(.25); return hp_fast(noise(.25), 1500) * np.exp(-tt * 18) * .5
def cash(): return ding(1760) * .8
def rain(d=6):  # soft rain bed: filtered noise + random droplet ticks
    n = lp_fast(hp_fast(noise(d), 400), 5200) * .55
    for _ in range(int(d * 40)):
        j = rng.integers(0, int((d - .05) * SR)); tk = t_(.03); n[j:j + len(tk)] += np.sin(2 * np.pi * rng.uniform(1800, 4200) * tk) * np.exp(-tk * 160) * rng.uniform(.1, .35)
    return n * env(len(n), .8, 1.2)
def thunder(d=3.2):
    tt = t_(d); return lp_fast(noise(d), 260) * np.exp(-tt * 1.3) * (1 + .6 * np.sin(tt * 9)) * 1.6
def tock():
    tt = t_(0.09); return np.sin(2 * np.pi * 1300 * tt) * np.exp(-tt * 60) * .45
def ticks(d=2.5):
    out = np.zeros(int(d * SR))
    for k in range(int(d * 2)):
        s = tick() if k % 2 == 0 else tock(); i = int(k * .5 * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out
def shatter():
    out = crunch() * 1.4; out = np.concatenate([out, np.zeros(int(.6 * SR))])
    for k in range(9):
        f = rng.uniform(2500, 6000); tt = t_(.3); s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 18) * .18; i = int(rng.uniform(0, .35) * SR); out[i:i + len(s)] += s
    return out
def birdsong(d=1.6, hi=1.0):  # a little songbird phrase: fast chirp sweeps
    out = np.zeros(int(d * SR)); k = 0; t0 = 0.0
    while t0 < d - .15:
        n = .07 + .05 * (k % 3); tt = t_(n); f0 = (2600 + 900 * ((k * 7) % 5) / 4) * hi; f1 = f0 * (1.35 if k % 2 else .7)
        ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(tt))) / SR; s = np.sin(ph) * np.sin(np.pi * tt / n) ** 2 * .35
        i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += n + (.03 if k % 4 else .12); k += 1
    return out
def birdsong_her(): return birdsong(1.6, 1.18)
def whistle(d=1.6):  # human whistle melody: pure tone with vibrato
    notes = [1568, 1760, 1976, 1760, 2093, 1976]; out = np.zeros(int(d * SR)); n = d / len(notes)
    for k, f in enumerate(notes):
        tt = t_(n); s = np.sin(2 * np.pi * f * tt + 3 * np.sin(2 * np.pi * 6 * tt)) * np.sin(np.pi * tt / n) ** .5 * .3
        i = int(k * n * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out + lp_fast(noise(d), 4000) * .015
def croak(d=.45):
    tt = t_(d); return (np.sign(np.sin(2 * np.pi * 95 * tt)) * .5 + np.sin(2 * np.pi * 190 * tt) * .3) * (np.sin(2 * np.pi * 28 * tt) > 0) * env(len(tt), .02, .15) * .35
def boing(d=.5):
    tt = t_(d); f = 220 + 500 * np.exp(-tt * 6) * (1 + .3 * np.sin(2 * np.pi * 14 * tt)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * .5
def splash(d=.8):
    tt = t_(d); return hp_fast(noise(d), 900) * np.exp(-tt * 7) * .7
def skid(d=1.1):
    tt = t_(d); return (lp_fast(noise(d), 2500) * .6 + np.sin(2 * np.pi * (900 + 120 * np.sin(2 * np.pi * 7 * tt)) * tt) * .25) * env(len(tt), .02, .3)
SFX = dict(tock=tock, ticks=ticks, shatter=shatter, rain=rain, thunder=thunder, crickets=crickets, ring=ring, cart=cartroll, crunch=crunch, cash=cash, whoosh=whoosh, whoosh_dn=lambda: whoosh(.6, False), boom=boom, thud=thud, screech=screech, rumble=rumble, ding=ding, glitch=glitch, riser=riser, pop=pop, siren=siren, chime=chime, wave=wave_sfx, tick=tick, hum=hum, click=camera_click, bird=birdsong, birdher=birdsong_her, whistle=whistle, croak=croak, boing=boing, splash=splash, skid=skid)

# ---------- MUSIC ----------
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def music(dur, bpm, chords, mood):
    beat = 60 / bpm; out = np.zeros(int((dur + 6) * SR))
    bar = beat * 4; nb = int(dur / bar) + 1
    for b in range(nb):
        root, kind = chords[b % len(chords)]
        tri = [0, 3, 7] if kind == 'm' else [0, 4, 7]
        t0 = b * bar; i0 = int(t0 * SR); tt = t_(bar)
        # pad
        pad = sum(saw(NOTE(root + 12 + iv) * (1 + det), tt) for iv in tri for det in (-.003, .003)) / 6
        pad = lp_fast(pad, 1200 if mood != 'dream' else 1800) * env(len(tt), .3, .3) * 0.22
        out[i0:i0 + len(tt)] += pad
        # bass 8ths
        for k in range(8 if mood != 'calm' else 2):
            ts = t0 + k * beat * (.5 if mood != 'calm' else 2); tb = t_(beat / 2 * .9)
            bs = np.sin(2 * np.pi * NOTE(root - 12) * tb) + .3 * saw(NOTE(root - 12), tb)
            j = int(ts * SR); out[j:j + len(tb)] += bs * np.exp(-tb * 6) * 0.28
        # arp plucks 16ths
        seq = [0, 1, 2, 1, 2, 0, 1, 2] if mood != 'tense' else [0, 2, 1, 2, 0, 2, 1, 0]
        for k in range(16 if mood != 'calm' else 4):
            ts = t0 + k * beat / (4 if mood != 'calm' else 1); tp = t_(.22)
            f = NOTE(root + 24 + tri[seq[k % 8]])
            pl = (np.sign(np.sin(2 * np.pi * f * tp)) * .3 + np.sin(2 * np.pi * f * tp)) * np.exp(-tp * 18)
            j = int(ts * SR); out[j:j + len(tp)] += pl * 0.06
        # drums
        for k in range(4 if mood != 'calm' else 0):
            ts = t0 + k * beat; j = int(ts * SR)
            kk = thud(.3) * .55; out[j:j + len(kk)] += kk
            hh = hp_fast(noise(.05), 6000) * np.exp(-t_(.05) * 80) * .12; jh = int((ts + beat / 2) * SR); out[jh:jh + len(hh)] += hh
            if k % 2 == 1:
                sn = lp_fast(noise(.18), 5000) * np.exp(-t_(.18) * 22) * .25; out[j:j + len(sn)] += sn
    return out[:int(dur * SR)]

VIDEOS = {
 'humanos': dict(dur=40.6, bpm=120, mood='fun', chords=[(57, 'm'), (53, 'M'), (55, 'M'), (52, 'm')], voicefile='audio/humanos_tight.wav', music_off=[(4.7, 6.4, .35), (13.45, 15.4, .7), (18.0, 20.3, .45), (28.7, 29.2, .2), (34.7, 36.5, .3), (36.5, 40.6, .15)],
   sfx=[(0.0, 'boom', .8), (0.02, 'whoosh', .8), (0.45, 'pop', .8), (0.9, 'thud', .6), (1.8, 'click', .8), (3.75, 'glitch', .3), (3.76, 'boom', .45), (4.25, 'crunch', 1.0), (4.8, 'crickets', 1.0), (6.4, 'whoosh', .5),
        (8.1, 'whoosh', .4), (9.3, 'ring', 1.0), (10.3, 'click', .6), (11.3, 'whoosh', .9), (11.35, 'riser', .5), (13.9, 'pop', .7), (15.0, 'thud', .6), (15.45, 'crickets', .8), (16.3, 'whoosh', .6), (18.0, 'whoosh_dn', .4),
        (20.3, 'cart', .9), (22.45, 'cart', 1.0), (23.3, 'cash', .9), (25.15, 'whoosh_dn', .5), (26.3, 'crickets', .6), (28.75, 'boom', .9), (28.76, 'glitch', .8), (30.5, 'hum', .8), (31.9, 'tick', .8), (32.5, 'tick', .8), (33.1, 'chime', .9),
        (36.55, 'glitch', 1.0), (37.4, 'boom', 1.0), (37.45, 'riser', .7), (39.4, 'glitch', .7)]),
 'tierra': dict(dur=43.0, bpm=112, mood='tense', chords=[(57, 'm'), (53, 'M'), (48, 'M'), (55, 'M')], music_off=[(26.5, 28.85, .35)],
   sfx=[(0.0, 'whoosh', .7), (1.36, 'screech', .9), (1.38, 'boom', .8), (2.25, 'whoosh', .5), (6.85, 'screech', .8), (6.87, 'boom', .7), (7.6, 'pop', .8), (11.7, 'boom', 1.0), (11.75, 'rumble', .9),
        (12.3, 'whoosh', .5), (13.6, 'thud', .8), (15.3, 'whoosh', .7), (17.0, 'whoosh', 1.0), (17.0, 'rumble', 1), (19.3, 'pop', .8), (20.85, 'rumble', 1), (21.2, 'boom', .7), (22.1, 'thud', .9), (22.5, 'thud', .7),
        (23.4, 'wave', 1.2), (25.3, 'boom', .9), (26.55, 'hum', .9), (28.85, 'riser', .8), (29.9, 'tick', 1), (30.9, 'tick', 1), (31.9, 'boom', 1.0), (32.95, 'thud', 1), (35.5, 'riser', .5), (37.1, 'boom', .6), (41.5, 'pop', .9)]),
 'gta': dict(dur=44.6, bpm=104, mood='dream', chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], music_off=[(40.15, 41.85, .15)],
   sfx=[(0.1, 'whoosh', .7), (0.15, 'boom', .6), (1.45, 'pop', .8), (5.5, 'glitch', .9), (5.55, 'chime', .6), (11.45, 'thud', 1), (11.47, 'pop', .6), (13.05, 'whoosh', .6), (15.3, 'chime', .4), (17.95, 'chime', .6),
        (22.75, 'glitch', .9), (22.78, 'thud', .7), (24.6, 'whoosh_dn', .4), (27.0, 'siren', .9), (30.0, 'ding', 1.0), (31.8, 'thud', .6), (33.4, 'whoosh', .6), (36.1, 'thud', 1), (36.15, 'glitch', .4), (37.5, 'riser', .9),
        (39.85, 'glitch', 1), (40.15, 'boom', .5), (42.9, 'glitch', .8), (43.38, 'pop', .8)]),
 'futuro': dict(dur=45.4, bpm=96, mood='dream', chords=[(50, 'm'), (58, 'M'), (53, 'M'), (57, 'M')], music_off=[(2.4, 4.65, .4)],
   sfx=[(0.1, 'whoosh', .7), (0.15, 'chime', .6), (4.1, 'click', .6), (4.65, 'riser', .5), (5.4, 'pop', .6), (6.6, 'hum', .8), (8.05, 'chime', .8), (8.06, 'boom', .4), (9.6, 'whoosh', .5), (12.3, 'whoosh', 1), (12.9, 'whoosh_dn', .7),
        (13.6, 'hum', .5), (16.2, 'whoosh', .6), (19.3, 'pop', .6), (19.9, 'pop', .6), (23.8, 'whoosh', .4), (28.6, 'boom', .5), (31.47, 'thud', .9), (33.1, 'whoosh', .6), (36.2, 'click', 1), (37.3, 'click', 1), (38.4, 'click', 1),
        (40.1, 'hum', 1), (43.74, 'boom', .6)]),
}

def load_voice(name, off, dur):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(off), '-i', f'audio/{name}.mp3', '-t', str(dur), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64); out = np.zeros(int(dur * SR)); out[:len(v)] = v[:len(out)]; return out

def pueblo_cfg():
    d = json.load(open('src/pueblo_words.json')); W = d['words']
    import re
    n = lambda x: re.sub(r'[^\wáéíóúñü]', '', x.lower())
    T = lambda k, w: [x for x in W if x['seg'] == k and n(x['w']) == n(w)][0]['s']
    S = lambda k: [x for x in W if x['seg'] == k][0]['s'] - .12
    dur = d['duration'] + .6
    sfx = [(0.0, 'boom', .8), (0.02, 'whoosh', .8), (0.5, 'cash', .9), (0.5, 'thud', .6), (T(1, 'dólar'), 'thud', 1.0), (T(1, 'dólar') + .02, 'cash', 1.0),
           (S(2), 'whoosh', .5), (T(2, 'abandonada') - .6, 'pop', .9), (S(3), 'crickets', .9), (S(3), 'whoosh_dn', .4), (S(4), 'chime', .9), (T(4, 'negocio'), 'cash', .8),
           (T(5, 'casas'), 'thud', 1.0), (T(5, 'tiendas'), 'thud', 1.0), (T(5, 'estación') + .25, 'thud', 1.0), (T(5, 'estación') + .25, 'boom', .4),
           (S(6), 'whoosh', .5), (T(6, 'encontró'), 'boom', .6), (T(6, 'encontró'), 'glitch', .3), (T(7, 'casas') - .3, 'click', 1.0), (T(7, 'casas') - .1, 'click', .8), (T(7, 'casas') + .1, 'click', .8), (S(7), 'hum', .7),
           (S(8), 'whoosh_dn', .4), (S(9), 'riser', .5), (T(9, 'mañana'), 'boom', .7), (S(10), 'hum', .8), (T(11, 'desaparece'), 'riser', .6), (T(11, 'noche') + .55, 'boom', 1.0), (T(11, 'noche') + .55, 'glitch', .8)]
    off = [(S(3), S(4), .4), (S(7), S(8), .3), (S(8), S(10), .35), (S(10), dur, .2)]
    return dict(dur=dur, bpm=118, mood='fun', chords=[(55, 'M'), (52, 'm'), (48, 'M'), (50, 'M')], voicefile=d['voice'], music_off=off, sfx=sfx)

# word-anchored SFX for the TTS videos: (seg, word or None for segment start, offset, sfx, level)
WORD_SFX = {
 'saturno': dict(bpm=100, mood='tense', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .7)], ev=[
   (0, 'saturno…', 0, 'boom', .8), (0, 'nunca', 0, 'whoosh_dn', .8), (0, 'suelo', 0, 'thud', 1), (1, 'anillos', 0, 'whoosh', .8), (1, 'millones', 0, 'crunch', .7), (1, 'hielo', 0, 'shatter', .5), (1, 'bala', 0, 'screech', .5), (1, 'bala', 0, 'boom', .7),
   (2, 'nubes', 0, 'whoosh', .6), (2, '140', 0, 'shatter', .6), (2, 'cero', 0, 'ding', .6), (3, 'vientos', 0, 'rumble', .9), (3, '1.800', 0, 'pop', .9), (3, 'rayos', 0, 'thunder', .9), (3, 'potentes', 0, 'thunder', .8), (3, 'tierra', 0, 'boom', .7),
   (4, 'cayendo', 0, 'whoosh_dn', .7), (4, 'suelo', 0, 'thud', 1), (4, 'gas', 0, 'hum', .6), (4, 'presión', 0, 'riser', .6), (4, 'aplastaría', 0, 'crunch', 1), (4, 'lata', 0, 'crunch', 1), (4, 'lata', 0, 'thud', .9),
   (5, 'abajo', 0, 'whoosh_dn', .6), (5, 'diamantes', 0, 'chime', .9), (5, 'diamantes', .3, 'ding', .7), (6, 'nadie', 0, 'hum', .5), (6, 'saltarías', 0, 'boom', 1)],
   off=[(4, 5, .4), (6, 7, .45)]),
 'agua': dict(bpm=96, mood='tense', chords=[(50, 'm'), (46, 'M'), (48, 'M'), (45, 'm')], intro=[(0.0, 'boom', .7), (0.02, 'whoosh', .7)], ev=[
   (0, 'llegaría', 0, 'pop', .9), (0, '7', 0, 'thud', 1), (1, 'día', 0, 'pop', .9), (1, 'sed', 0, 'whoosh', .5), (1, 'dolor', 0, 'thud', .8), (1, 'orina', 0, 'pop', .7), (1, 'oscura', 0, 'ding', .6),
   (2, 'día', 0, 'pop', .9), (2, 'espesa', 0, 'hum', .7), (2, 'corazón', 0, 'tock', .9), (2, 'rápido', 0, 'ticks', .8), (3, 'día', 0, 'pop', .9), (3, 'riñones', 0, 'siren', .5), (3, 'fallar', 0, 'boom', .8),
   (3, 'confundes', 0, 'glitch', .6), (3, 'mareas', 0, 'whoosh', .6), (3, 'claridad', 0, 'glitch', .5), (4, 'colapsa', 0, 'boom', 1), (4, 'colapsa', .1, 'siren', .6),
   (5, '7', 0, 'whoosh', .7), (5, 'clima', 0, 'pop', .9), (5, 'temperatura', 0, 'pop', .9), (5, 'suerte', 0, 'chime', .8), (6, 'cuerpo', 0, 'wave', .6), (6, '60', 0, 'ding', .8), (6, 'toma', 0, 'wave', .7), (6, 'ahora', 0, 'chime', .8)],
   off=[(5, 6, .45), (6, 7, .55)]),
 'cubo': dict(bpm=104, mood='fun', chords=[(48, 'M'), (55, 'M'), (57, 'm'), (53, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'tierra', 0, 'hum', .5), (0, 'convertida', 0, 'riser', .6), (0, 'cubo', 0, 'boom', 1), (0, 'cubo', 0, 'crunch', .6), (1, 'gravedad', 0, 'whoosh', .7), (1, 'océanos', 0, 'wave', .8), (1, 'cara', 0, 'pop', .8),
   (2, 'borde', 0, 'pop', .7), (2, 'montaña', 0, 'whoosh', .6), (2, 'empinada', 0, 'thud', .8), (3, 'aire', 0, 'whoosh', .6), (3, 'bordes', 0, 'thud', .9), (3, 'espacio', 0, 'hum', .7),
   (4, 'vida', 0, 'chime', .7), (4, 'seis', 0, 'pop', .9), (4, 'zonas', 0, 'pop', .9), (4, 'cubo', 0, 'pop', .9), (5, 'duraría', 0, 'rumble', 1), (5, 'aplastaría', 0, 'crunch', 1), (5, 'esquinas…', 0, 'boom', .9),
   (6, 'esfera', 0, 'whoosh', .8), (6, 'esfera', .2, 'chime', .7), (6, 'redondos', 0, 'boom', .9)],
   off=[(3, 4, .5)]),
 'dolor': dict(bpm=98, mood='tense', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'boom', .7), (0.02, 'whoosh', .7)], ev=[
   (0, 'superpoder', 0, 'chime', .7), (0, 'matarte', 0, 'boom', 1), (1, 'hueso', 0, 'crunch', 1), (1, 'caminando', 0, 'pop', .6), (1, 'empeorándolo', 0, 'thud', 1),
   (2, 'quemarías', 0, 'hum', .6), (2, 'alguien', 0, 'pop', .7), (2, 'herida', 0, 'boom', .8), (3, 'apendicitis', 0, 'hum', .7), (3, 'silencio', 0, 'thud', .7), (3, 'alarma', 0, 'glitch', .5),
   (4, 'existe', 0, 'thud', 1), (4, 'peligrosa', 0, 'boom', .8), (5, 'alarma', 0, 'siren', .7), (5, 'avisa', 0, 'ding', .7), (6, 'duela', 0, 'whoosh', .8), (6, 'duela', .05, 'thud', .9), (6, 'agradécele', 0, 'chime', .9)],
   off=[(3, 4, .45), (6, 7, .55)]),
 'luna': dict(bpm=90, mood='tense', chords=[(45, 'm'), (48, 'M'), (43, 'M'), (41, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'luna', 0, 'hum', .6), (0, 'desapareciera', .1, 'shatter', .9), (0, 'desapareciera', .1, 'boom', .9), (1, 'cielo', 0, 'chime', .5), (1, 'falta', 0, 'thud', .8),
   (2, 'desaparecido', 0, 'glitch', .7), (2, 'desaparecido', .1, 'boom', .8), (3, 'imposible', 0, 'whoosh', .6), (3, 'cambios', 0, 'rumble', .7),
   (4, 'primero', 0, 'pop', .9), (4, 'mareas', 0, 'wave', .8), (4, 'drásticamente', 0, 'thud', 1), (5, 'principal', 0, 'whoosh', .6), (5, 'responsable', 0, 'pop', .8), (5, 'oceánicas', 0, 'wave', .7),
   (6, 'todo', 0, 'boom', .8), (7, 'especies', 0, 'crickets', .5), (7, 'luz', 0, 'chime', .6), (7, 'orientarse', 0, 'pop', .8), (7, 'alimentarse', 0, 'pop', .8), (7, 'reproducirse', 0, 'pop', .8), (7, 'adaptarse', 0, 'thud', .9),
   (8, 'importante', 0, 'riser', .6), (9, 'millones', 0, 'ticks', .7), (9, 'estabilizar', 0, 'ding', .7), (9, 'eje', 0, 'whoosh', .6),
   (10, 'variar', 0, 'screech', .5), (10, 'mucho', 0, 'rumble', .8), (11, 'existiendo', 0, 'hum', .6), (11, 'diferente', 0, 'boom', 1), (12, 'luna', 0, 'chime', .7)],
   off=[(8, 9, .35), (12, 13, .5)]),
 'voynich': dict(bpm=84, mood='tense', chords=[(45, 'm'), (41, 'M'), (43, 'M'), (40, 'm')], intro=[(0.0, 'boom', .8), (0.02, 'whoosh', .7)], ev=[
   (0, 'descifrar', 0, 'glitch', .7), (1, 'siglos', 0, 'thud', .9), (1, 'expertos', 0, 'pop', .6), (1, 'nadie', 0, 'pop', .7), (1, 'qué', 0, 'pop', .8), (2, 'llama', -.1, 'whoosh', .6), (2, 'voynich', 0, 'boom', .9), (2, 'voynich', 0, 'chime', .6),
   (3, 'escrito', 0, 'whoosh_dn', .6), (3, '600', 0, 'thud', 1), (4, 'cientos', 0, 'cart', .5), (4, 'símbolos', 0, 'glitch', .6), (4, 'plantas', 0, 'pop', .8), (4, 'diagramas', 0, 'pop', .8), (4, 'dibujos', 0, 'pop', .8), (4, 'otro', 0, 'hum', .7),
   (5, 'no', 0, 'tick', .7), (5, 'ningún', 0, 'thud', .9), (5, 'identificado', 0, 'boom', .7), (6, 'criptógrafos', 0, 'pop', .8), (6, 'lingüistas', 0, 'pop', .8), (6, 'especialistas', 0, 'pop', .8), (6, 'generaciones', 0, 'ticks', .7),
   (7, 'código', 0, 'click', 1), (7, 'idioma', 0, 'click', 1), (7, 'obra', 0, 'click', 1), (8, 'ninguna', .2, 'crunch', .9), (8, 'definitiva', 0, 'thud', 1), (9, 'pregunta', 0, 'riser', .7),
   (10, 'conocimiento', 0, 'chime', .7), (10, 'o', 0, 'whoosh', .7), (10, 'engaño', 0, 'boom', 1), (10, 'historia', 0, 'thud', 1)],
   off=[(9, 10, .35)]),
 'sol': dict(bpm=96, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'sol', 0, 'hum', .6), (0, 'desapareciera', .15, 'boom', 1), (0, 'desapareciera', .15, 'whoosh_dn', .7), (1, 'miras', 0, 'chime', .5), (1, 'desaparecido', 0, 'pop', 1), (1, 'desaparecido', .1, 'thud', .9),
   (2, 'extraño', 0, 'glitch', .6), (3, '8', -.15, 'ticks', .8), (3, '20', 0, 'ding', .7), (3, 'nada', 0, 'pop', .8), (4, 'por', 0, 'pop', .8), (4, 'porque', -.1, 'whoosh', .7), (4, 'luz', 0, 'riser', .6), (4, 'nosotros', 0, 'boom', .7),
   (5, 'después', 0, 'thud', 1), (5, 'oscurecerse', 0, 'rumble', .8), (6, 'temperaturas', 0, 'wave', .5), (6, 'caer', 0, 'whoosh_dn', .8), (7, 'fotosíntesis', 0, 'pop', .7), (7, 'fotosíntesis', .4, 'thud', .9), (7, 'crisis', 0, 'boom', .9),
   (8, 'pocos', 0, 'hum', .6), (9, 'dejaría', 0, 'boom', .8), (9, 'orbitar', 0, 'screech', .5), (9, 'línea', 0, 'whoosh', .8), (10, 'mundo', 0, 'boom', 1), (10, 'helado', 0, 'shatter', .7)],
   off=[(8, 9, .35), (10, 11, .6)]),
 'formulario': dict(bpm=84, mood='calm', intro=[], chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], ev=[
   (1, 'oficio', 0, 'tick', .5), (1, 'nada', 0, 'thud', .5), (2, 'modifica', 0, 'tick', .5), (4, 'puño', 0, 'tick', .4), (4, 'borrones', 0, 'tick', .4),
   (5, None, 0, 'tick', .55), (6, None, 0, 'tick', .55), (7, None, 0, 'tick', .55), (7, 'cuenta', 0, 'thud', .5), (8, 'huella', 0, 'tick', .5),
   (10, 'firma', 0, 'tick', .5), (10, 'minúscula', 0, 'tick', .5), (10, 'números', 0, 'tick', .5), (10, 'borrones', 0, 'tick', .5), (11, 'valida', 0, 'ding', .35), (12, None, 0, 'chime', .4)],
   off=[(0, 13, .6)]),
 'firmas_serio': dict(bpm=84, mood='calm', intro=[], chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], ev=[
   (1, 'cédula', 0, 'tick', .5), (1, 'continuar', 0, 'tick', .6), (2, 'nombre', 0, 'tick', .5), (2, 'teléfono', 0, 'tick', .5), (2, 'municipio', 0, 'tick', .5),
   (3, 'acepte', 0, 'tick', .6), (3, 'registrarme', 0, 'tick', .6), (5, 'cédula', 0, 'tick', .5), (5, 'nombre', 0, 'tick', .5), (5, 'municipio', 0, 'tick', .5),
   (5, 'teléfono', 0, 'tick', .5), (5, 'guardar', 0, 'tick', .6), (6, 'suma', 0, 'ding', .45), (7, 'copiar', 0, 'tick', .6), (8, None, 0, 'chime', .4)],
   off=[(0, 9, .6)]),
 'firmas': dict(bpm=112, mood='fun', chords=[(55, 'M'), (52, 'm'), (48, 'M'), (50, 'M')], ev=[
   (0, None, 0, 'pop', .6), (1, 'cédula', 0, 'tick', .7), (1, 'continuar', 0, 'pop', .8), (1, 'continuar', .45, 'whoosh', .5),
   (2, 'nombre', 0, 'tick', .7), (2, 'teléfono', 0, 'tick', .7), (2, 'municipio', 0, 'pop', .6), (2, 'antioquia', .4, 'pop', .6),
   (3, 'aceptas', 0, 'pop', .8), (3, 'registrarme', 0, 'pop', .8), (3, 'empezar', .45, 'whoosh', .5), (4, 'listo', 0, 'chime', .9),
   (5, 'cédula', 0, 'tick', .7), (5, 'nombre', 0, 'tick', .7), (5, 'municipio', 0, 'pop', .6), (5, 'teléfono', 0, 'tick', .7), (5, 'guardar', 0, 'pop', .9),
   (6, 'suma', 0, 'ding', .9), (7, 'copias', 0, 'pop', .9), (7, 'whatsapp', 0, 'chime', .7), (8, None, 0, 'cash', .6)],
   off=[(1, 8, .75)]),
 'dolar': dict(bpm=120, mood='fun', chords=[(57, 'm'), (53, 'M'), (55, 'M'), (52, 'm')], ev=[
   (1, 'calle', -.1, 'cash', .9), (2, 'vendedor', 0, 'cash', .7), (2, 'mansión', -.25, 'whoosh', .8), (2, 'mansión', .05, 'boom', 1.0), (3, None, 0, 'pop', .7), (3, 'cualquier', 0, 'chime', .9),
   (4, 'carro', -.2, 'pop', .9), (4, 'casa', -.2, 'pop', .9), (4, 'avión', -.2, 'pop', .9), (4, 'avión', 0, 'whoosh', .7), (5, None, 0, 'hum', .7), (6, 'compra', 0, 'glitch', .4), (6, 'billete', 0, 'glitch', .5), (6, 'pequeño', 0, 'glitch', .6),
   (7, None, 0, 'riser', .6), (7, None, .4, 'chime', .6), (9, 'esta', -.1, 'boom', .7), (10, None, 1.1, 'whoosh', .6), (11, 'desaparece', 0, 'pop', 1), (11, 'todo', 0, 'pop', 1), (11, 'comprado', 0, 'boom', .6)],
   off=[(5, 11, .35)]),
 'puerta': dict(bpm=92, mood='tense', chords=[(52, 'm'), (48, 'M'), (50, 'm'), (47, 'M')], ev=[
   (0, None, 0, 'boom', .7), (1, 'pequeño', -.4, 'chime', .5), (2, 'puerta', -.8, 'cart', .6), (2, 'puerta', 0, 'boom', .7), (3, None, .2, 'pop', .6), (4, 'abre', -.1, 'whoosh', .6), (4, 'abre', 0, 'hum', .6),
   (6, 'propia', 0, 'boom', .7), (7, None, 0, 'riser', .5), (8, None, .4, 'pop', .5), (9, 'cabeza', 0, 'hum', .9), (10, None, 0, 'glitch', .6), (10, None, 0, 'boom', .6), (12, 'toca', 0, 'thud', 1.2), (12, 'toca', .45, 'thud', 1.2)],
   off=[(7, 13, .3)]),
 'noche': dict(bpm=100, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], ev=[
   (0, None, 0, 'whoosh', .6), (1, 'oculta', 0, 'whoosh_dn', .8), (1, 'año', -.3, 'tick', .8), (2, None, 0, 'crickets', .8), (2, None, 2.6, 'pop', .5), (3, None, .3, 'pop', .6), (4, 'temperaturas', 0, 'wave', .6), (4, 'iluminadas', -.4, 'click', 1),
   (5, 'morir', 0, 'whoosh_dn', .5), (6, None, 0, 'rumble', .8), (7, None, 0, 'tick', .7), (8, None, 0, 'chime', 1), (8, None, 0, 'cash', .5), (9, 'inesperado', -.2, 'boom', .9), (10, 'problema', 0, 'glitch', .6), (10, 'problema', .2, 'crunch', 1)],
   off=[(6, 8, .4), (9, 11, .35)]),
 'millon': dict(bpm=118, mood='fun', chords=[(55, 'M'), (52, 'm'), (48, 'M'), (50, 'M')], ev=[
   (0, None, 0, 'cash', 1), (1, 'millón', -.3, 'cash', 1), (2, None, 0, 'chime', .8), (3, 'mansión', 0, 'pop', .9), (3, 'autos', 0, 'pop', .9), (3, 'isla', 0, 'pop', .9), (4, None, .2, 'chime', .7), (5, 'llamada', -.3, 'ring', 1),
   (7, 'disfruta', -.1, 'glitch', .6), (7, 'disfruta', -.1, 'boom', .7), (8, 'llegando', 0, 'cash', .9), (9, None, .1, 'pop', .6), (10, None, 0, 'tick', .8), (10, 'todo', 0, 'boom', .9)],
   off=[(5, 8, .3)]),
 'lluvia': dict(bpm=96, mood='dream', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], ev=[
   (0, None, 0, 'rain', .9), (0, 'desaparecer', -.3, 'whoosh_dn', .6), (1, 'India', -.2, 'pop', .8), (1, 'India', 0, 'chime', .6), (2, 'Mawsynram', 0, 'pop', .9), (2, 'lluviosos', 0, 'rain', 1),
   (3, None, 0, 'thunder', 1), (4, 'vientos', -.3, 'whoosh', .9), (4, 'chocan', 0, 'boom', .8), (4, 'lluvias', 0, 'rain', 1.1), (4, 'extraordinarias', 0, 'thunder', .7),
   (5, 'once', -.1, 'riser', .5), (5, 'milímetros', 0, 'ding', .9), (6, 'agua', 0, 'wave', .7), (6, 'cayendo', 0, 'rain', 1), (7, None, 0, 'rain', .8), (7, 'nubes', 0, 'chime', .6),
   (8, 'increíble', 0, 'pop', .7), (8, 'monzón', -.3, 'whoosh', .8), (8, 'monzón', 0, 'thunder', .9), (9, None, 0, 'rain', .7), (9, 'días', 0, 'chime', .8)],
   off=[(3, 4, .45), (9, 10, .5)]),
 'relojes': dict(bpm=100, mood='dream', chords=[(57, 'm'), (53, 'M'), (48, 'M'), (52, 'm')], ev=[
   (0, None, 0, 'ticks', .9), (0, 'prohibido', 0, 'boom', .8), (0, 'prohibido', 0, 'pop', .7), (1, 'buena', 0, 'ding', .5),
   (2, 'relojes', 0, 'pop', .8), (2, 'campanas', 0, 'pop', .8), (2, 'calendarios', 0, 'pop', .8), (3, 'preguntabas', 0, 'pop', .6), (3, 'temprano', -.15, 'chime', .6),
   (4, 'Martín', -.3, 'whoosh', .6), (4, 'bolsillo', 0, 'ding', .7), (5, 'tic', 0, 'tick', 2), (5, 'tac', 0, 'tock', 2), (6, 'silencio', 0, 'crickets', 1.2),
   (7, 'guárdelo', 0, 'whoosh', .5), (8, 'rió', 0, 'pop', .5), (8, 'dejó', .25, 'thud', .6), (8, 'dejó', .4, 'ticks', .7), (9, 'marchitaron', 0, 'whoosh_dn', .8),
   (10, 'blanco', 0, 'pop', .9), (10, 'blanco', 0, 'ding', .5), (11, 'piedra', .33, 'thud', 1.2), (11, 'piedra', .33, 'crunch', .6),
   (12, 'nadie', 0, 'riser', .6), (12, 'años', 0, 'boom', .7), (13, None, 0, 'ticks', .9), (14, 'doce', 0, 'boom', .9),
   (15, 'rompió', .12, 'shatter', 1.3), (15, 'rompió', .12, 'boom', .8), (16, 'todo', -.1, 'hum', .7), (17, None, 0, 'chime', .9), (18, 'cuánto', 0, 'pop', .6), (19, 'temprano', 0, 'ding', .6)],
   off=[(6, 7, .3), (16, 17, .1)]),
 'edad': dict(bpm=104, mood='dream', chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], ev=[
   (0, None, 0, 'chime', .8), (1, 'envejecer', -.2, 'pop', .7), (2, None, 0, 'cash', .5), (3, None, 0, 'chime', .8), (4, 'siglos', 0, 'whoosh', .5), (4, 'cosa', -.8, 'rumble', 1), (4, 'cosa', -.8, 'riser', .6), (5, None, 0, 'whoosh', .6),
   (6, 'ciudades', -.2, 'boom', .6), (7, None, 1, 'pop', .7), (8, 'cambia', -.3, 'chime', .9), (9, 'accidentes', .35, 'thud', 1), (9, 'enfermedades', 0, 'pop', .8), (10, None, 0, 'hum', .7)],
   off=[(10, 12, .4)]),
 'despertar': dict(bpm=96, mood='dream', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], ev=[
   (0, None, 0, 'hum', .5), (0, 'despertó', 0, 'chime', .8), (1, 'despertar', -.2, 'whoosh', .7), (1, 'mismo', 0, 'tick', .6), (2, '1969', -.2, 'pop', .8), (2, 'Edward', 0, 'chime', .6),
   (2, 'operación', 0, 'hum', .7), (2, 'graves', 0, 'whoosh_dn', .6), (3, 'despertar', -.3, 'riser', .6), (3, 'cambiado', -.1, 'boom', .8), (3, 'tecnología', 0, 'pop', .8), (3, 'personas', 0, 'pop', .8),
   (3, 'vivir', 0, 'pop', .8), (4, 'piensa', 0, 'tick', .7), (4, 'recuperar', 0, 'chime', .7), (4, '19', -.1, 'boom', .7)],
   off=[(4, 5, .45)]),
 'mensaje': dict(bpm=108, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], ev=[
   (0, None, 0, 'ring', .9), (1, '8', 0, 'tick', .7), (1, 'repente', 0, 'ring', 1), (1, 'mensaje', 0, 'ding', .8), (2, 'Colombia', 0, 'pop', .8), (2, 'Japón', 0, 'pop', .8), (2, 'Estados', 0, 'pop', .8),
   (3, 'frase', 0, 'riser', .6), (4, 'miren', 0, 'boom', .9), (4, 'noche', 0, 'hum', .6), (5, 'broma', 0, 'pop', .7), (6, 'cancelar', 0, 'thud', 1), (6, 'vuelos', 0, 'thud', 1),
   (6, 'transmitir', 0, 'glitch', .7), (7, 'noche', -.2, 'whoosh_dn', .7), (7, 'millones', 0, 'rumble', .8), (7, 'advertencia', 0, 'boom', .8), (8, 'cielo', 0, 'chime', .7)],
   off=[(4, 5, .4), (8, 9, .45)]),
 'isla': dict(bpm=100, mood='tense', chords=[(52, 'm'), (48, 'M'), (50, 'm'), (47, 'M')], ev=[
   (0, None, 0, 'wave', .8), (1, 'acercarte', 0, 'whoosh', .6), (1, 'vida', -.15, 'whoosh', .8), (1, 'vida', 0, 'thud', 1.1), (2, 'Sentinel', 0, 'pop', .8), (2, 'aislados', 0, 'chime', .6),
   (3, 'rechazado', 0, 'whoosh_dn', .7), (4, 'turistas', 0, 'thud', 1), (4, 'visitas', 0, 'thud', 1), (4, 'tecnología', 0, 'thud', 1), (5, 'leyes', 0, 'boom', .7),
   (6, 'sorprendente', 0, 'riser', .6), (6, 'cotidiana', 0, 'chime', .7), (7, None, 0, 'wave', .7), (7, 'isla', 0, 'boom', .6)],
   off=[(7, 8, .45)]),
 'avion': dict(bpm=90, mood='tense', chords=[(50, 'm'), (46, 'M'), (48, 'M'), (45, 'm')], ev=[
   (0, None, .9, 'glitch', .7), (1, 'desaparece', 0, 'whoosh_dn', .8), (1, 'buscando', 0, 'tick', .6), (2, 'MH370', -.1, 'pop', .9), (2, '8', 0, 'tick', .7), (2, '239', 0, 'boom', .7),
   (3, 'radares', 0, 'tick', .7), (3, 'rastro', 0, 'glitch', .8), (3, 'búsquedas', 0, 'wave', .7), (4, 'fragmentos', -.1, 'pop', .8), (4, 'nunca', 0, 'whoosh_dn', .6),
   (5, None, 0, 'hum', .6), (6, 'MH370', 0, 'boom', .7)],
   off=[(5, 7, .45)]),
 'identidad': dict(bpm=96, mood='tense', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'ring', 1.0), (0.02, 'boom', .6)], ev=[
   (0, 'despertar', 0, 'pop', .8), (0, 'nadie', -.1, 'whoosh_dn', .7), (0, 'quién', 0, 'pop', .8), (1, 'familia', 0, 'tick', .6), (1, 'reconocería', 0, 'boom', .7),
   (2, 'amigos', 0, 'whoosh', .6), (2, 'desconocido', 0, 'thud', 1), (2, 'fotografías', 0, 'pop', .7), (2, 'otra', -.1, 'glitch', .8), (3, 'documentos', 0, 'pop', .9),
   (3, 'único', 0, 'thud', 1), (3, 'conectaría', 0, 'chime', .7), (4, 'recuerdes', 0, 'chime', .6), (4, 'nunca', -.1, 'whoosh_dn', .8), (4, 'existido', 0, 'boom', .9),
   (5, 'pregunta', 0, 'riser', .6), (6, 'cómo', 0, 'boom', .9)],
   off=[(5, 7, .4)]),
 'factura': dict(bpm=112, mood='tense', chords=[(50, 'm'), (53, 'M'), (55, 'M'), (48, 'M')], ev=[
   (0, None, 0, 'pop', .9), (0, 'jamás', 0, 'thud', 1), (0, 'absurdo', -.1, 'whoosh', .7), (0, 'absurdo', 0, 'boom', .7), (1, 'cobro', 0, 'ring', .9), (1, 'cobro', .1, 'cash', .6),
   (2, 'error', 0, 'pop', .7), (2, 'investigar', -.15, 'whoosh', .7), (2, 'investigar', 0, 'chime', .7), (3, 'datos', 0, 'tick', .6), (3, 'extraño', 0, 'glitch', .6),
   (4, 'coincidía', 0, 'ding', .7), (4, 'suya', 0, 'thud', 1), (4, 'no', 0, 'boom', .7), (5, 'un', 0, 'pop', .8), (5, 'una', 0, 'pop', .8), (5, 'o', 0, 'glitch', .8),
   (6, 'historia', 0, 'thud', 1), (6, 'explicación', 0, 'chime', .7)],
   off=[(6, 7, .45)]),
 'calais': dict(bpm=92, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], ev=[
   (0, 'hombre', 0, 'boom', .9), (1, 'segunda', 0, 'thud', 1), (1, 'aliados', 0, 'wave', .6), (1, 'normandía', 0, 'pop', .8), (2, 'problema', 0, 'boom', .7), (2, 'otro', 0, 'whoosh', .6),
   (3, 'engaños', 0, 'pop', .9), (3, 'información', 0, 'pop', .7), (3, 'falsa', 0, 'thud', 1), (3, 'hitler', 0, 'whoosh_dn', .6), (3, 'calais', 0, 'thud', 1),
   (4, 'esperando', 0, 'tick', .7), (4, 'mientras', 0, 'whoosh', .7), (4, 'real', 0, 'rumble', .8), (4, 'normandía', 0, 'boom', .8),
   (5, 'operación', 0, 'thud', .9), (5, 'operación', .3, 'whoosh_dn', .8), (5, 'cambiar', 0, 'riser', .6), (5, 'guerra', 0, 'boom', .8)],
   off=[(5, 6, .6)]),
 'paises': dict(bpm=92, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (45, 'm')], intro=[(0.0, 'boom', .7), (0.02, 'whoosh', .6)], ev=[
   (0, 'desapareciera', 0, 'whoosh_dn', .8), (0, 'país', 0, 'boom', .8), (1, 'despertar', 0, 'chime', .5), (1, 'descubrir', 0, 'ring', .7), (1, 'desaparecido', 0, 'thud', 1), (1, 'rastro', 0, 'thud', 1),
   (2, 'peor', 0, 'riser', .6), (2, 'otro', 0, 'boom', .8), (3, 'error', 0, 'pop', .8), (4, 'satélites', -.2, 'whoosh', .7), (4, 'satélites', 0, 'hum', .6), (4, 'imposible', 0, 'boom', .7),
   (5, 'ciudades', 0, 'pop', .7), (5, 'carreteras', 0, 'pop', .7), (5, 'millones', 0, 'pop', .7), (5, 'ahora', -.05, 'glitch', .9), (5, 'vacío', 0, 'boom', 1),
   (6, 'gobiernos', 0, 'siren', .7), (6, 'pánico', 0, 'thud', 1.2), (6, 'pánico', 0, 'boom', .6), (7, 'sentido', 0, 'whoosh', .6), (8, 'cancelados', -.25, 'ticks', .8), (8, 'cancelados', .3, 'thud', 1),
   (8, 'descubrir', 0, 'pop', .6), (8, 'siguiente', 0, 'ding', .7), (9, 'aterrador', 0, 'boom', .9), (9, 'aterrador', 0, 'glitch', .6), (10, 'cambiar', 0, 'glitch', .7), (10, 'mapas', 0, 'whoosh', .5),
   (11, 'internet', 0, 'glitch', .7), (11, 'libros', 0, 'whoosh', .6), (11, 'recuerdos', 0, 'chime', .6), (12, 'científicos', 0, 'hum', .6), (12, 'patrón', 0, 'ding', .8),
   (13, 'no', 0, 'pop', .8), (13, 'azar', 0, 'thud', 1.1), (14, 'común', 0, 'riser', .6), (14, 'país', 0, 'boom', 1), (14, 'país', 0, 'siren', .7), (14, 'investigando', 0, 'thud', 1),
   (15, 'aparecería', 0, 'glitch', .8), (15, 'señal', 0, 'boom', .8), (15, 'pantallas', 0, 'hum', .7), (16, None, 0, 'glitch', 1), (16, 'elegido', 0, 'boom', 1),
   (17, 'debajo', 0, 'riser', .7), (17, 'país', 0, 'boom', 1.1), (18, 'harías', 0, 'hum', .6)],
   off=[(9, 10, .4), (16, 17, .3), (18, 19, .5)]),
 'mentira': dict(bpm=98, mood='tense', chords=[(52, 'm'), (48, 'M'), (53, 'M'), (47, 'M')], ev=[
   (0, None, .85, 'glitch', .7), (1, 'mintiendo', -.1, 'boom', .8), (2, 'teléfono', 0, 'hum', .7), (2, 'escondido', 0, 'pop', .9), (3, 'enciendes', 0, 'click', 1), (3, 'carpeta', 0, 'pop', .8),
   (3, 'cientos', 0, 'riser', .5), (3, 'tuyas', 0, 'ding', .7), (4, 'extraño', -.1, 'whoosh', .6), (4, 'nacieras', 0, 'boom', .9), (5, 'archivo', 0, 'click', 1), (5, 'vídeo', 0, 'pop', .8),
   (6, 'voz', 0, 'glitch', .6), (7, 'sabes', .2, 'boom', .8), (8, 'toca', 0, 'thud', 1.2), (8, 'toca', .28, 'thud', 1.2), (8, 'puerta', .25, 'thud', 1.2), (9, 'solo', 0, 'boom', 1)],
   off=[(7, 8, .35), (8, 10, .2)]),
 'boveda': dict(bpm=104, mood='tense', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'boom', .7), (0.02, 'whoosh', .6)], ev=[
   (0, 'robó', 0, 'cash', .8), (0, 'oro', 0, 'chime', .6), (0, 'pueblo', -.1, 'whoosh', .5), (1, 'cerrajero', 0, 'thud', .7), (2, 'bóveda', 0, 'boom', .7), (2, 'nadie', -.1, 'whoosh', .5), (2, 'abrir', 0, 'click', .8),
   (3, 'fallas', -.2, 'riser', .5), (3, 'mueres', 0, 'boom', 1.1), (4, 'trabajó', 0, 'tock', .8), (4, 'cien', 0, 'tock', .9), (4, 'días', 0, 'tock', 1), (5, 'martillos', 0, 'thud', 1), (5, 'martillos', .28, 'thud', 1),
   (6, 'fuego', 0, 'whoosh_dn', .9), (7, 'cañones', 0, 'boom', 1.2), (7, 'cañones', .1, 'rumble', .6), (8, 'guardó', 0, 'cash', .8), (8, 'oro', 0, 'chime', .7), (8, 'burló', 0, 'pop', .7), (9, 'contra', -.1, 'whoosh', .5), (9, 'gente', 0, 'thud', .7),
   (10, 'traidor', 0, 'boom', .9), (11, 'sonrió', 0, 'ding', .7), (12, 'pasó', 0, 'whoosh', .8), (12, 'año', 0, 'ticks', .6), (13, 'presumir', 0, 'pop', .6), (13, 'giró', 0, 'click', 1), (13, 'llave', 0, 'click', 1), (14, 'abrió', -.1, 'screech', .4), (14, 'abrió', .1, 'rumble', .6),
   (15, 'moneda', 0, 'boom', 1), (16, 'nota', 0, 'pop', .8), (17, 'majestad', 0, 'whoosh', .4), (17, 'imposible', 0, 'thud', .7), (18, 'nunca', -.2, 'riser', .6), (18, 'piso', 0, 'boom', 1.1),
   (19, 'debajo', -.1, 'whoosh_dn', .7), (19, 'túnel', 0, 'crunch', .8), (20, 'noche', 0, 'crickets', .6), (21, 'traidor', 0, 'pop', .5), (21, 'oro', 0, 'cash', .9), (21, 'casa', 0, 'chime', .8)], off=[(3, 4, .4), (11, 12, .5), (15, 19, .3)]),
 'dostazas': dict(bpm=84, mood='calm', chords=[(48, 'M'), (45, 'm'), (41, 'M'), (43, 'M')], intro=[(0.0, 'chime', .6), (0.02, 'whoosh', .4)], ev=[
   (0, 'dos', 0, 'tock', .8), (0, 'cafés', 0, 'tock', .8), (0, 'días', -.1, 'ticks', .4), (1, 'uno', 0, 'pop', .6), (2, 'silla', -.1, 'whoosh', .4), (2, 'vacía', 0, 'thud', .5), (3, 'laura', 0, 'pop', .7), (3, 'esposa', 0, 'pop', .6),
   (4, 'preguntar', 0, 'hum', .4), (5, 'lunes', 0, 'ding', .6), (5, 'no', 0, 'boom', .7), (6, 'sobre', 0, 'whoosh', .5), (6, 'nombre', 0, 'chime', .5), (7, 'carta', 0, 'whoosh', .5), (8, 'hace', -.1, 'whoosh_dn', .7), (8, 'perdí', 0, 'thud', .6),
   (9, 'mesera', 0, 'chime', .4), (9, 'café', 0, 'tock', .8), (10, 'mañana', 0, 'chime', .7), (11, 'volví', 0, 'whoosh', .5), (11, 'no', 0, 'thud', .6), (12, 'temblando', 0, 'hum', .4), (13, 'segundo', 0, 'tock', .7), (13, 'ella', 0, 'chime', .7),
   (14, 'mamá', 0, 'boom', .7), (14, 'mamá', .05, 'chime', .7), (15, 'recibo', 0, 'pop', .7), (16, 'pagada', 0, 'thud', 1), (16, 'completa', 0, 'ding', .8), (17, 'última', 0, 'whoosh', .4), (18, 'mañana', 0, 'chime', .8)], off=[(5, 6, .35), (12, 14, .6), (14, 15, .5)]),
 'reflejo': dict(bpm=92, mood='tense', chords=[(45, 'm'), (44, 'M'), (45, 'm'), (41, 'm')], intro=[(0.0, 'boom', .8), (0.05, 'crickets', .5)], ev=[
   (0, 'mensaje', -.05, 'ding', 1), (0, 'propio', 0, 'hum', .5), (1, 'no', 0, 'boom', .8), (2, 'broma', 0, 'pop', .6), (3, 'tocaron', -.2, 'riser', .4), (3, 'tocaron', .1, 'thud', .8), (4, None, 0, 'thud', 1.2), (4, None, .53, 'thud', 1.2), (4, None, 1.04, 'thud', 1.3),
   (5, 'mensaje', 0, 'ding', 1), (6, 'no', 0, 'boom', .7), (7, 'caminó', 0, 'tock', .4), (7, 'descalzo', 0, 'croak', .3), (7, 'puerta', 0, 'tock', .4), (8, 'agujero', -.1, 'whoosh_dn', .6), (9, 'chico', 0, 'hum', .7), (9, 'celular', 0, 'pop', .5),
   (10, 'era', -.3, 'riser', .5), (10, 'él', 0, 'boom', 1.2), (11, 'cara', 0, 'thud', .8), (11, 'pijama', 0, 'thud', .8), (12, 'escribió', 0, 'ticks', .7), (13, 'vibró', 0, 'hum', .9), (13, 'vibró', .1, 'ding', .8), (14, 'ya', 0, 'pop', .8), (14, 'ahora', 0, 'boom', .9),
   (15, 'respondió', 0, 'ticks', .6), (15, 'salir', 0, 'pop', .8), (16, 'tres', 0, 'tick', .8), (16, 'puntitos', 0, 'tick', .8), (16, 'puntitos', .3, 'tick', .8), (17, 'respuesta', 0, 'ding', .9), (18, 'mira', -.1, 'whoosh', .5), (18, 'espejo', 0, 'boom', 1),
   (19, 'giró', 0, 'hum', .7), (19, 'despacio', 0, 'riser', .5), (20, 'no', 0, 'thud', .8), (21, 'ya', 0, 'riser', .6), (21, 'mirando', 0, 'screech', .7), (21, 'mirando', 0, 'boom', 1.3)], off=[(3, 5, .15), (8, 10, .5), (16, 18, .3), (19, 22, .3)]),
}
WORD_SFX['embarazo'] = dict(bpm=92, mood='dream', chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], intro=[(0.0, 'chime', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'dentro', 0, 'riser', .4), (0, 'embarazo', 0, 'chime', .7), (1, None, -.1, 'whoosh', .6), (1, 'célula', 0, 'pop', .9), (1, 'grano', -.3, 'whoosh', .5), (1, 'sal', 0, 'thud', .7),
   (2, None, -.1, 'whoosh', .5), (2, 'quinta', 0, 'pop', .7), (2, 'corazón', -.2, 'thud', .9), (2, 'corazón', .0, 'thud', .7), (2, 'diminuto', .2, 'thud', .9), (2, 'diminuto', .4, 'thud', .7),
   (2, 'latir', 0, 'thud', 1.1), (2, 'latir', .2, 'thud', .9), (2, 'latir', 0, 'ding', .6), (3, 'tres', 0, 'pop', .7), (3, 'limón', -.1, 'pop', .9), (3, 'manos', 0, 'pop', .6), (3, 'pies', 0, 'pop', .6),
   (4, None, -.1, 'whoosh', .5), (4, 'placenta', 0, 'pop', .7), (4, 'cordón', 0, 'pop', .7), (4, 'oxígeno', 0, 'chime', .5), (4, 'alimento', 0, 'ding', .6),
   (5, 'cinco', 0, 'pop', .7), (5, 'escuchar', 0, 'chime', .7), (5, 'con', -.1, 'whoosh', .5), (5, 'voz', 0, 'chime', .8),
   (6, 'cambia', 0, 'whoosh', .5), (6, 'bombea', 0, 'thud', 1.0), (6, 'bombea', .25, 'thud', .8), (6, 'cincuenta', 0, 'thud', 1.0), (6, 'cincuenta', .25, 'thud', .8), (6, 'sangre', 0, 'ding', .7),
   (7, 'últimos', 0, 'pop', .6), (7, 'peso', 0, 'riser', .4), (7, 'cabeza', -.3, 'whoosh_dn', .7), (7, 'abajo', 0, 'thud', .7),
   (8, None, 0, 'tick', .6), (8, 'semanas', 0, 'tick', .6), (8, 'llega', -.2, 'riser', .6), (8, 'momento', 0, 'boom', .6), (8, 'momento', 0, 'chime', 1.0),
   (9, 'célula', 0, 'pop', .7), (9, 'persona', 0, 'chime', .9), (10, 'nueve', 0, 'ding', .8)],
   off=[(9, 11, .55)])
WORD_SFX.update({
 'gravedad': dict(bpm=116, mood='tense', chords=[(57, 'm'), (53, 'M'), (48, 'M'), (55, 'M')], ev=[
   (1, 'locura', 0, 'pop', .8), (2, 'flotar', -.2, 'whoosh', .9), (2, None, 1.82, 'tick', .9), (2, None, 3.65, 'tick', .9), (2, None, 5.47, 'tick', .9), (2, None, 7.29, 'tick', .9), (2, None, 9.12, 'tick', .9), (2, None, 10.94, 'tick', .9), (2, None, 12.76, 'tick', .9), (2, None, 14.58, 'tick', .9), (2, None, 16.41, 'tick', .9),
   (3, 'personas', 0, 'pop', .8), (3, 'autos', 0, 'pop', .8), (3, 'muebles', 0, 'pop', .8), (3, 'océanos', -.1, 'wave', 1.1), (4, None, 0, 'whoosh', .6), (5, 'atmósfera', 0, 'hum', .7),
   (6, None, 0, 'riser', .8), (7, 'regresara', 0, 'boom', 1.0), (7, 'caer', -.1, 'whoosh_dn', 1), (7, 'caer', .9, 'thud', 1.3), (7, 'caer', .95, 'boom', .8), (8, 'enormes', 0, 'rumble', .8), (9, None, .3, 'pop', .6)],
   off=[(6, 8, .35)]),
 'diamantes': dict(bpm=100, mood='dream', chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], ev=[
   (0, None, .1, 'chime', .9), (0, 'diamantes', 0, 'ding', .7), (1, 'neptuno', -.1, 'whoosh', .7), (1, 'neptuno', 0, 'boom', .5), (2, 'carbono', -.1, 'pop', .6), (2, 'diamantes', -.1, 'chime', 1),
   (3, 'presión', 0, 'hum', .7), (3, 'comprima', 0, 'crunch', 1), (3, 'diamantes', -.1, 'ding', 1), (4, None, 0, 'riser', .7), (5, None, 0, 'whoosh_dn', .9), (5, 'lluvia', 0, 'chime', .6),
   (6, None, 0, 'pop', .6), (7, 'directamente', -.1, 'thud', 1), (8, None, .3, 'chime', .8)],
   off=[(6, 8, .4)]),
 'volcanes': dict(bpm=112, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], ev=[
   (0, None, .3, 'rumble', 1), (0, None, .9, 'boom', .6), (1, 'despertar', .2, 'pop', .6), (1, 'volcanes', -.1, 'boom', .8), (1, 'volcanes', .3, 'pop', .5), (1, 'erupción', 0, 'pop', .5), (1, 'tiempo', 0, 'pop', .5),
   (2, None, 0, 'rumble', .8), (3, 'evacuadas', -.3, 'siren', 1), (4, 'gases', 0, 'whoosh', .8), (4, 'atmósfera', 0, 'rumble', .7), (5, 'vuelos', -.2, 'glitch', .4), (5, 'contaminar', 0, 'whoosh_dn', .5),
   (5, 'respiración', -.5, 'thud', .5), (6, None, 0, 'hum', .8), (7, 'luz', 0, 'whoosh_dn', .6), (7, 'clima', -.2, 'wave', .6), (8, 'crisis', -.1, 'boom', 1), (8, 'crisis', 0, 'siren', .6), (9, 'hipotético', 0, 'ding', 1)],
   off=[(6, 7, .4), (9, 10, .7)]),
 'yamaguchi': dict(bpm=88, mood='tense', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], ev=[
   (0, None, 0, 'rumble', 1), (0, 'tres', -.1, 'thud', .8), (1, 'tsutomu', -.2, 'chime', .6), (2, '6', -.1, 'click', .6), (2, 'bomba', -.05, 'boom', 1.3), (2, 'bomba', 0, 'rumble', 1), (3, 'sobrevivir', 0, 'chime', .6),
   (4, None, 0, 'hum', .8), (5, None, 0, 'cart', .8), (5, 'nagasaki', 0, 'whoosh', .5), (6, '9', -.1, 'click', .6), (6, 'explotó', -.05, 'boom', 1.3), (6, 'explotó', 0, 'rumble', 1),
   (7, None, 0, 'riser', .6), (7, 'sobrevivir', 0, 'chime', .8), (8, 'oficialmente', -.1, 'thud', .7), (9, None, .2, 'chime', .6)],
   off=[(2, 3, .45), (4, 5, .4), (6, 7, .45)]),
 'sotano': dict(bpm=90, mood='tense', chords=[(52, 'm'), (48, 'M'), (50, 'm'), (47, 'M')], ev=[
   (0, None, .1, 'hum', .8), (0, 'casa', -.15, 'whoosh', .5), (0, 'debajo', -.1, 'riser', .5), (1, 'ruido', 0, 'crunch', 1.2), (1, 'ruido', .1, 'thud', .8), (2, 'revisar', 0, 'cart', .5), (2, 'puerta', 0, 'boom', .6),
   (3, 'abrieron', 0, 'cart', .6), (3, 'oscuridad', 0, 'hum', .9), (4, 'habitaciones', 0, 'whoosh', .4), (5, None, 0, 'riser', .6), (6, 'misma', 0, 'boom', .7), (7, 'entrando', -.1, 'click', 1.2), (7, 'entrando', 0, 'glitch', .6),
   (8, 'suceder', 0, 'riser', .6), (8, 'suceder', 1.15, 'click', 1.3), (8, 'suceder', 1.17, 'glitch', .8), (8, 'suceder', 1.2, 'boom', .6)],
   off=[(5, 9, .35)]),
})
WORD_SFX.update({
 'ladron': dict(bpm=108, mood='fun', chords=[(50, 'm'), (46, 'M'), (48, 'M'), (45, 'm')], intro=[(0.0, 'boom', .6), (0.02, 'whoosh', .6)], ev=[
   (0, 'equivocada!', 0, 'pop', .8), (1, 'ventana', -.1, 'whoosh', .6), (1, 'ventana', .4, 'thud', .7), (2, 'relojes,', 0, 'pop', .9), (2, 'joyas,', 0, 'ding', .7), (2, 'televisión.', 0, 'pop', .9), (2, 'televisión.', .45, 'crunch', .6),
   (3, 'luz', -.05, 'click', 1.3), (3, 'encendió.', 0, 'boom', .6), (4, 'pijama', 0, 'pop', .6), (4, 'mirando.', 0, 'hum', .6), (5, 'congelado...', 0, 'shatter', .6), (5, 'sonrió', 0, 'chime', .6), (5, '«¿quieres', 0, 'pop', .6),
   (6, 'cocina,', 0, 'ding', .5), (6, 'solo.', 0, 'hum', .5), (7, 'culpable,', 0, 'thud', .8), (7, 'devolvió', 0, 'whoosh', .6), (7, 'dinero', 0, 'cash', .9), (8, 'abrazo,', 0, 'chime', .6), (8, 'salió', 0, 'whoosh', .5),
   (9, 'diez', 0, 'tick', .9), (9, 'salió...', -.4, 'whoosh', .4), (9, 'llena.', 0, 'cash', .8), (10, 'tampoco', -.05, 'boom', .9), (10, 'suya.', 0, 'boom', .7), (10, 'suya.', .1, 'pop', .8)],
   off=[(5, 6, .4), (10, 11, .3)]),
 'genio': dict(bpm=96, mood='dream', chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], intro=[(0.0, 'chime', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'tres', 0, 'chime', .8), (0, 'deseos?', 0, 'ding', .6), (1, 'lámpara', 0, 'chime', .6), (2, 'frotarla,', 0, 'crunch', .4), (2, 'apareció', -.6, 'riser', .5), (2, 'apareció', 0, 'boom', 1.0), (2, 'apareció', 0, 'whoosh', .8), (2, 'deseos.', 0, 'ding', .8),
   (3, 'millonario,', 0, 'cash', 1), (3, 'llenó', 0, 'cash', .7), (3, 'oro.', 0, 'chime', .8), (4, 'famoso,', 0, 'click', 1), (4, 'famoso,', .3, 'click', 1), (4, 'mundo', 0, 'whoosh', .5), (4, 'gritar', 0, 'click', 1), (4, 'nombre.', 0, 'click', .9),
   (5, 'pero', 0, 'whoosh_dn', .5), (5, 'amigos,', 0, 'thud', .6), (5, 'paz,', 0, 'thud', .6), (5, 'minuto', 0, 'thud', .6), (6, 'último', 0, 'riser', .5), (6, '«quiero', 0, 'chime', .5),
   (7, 'sonrió...', 0, 'ding', .6), (7, 'aliviado.', 0, 'chime', .7), (8, 'todo', 0, 'whoosh_dn', .8), (8, 'oscuro.', 0, 'boom', .9), (9, 'despertó', 0, 'chime', .6), (9, 'dentro', 0, 'boom', .8),
   (10, 'susurró:', 0, 'hum', .6), (10, 'mismo».', 0, 'boom', .8), (10, 'mismo».', .1, 'glitch', .4)],
   off=[(5, 6, .45), (8, 10, .3)]),
 'sofia': dict(bpm=92, mood='tense', chords=[(52, 'm'), (48, 'M'), (50, 'm'), (47, 'M')], intro=[(0.0, 'boom', .7), (0.02, 'whoosh', .6)], ev=[
   (0, 'teléfono!', 0, 'ring', .6), (1, 'recibió', 0, 'ding', .8), (1, '«mañana', 0, 'pop', .6), (1, 'lleva', 0, 'pop', .6), (2, 'despejado,', 0, 'chime', .5), (2, 'pero', 0, 'rain', .8), (2, 'tormenta.', -.1, 'thunder', 1.0),
   (3, 'llegó', 0, 'ding', .8), (3, 'así', 0, 'chime', .7), (4, 'cumplía', 0, 'tick', .8), (4, 'cumplía', .25, 'tick', .8), (4, 'cumplía', .5, 'tick', .8), (4, 'cumplía', .75, 'tick', .8),
   (5, 'noche', 0, 'hum', .7), (5, 'diferente:', -.3, 'ring', .8), (6, 'no', 0, 'boom', .8), (6, 'puerta».', 0, 'glitch', .5),
   (7, 'tocó', -.05, 'thud', 1.4), (7, 'tocó', .28, 'thud', 1.4), (7, 'tocó', .6, 'thud', 1.4), (8, 'revisó', 0, 'pop', .5), (8, 'heló', 0, 'shatter', .6), (8, 'heló', 0, 'boom', .6),
   (9, 'propio', 0, 'boom', 1), (9, 'propio', 0, 'glitch', .6), (10, 'voz:', 0, 'riser', .6), (10, '«sofía,', 0, 'hum', .7), (10, 'soy', 0, 'boom', 1.1), (10, 'soy', .05, 'glitch', .7)],
   off=[(5, 9, .35), (10, 11, .25)]),
 'propina': dict(bpm=84, mood='dream', chords=[(48, 'M'), (45, 'm'), (41, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .6)], ev=[
   (0, 'quinientos', 0, 'cash', .9), (0, 'café.', 0, 'thud', .7), (1, 'corrió', 0, 'whoosh', .7), (1, 'corrió', .1, 'ring', .4),
   (2, 'no', 0, 'boom', .7), (3, 'quince', -.2, 'riser', .5), (3, 'quince', 0, 'chime', .7), (4, 'entré', 0, 'glitch', .4), (4, 'hambre', 0, 'hum', .6),
   (5, 'comer...', 0, 'pop', .6), (5, 'sueldo.»', 0, 'chime', .6), (6, 'mamá.', -.05, 'boom', 1.0), (6, 'mamá.', 0, 'shatter', .4), (7, 'regresa', 0, 'chime', .8), (7, '¿lo', 0, 'riser', .5)],
   off=[(4, 6, .4)]),
 'examen': dict(bpm=100, mood='fun', chords=[(50, 'M'), (55, 'M'), (52, 'm'), (57, 'M')], intro=[(0.0, 'whoosh', .6)], ev=[
   (0, 'sola', 0, 'pop', .8), (0, 'reprobaron.', 0, 'thud', 1.0), (1, 'fácil', 0, 'ding', .8), (2, 'leyeron', .2, 'screech', .5), (2, 'pregunta...', 0, 'riser', .6),
   (3, 'llama', 0, 'boom', .8), (3, 'limpia', 0, 'whoosh', .5), (4, 'justo,', 0, 'pop', .6), (4, '¿eso', 0, 'pop', .6),
   (5, 'ella', 0, 'cart', .8), (5, 'cuatro', 0, 'chime', .6), (5, 'nadie', 0, 'hum', .6), (6, '«en', 0, 'ding', .7), (6, 'todas', 0, 'boom', .8), (7, 'persona', 0, 'riser', .5)],
   off=[(5, 6, .45)]),
 'piloto': dict(bpm=96, mood='tense', chords=[(45, 'm'), (41, 'M'), (43, 'M'), (40, 'M')], intro=[(0.0, 'rumble', .7), (0.02, 'whoosh', .5)], ev=[
   (0, 'negó', 0, 'click', .9), (0, 'negó', 0, 'boom', .7), (0, 'doscientos', 0, 'hum', .5), (1, 'hora', 0, 'tick', .8), (1, 'hora', .3, 'tick', .8), (1, 'furiosos.', 0, 'thud', .9),
   (2, '«damas', -.2, 'chime', .7), (2, 'no', 0, 'boom', .8), (3, 'insultaron.', 0, 'pop', .7), (3, 'grabaron.', 0, 'click', .9), (3, 'incompetente.', 0, 'thud', .9),
   (4, 'pero', 0, 'glitch', .5), (4, 'algo', 0, 'riser', .6), (5, 'motor...', 0, 'rumble', .6), (5, 'pieza', 0, 'boom', .9), (5, 'romperse.', 0, 'shatter', .6),
   (6, '«si', 0, 'hum', .6), (6, 'llegado.»', 0, 'boom', 1.0), (7, 'vida.', 0, 'chime', .7), (7, '¿tú', 0, 'riser', .5)],
   off=[(4, 5, .4)]),
 'planetas': dict(bpm=100, mood='tense', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .7)], ev=[
   (0, 'sin', .1, 'pop', .9), (0, 'cuánto', 0, 'whoosh', .6), (1, 'marte', 0, 'whoosh_dn', .8), (1, 'marte', .1, 'thud', 1.1), (2, 'delgado', 0, 'pop', .8), (2, 'hervir', 0, 'hum', .7), (2, 'lengua', 0, 'pop', .7),
   (3, '15', 0, 'ticks', .8), (3, 'desmayas', .45, 'thud', 1), (4, 'minutos', 0, 'tick', .8), (4, 'acabó', 0, 'boom', .9),
   (5, 'venus', 0, 'whoosh_dn', .8), (5, 'venus', .05, 'thud', 1), (6, '460', 0, 'riser', .6), (6, 'presión', 0, 'crunch', .7), (6, 'kilómetro', 0, 'ding', .7),
   (7, 'gritar', .2, 'boom', 1.2), (7, 'gritar', .2, 'shatter', .6), (7, 'menos', 0, 'tick', .8),
   (8, 'júpiter', 0, 'whoosh_dn', 1), (9, 'suelo', 0, 'whoosh', .6), (9, 'caes', 0, 'whoosh_dn', .8), (9, 'caes', .71, 'whoosh_dn', .8), (9, 'caes', 1.42, 'whoosh_dn', .8), (9, 'aplasta', 0, 'crunch', .9), (9, 'aplasta', .1, 'siren', .45),
   (10, 'neptuno', 0, 'thunder', .9), (11, 'doscientos', 0, 'shatter', .5), (11, 'vientos', 0, 'rumble', .9), (11, 'kilómetros', 0, 'whoosh', .9),
   (12, 'planeta', 0, 'chime', .7), (12, 'pisando', 0, 'chime', .9), (12, 'mismo', 0, 'ding', .6)],
   off=[(12, 13, .5)]),
 'encendedor': dict(bpm=92, mood='tense', chords=[(50, 'm'), (46, 'M'), (48, 'M'), (45, 'm')], intro=[(0.0, 'boom', .6), (0.02, 'whoosh', .6)], ev=[
   (0, 'cavernas', 0, 'hum', .5), (0, 'esto', 0, 'ding', .7), (1, 'aprieta', 0, 'click', 1), (1, 'fuego', 0, 'whoosh', .9), (1, 'fuego', .05, 'boom', .6),
   (2, 'horas', 0, 'ticks', .8), (2, 'frotando', 0, 'crunch', .5), (3, 'segundo', 0, 'click', 1), (3, 'segundo', .05, 'whoosh', .7),
   (4, 'jefe', 0, 'chime', .8), (5, 'carne', 0, 'pop', .9), (6, 'temen', 0, 'thud', .9), (7, 'dios', 0, 'chime', 1), (7, 'dios', 0, 'riser', .5),
   (8, 'día', 0, 'hum', .6), (9, 'clic', 0, 'click', 1.1), (10, 'clic', 0, 'click', 1.1), (11, 'clic', 0, 'click', 1.1), (12, 'nada', 0, 'thud', .8),
   (13, 'acabó', 0, 'glitch', .6), (14, 'noche', 0, 'crickets', .7), (14, 'descubre', 0, 'riser', .6), (14, 'suerte', 0, 'boom', .9)],
   off=[(9, 13, .3)]),
 'carro': dict(bpm=104, mood='tense', chords=[(50, 'm'), (46, 'M'), (41, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh_dn', .8)], ev=[
   (0, 'agua', 0, 'boom', 1.2), (0, 'agua', 0, 'wave', 1.1), (0, 'abrir', 0, 'thud', .7), (1, 'no', 0, 'boom', .9), (1, 'hagas', 0, 'thud', .7),
   (2, 'empuja', 0, 'wave', .8), (2, 'fuerza', 0, 'rumble', .9), (3, 'abrirla', 0, 'thud', .9), (3, 'segundos', 0, 'ticks', .9),
   (4, 'minuto', 0, 'tick', .9), (4, 'ventanas', 0, 'ding', .7), (5, 'úsalo', .2, 'whoosh', .8),
   (6, 'uno', 0, 'pop', 1), (6, 'cinturón', 0, 'click', 1.2), (7, 'dos', 0, 'pop', 1), (7, 'rompe', .1, 'shatter', 1.2), (7, 'rompe', .1, 'boom', .8), (7, 'inmediato', 0, 'wave', .8),
   (8, 'tres', 0, 'pop', 1), (8, 'primero', 0, 'whoosh', .7), (9, 'cuatro', 0, 'pop', 1), (9, 'sal', 0, 'whoosh', .7), (9, 'esperes', 0, 'riser', .6),
   (10, None, 0, 'wave', 1), (10, 'cinturón', 0, 'pop', .9), (10, 'ventana', 0, 'pop', .9), (10, 'fuera', 0, 'ding', .9), (11, 'salvarte', 0, 'chime', .9)],
   off=[(11, 12, .45)]),
})
WORD_SFX['ventana'] = dict(bpm=96, mood='tense', chords=[(52, 'm'), (48, 'M'), (50, 'm'), (47, 'M')], intro=[(0.0, 'crickets', .7), (0.02, 'whoosh', .5)], ev=[
   (0, '3', 0, 'tick', .7), (0, 'piedra', 0, 'pop', .8), (0, 'rompió', .1, 'shatter', 1.3), (0, 'rompió', .1, 'boom', .7), (1, 'vidrios', 0, 'shatter', .6), (1, 'dentro', 0, 'crunch', .6),
   (2, 'luces', -.1, 'click', 1), (3, 'gritando', 0, 'thud', .9), (3, 'policía', 0, 'ring', .7), (4, 'nada', 0, 'hum', .6), (5, 'mirando', 0, 'whoosh_dn', .5),
   (6, 'patrulla', -.2, 'siren', .9), (6, 'entró', 0, 'thud', .8), (7, 'corriendo', -.2, 'whoosh', .8), (7, 'puertas', 0, 'thud', 1), (7, 'puertas', .25, 'thud', .9),
   (8, 'gas', -.1, 'boom', .9), (8, 'gas', 0, 'hum', .8), (9, 'olido', 0, 'whoosh', .5), (10, 'timbre', 0, 'ding', .8), (10, 'diez', 0, 'ding', .7), (10, 'veces', 0, 'ding', .7),
   (11, 'nadie', 0, 'crickets', .9), (12, 'dormida…', 0, 'hum', .7), (12, 'despertar', 0, 'boom', .8), (13, 'piedra', 0, 'riser', .5), (13, 'vivos', 0, 'chime', .9)],
   off=[(11, 13, .35)])
WORD_SFX['altura'] = dict(bpm=96, mood='dream', chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], intro=[(0.0, 'chime', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'mentira', 0, 'glitch', .6), (0, 'centímetro', 0, 'whoosh_dn', .8), (0, 'altura', 0, 'pop', .9), (1, 'nadie', 0, 'thud', .8), (2, 'altos', -.1, 'riser', .5), (2, 'respetados', 0, 'chime', .7),
   (3, 'metro', 0, 'pop', 1), (3, 'metro', .05, 'thud', .8), (4, 'señalan', 0, 'pop', .7), (5, 'mentirosa', 0, 'thud', 1), (6, 'vergüenza', 0, 'whoosh_dn', .6),
   (7, 'diario', -.1, 'whoosh', .6), (7, 'diario', 0, 'ding', .8), (8, 'anotadas', 0, 'tick', .7), (9, None, 0, 'pop', .6), (10, None, 0, 'pop', .6), (11, None, 0, 'pop', .6),
   (12, 'perdió…', 0, 'hum', .6), (12, 'mí', 0, 'chime', 1)],
   off=[(9, 12, .35), (12, 13, .5)])
WORD_SFX['abuelo'] = dict(bpm=88, mood='calm', chords=[(55, 'M'), (52, 'm'), (48, 'M'), (50, 'M')], intro=[(0.0, 'ticks', .7), (0.02, 'whoosh', .4)], ev=[
   (0, 'reloj…', 0, 'tock', 1), (1, '40', 0, 'tick', .7), (1, '417', 0, 'ding', .8), (2, 'mil', 0, 'pop', .7), (3, 'nuevos', 0, 'pop', .8), (4, 'nunca', 0, 'thud', .7),
   (5, 'bien»', 0, 'chime', .5), (6, 'murió', 0, 'rain', .7), (6, 'dejaron', 0, 'whoosh_dn', .5), (7, 'relojero', -.1, 'ticks', .8), (8, 'abrió…', 0, 'click', 1), (8, 'raro', 0, 'pop', .7),
   (9, 'dañado', 0, 'thud', .9), (10, 'mano', 0, 'boom', .7), (11, 'días»', 0, 'tick', .8), (12, 'papelito', 0, 'pop', .8), (12, 'doblado', 0, 'whoosh', .5),
   (14, None, 0, 'ding', .8), (15, 'sí»', 0, 'chime', 1.1)],
   off=[(9, 12, .5), (13, 16, .45)])
WORD_SFX['billeteras'] = dict(bpm=92, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .7)], ev=[
   (0, 'billetera', 0, 'whoosh', .8), (0, 'devolvía', 0, 'pop', .9), (1, 'vagón', 0, 'cart', .7), (1, 'hora', 0, 'tick', .9), (2, 'policía', 0, 'click', .9), (2, 'semanas', 0, 'ticks', .6),
   (3, 'nada', 0, 'thud', .7), (4, 'completa', 0, 'pop', .8), (4, 'notita', 0, 'ding', .8), (5, 'atrapan', 0, 'boom', .9), (5, 'atrapan', .05, 'click', 1), (6, None, 0, 'hum', .6),
   (7, 'foto', 0, 'click', .9), (7, 'vagón', 0, 'whoosh_dn', .5), (8, 'infarto', 0, 'thud', 1), (9, 'miró', 0, 'hum', .5), (10, 'bolsillos…', 0, 'pop', .7), (11, 'lado»', 0, 'chime', 1.1)],
   off=[(8, 10, .5)])
WORD_SFX['cocinero'] = dict(bpm=100, mood='tense', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'boom', .6), (0.02, 'whoosh', .7)], ev=[
   (1, 'tiró', 0, 'whoosh_dn', .8), (1, 'basura', 0, 'crunch', 1), (2, 'abuelo»', 0, 'thud', .8), (3, 'burlaban', 0, 'pop', .7), (3, 'espaldas', 0, 'click', .8),
   (4, 'nada', 0, 'hum', .5), (5, 'libretita', 0, 'pop', .8), (6, 'muchacha', 0, 'chime', .5), (6, 'almuerzo', 0, 'ding', .6), (7, 'viernes', 0, 'whoosh', .6), (7, 'personal', 0, 'riser', .7),
   (8, 'dueño»', 0, 'boom', 1), (9, 'él', 0, 'whoosh', .9), (9, 'él', 0, 'thud', 1), (10, 'pálido', 0, 'glitch', .6), (11, 'nadie', 0, 'pop', .7), (12, 'jefa', 0, 'chime', 1), (12, 'platos', 0, 'cash', .7)],
   off=[(9, 11, .5)])
WORD_SFX['platos'] = dict(bpm=84, mood='calm', chords=[(55, 'M'), (52, 'm'), (48, 'M'), (50, 'M')], intro=[(0.0, 'chime', .4), (0.02, 'whoosh', .4)], ev=[
   (0, 'dos', 0, 'tock', .9), (0, 'platos…', 0, 'tock', .9), (0, 'solo', 0, 'hum', .4), (1, 'cabeza', 0, 'pop', .6), (2, 'niño', 0, 'pop', .6), (3, 'plato»', 0, 'tick', .7),
   (4, 'necesite»', 0, 'chime', .5), (5, 'fue', 0, 'thud', .5), (6, 'años', 0, 'whoosh', .7), (6, 'derrumba', 0, 'thunder', .8), (6, 'derrumba', 0, 'rain', .7), (7, 'trabajo', 0, 'thud', .8),
   (8, 'caminando', 0, 'whoosh', .4), (9, 'abierta', 0, 'click', .8), (10, 'está…', 0, 'hum', .5), (11, 'platos', 0, 'tock', .8), (11, 'nota', 0, 'pop', .7), (12, 'vendrías»', 0, 'chime', 1.1)],
   off=[(10, 12, .45)])
WORD_SFX['mente'] = dict(bpm=112, mood='fun', chords=[(55, 'M'), (52, 'm'), (48, 'M'), (50, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'escuchar', 0, 'glitch', .6), (0, 'piensas', 0, 'pop', .9), (1, 'siete', 0, 'tick', .8), (2, 'gustó', 0, 'pop', .6), (3, 'riquísimo', 0, 'ding', .8), (4, 'sabe', -.05, 'boom', .7), (4, 'cartón', 0, 'thud', .9),
   (5, 'castigo', 0, 'crunch', .7), (6, 'ocho', 0, 'tick', .8), (7, 'habla', 0, 'hum', .4), (7, 'ruido', 0, 'glitch', .8), (8, 'cuarenta', 0, 'pop', .8), (8, 'comida', 0, 'pop', .7), (8, 'sueño', 0, 'pop', .7), (8, 'chisme', 0, 'pop', .7),
   (9, 'diez', 0, 'tick', .8), (11, 'sonríen', 0, 'chime', .5), (12, 'qué', 0, 'thud', .8), (13, 'escucha', 0, 'whoosh_dn', .7), (14, 'mismo', 0, 'pop', .8),
   (15, 'una', 0, 'tick', .8), (16, 'quiebran', 0, 'boom', .7), (16, 'mirando', 0, 'cash', .6), (17, 'seis', 0, 'tick', .8), (18, 'tres', 0, 'ticks', .6), (18, 'segundos', 0, 'whoosh', .7),
   (19, 'aman', 0, 'chime', .9), (20, 'perro', 0, 'pop', .8), (21, 'comida', 0, 'pop', .8), (21, 'quiero', 0, 'chime', 1)],
   off=[(3, 5, .5), (12, 13, .5), (21, 22, .6)])
WORD_SFX['bostezo'] = dict(bpm=108, mood='fun', chords=[(53, 'M'), (57, 'm'), (50, 'm'), (55, 'M')], intro=[(0.0, 'whoosh', .6)], ev=[
   (0, 'arma', 0, 'boom', .7), (1, 'bostezas', 0, 'wave', .9), (1, 'bostezas', .3, 'whoosh_dn', .8), (1, 'todos', .2, 'thud', .7), (1, 'dormidos', 0, 'thud', .6),
   (2, 'día', 0, 'pop', 1), (3, 'bostezas', .1, 'wave', .9), (3, 'treinta', 0, 'thud', .6), (3, 'profesora', 0, 'thud', .9), (4, 'examen', 0, 'crunch', .6), (5, 'leyenda', 0, 'chime', 1),
   (6, 'día', 0, 'pop', 1), (7, 'cine', -.1, 'wave', .9), (8, 'sala', 0, 'whoosh_dn', .7), (9, 'final', 0, 'ding', .7), (10, 'día', 0, 'pop', 1), (11, 'gritar', 0, 'screech', .5),
   (12, 'bostezo', 0, 'wave', .9), (12, 'paz', 0, 'chime', .8), (13, 'dinero', 0, 'cash', .9), (14, 'día', 0, 'pop', 1), (15, 'hospital', 0, 'ding', .6), (15, 'nerviosos', .1, 'wave', .9), (16, 'mes', 0, 'chime', 1),
   (17, 'día', 0, 'pop', 1), (18, 'error', 0, 'boom', .7), (18, 'bostezas', 0, 'wave', .8), (19, 'chofer', 0, 'screech', 1.1), (19, 'tú', .1, 'boom', .9),
   (20, 'despiertas', 0, 'whoosh', .9), (21, 'clase', 0, 'pop', .6), (22, 'otra', 0, 'thud', .7), (23, 'bosteza', 0, 'wave', 1), (23, 'bosteza', .5, 'thud', .7)],
   off=[(19, 21, .0), (23, 24, .6)])
WORD_SFX['grito'] = dict(bpm=104, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .6), (0.02, 'whoosh', .6)], ev=[
   (0, 'gritando', 0, 'rumble', .7), (0, 'espacio', 0, 'pop', .8), (1, 'doce', 0, 'ding', .9), (1, 'grita', 0, 'boom', 1), (1, 'grita', 0, 'rumble', 1), (2, 'sumara', 0, 'riser', .7), (2, 'rugido', 0, 'boom', 1.1), (2, 'rugido', .05, 'thunder', .8),
   (3, 'no', -.1, 'glitch', 1), (4, 'repartidos', 0, 'pop', .7), (4, 'apaga', 0, 'whoosh_dn', .8), (5, 'vecinos', 0, 'pop', .8), (6, 'nada', 0, 'hum', .4), (6, 'aire', 0, 'chime', .5),
   (7, 'problema', 0, 'boom', .8), (8, 'bebés', 0, 'pop', .9), (8, 'perros', 0, 'pop', .9), (8, 'alarmas', 0, 'siren', .9), (9, 'garganta', 0, 'thud', .8), (10, 'mundial', 0, 'whoosh', .7),
   (11, 'pastillas', 0, 'boom', .7), (11, 'garganta', 0, 'chime', .9)],
   off=[(3, 4, .0), (6, 7, .3)])
WORD_SFX['arepas'] = dict(bpm=110, mood='fun', chords=[(57, 'm'), (53, 'M'), (55, 'M'), (52, 'm')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'arepas…', 0, 'pop', .8), (0, 'arrestan', -.05, 'boom', .8), (0, 'arrestan', 0, 'crunch', .6), (0, 'diez', 0, 'ticks', .6), (0, 'segundos', .1, 'thud', .9),
   (1, '¿por', 0, 'pop', .7), (2, 'maíz', 0, 'pop', .8), (2, 'no', 0, 'glitch', .7), (3, None, 0, 'whoosh', .7), (3, 'américa', 0, 'pop', .8), (3, 'mil', 0, 'riser', .5), (3, 'europa', 0, 'ding', .7),
   (4, 'brujo', -.05, 'boom', .7), (4, 'misteriosa', 0, 'hum', .5), (5, 'atreve', 0, 'riser', .5), (5, 'probarla…', .3, 'crunch', .9), (6, 'iluminan', 0, 'chime', 1.1),
   (7, None, 0, 'whoosh', .8), (7, 'coliseo', 0, 'cash', .8), (8, 'odian', 0, 'thud', .9), (9, 'senado', 0, 'glitch', .4), (9, 'legales', 0, 'boom', .6),
   (10, 'orden', 0, 'whoosh', .7), (10, 'césar…', 0, 'boom', .9), (11, 'arrestarte', 0, 'pop', .8), (12, 'cocinero', 0, 'chime', 1), (12, 'personal', 0, 'cash', .8), (13, 'comenta', 0, 'pop', .9)],
   off=[(10, 11, .4)])
WORD_SFX['azteca'] = dict(bpm=106, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'tenochtitlan', 0, 'wave', .6), (0, 'batería…', 0, 'ding', .9), (0, 'problema', 0, 'boom', .8),
   (1, 'señal', 0, 'glitch', .7), (1, 'wifi', 0, 'glitch', .7), (1, 'enchufes', 0, 'glitch', .8), (2, 'cámara', 0, 'pop', .9),
   (3, 'foto', 0, 'click', 1.1), (4, 'cara', 0, 'boom', .7), (4, 'brillante', 0, 'chime', .8), (5, None, 0, 'whoosh', .8), (5, 'moctezuma', 0, 'boom', .8),
   (6, 'música', 0, 'chime', .9), (7, 'linterna', -.1, 'riser', .6), (7, 'linterna', .1, 'ding', .9), (8, 'arrodillan', 0, 'thud', .9), (8, 'dios', 0, 'chime', 1.1),
   (9, 'rey', 0, 'cash', .9), (10, 'pantalla', 0, 'hum', .5), (10, 'temías…', 0, 'whoosh_dn', .7), (11, 'uno', 0, 'siren', .7), (11, 'batería', 0, 'boom', .9),
   (12, 'poder…', 0, 'whoosh_dn', .8), (13, 'mirando', 0, 'thud', .8), (14, None, 0, 'boom', .7)],
   off=[(11, 12, .5), (13, 15, .3)])
WORD_SFX['gravedad5'] = dict(bpm=100, mood='tense', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'cinco', 0, 'tick', .9), (0, 'apaga…', 0, 'whoosh', .8), (0, 'apaga…', .1, 'hum', .5), (0, 'peor', 0, 'boom', .7),
   (1, 'segundo', 0, 'tick', 1), (2, 'tierra', 0, 'rumble', .5), (2, 'kilómetros', 0, 'pop', .8), (3, 'sales', 0, 'whoosh', .9),
   (4, 'segundo', 0, 'tick', 1), (5, 'autos', 0, 'pop', .8), (5, 'perros', 0, 'pop', .8), (5, 'café', 0, 'pop', .9),
   (6, 'segundo', 0, 'tick', 1), (7, 'océanos', 0, 'wave', 1), (7, 'levantarse', 0, 'rumble', .9),
   (8, 'segundo', 0, 'tick', 1), (9, 'aire', 0, 'whoosh', .8), (9, 'zumban', 0, 'hum', .9),
   (10, 'segundo', 0, 'tick', 1), (11, 'cuarenta', 0, 'pop', .8), (12, 'vuelve', -.05, 'riser', .7), (12, 'vuelve', .15, 'glitch', .8),
   (13, 'cae', 0, 'boom', 1.2), (13, 'cae', .02, 'shatter', .7), (13, 'cae', .05, 'thud', 1), (14, None, 0, 'pop', .8)],
   off=[(12, 13, .2), (13, 14, .0)])
WORD_SFX['sol8'] = dict(bpm=104, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'desaparecer', 0, 'boom', .8), (1, 'única', 0, 'pop', .7), (4, 'almorzar', 0, 'pop', .7), (5, 'ocho', 0, 'tick', .9), (6, 'creer', 0, 'thud', .7),
   (7, 'doce', 0, 'ding', 1), (8, 'vibra', 0, 'hum', .8), (9, 'número', 0, 'glitch', .7), (11, None, 0, 'pop', .8), (12, None, 0, 'pop', .8), (13, None, 0, 'pop', .8),
   (14, None, 0, 'pop', .8), (16, 'cuarenta', 0, 'boom', .8), (17, 'ríes', 0, 'pop', .6), (19, 'brillando', 0, 'chime', .8), (20, 'problema', 0, 'boom', .8),
   (21, 'viejo', 0, 'thud', .8), (22, 'ocho', 0, 'whoosh', .7), (23, 'foto', 0, 'click', 1), (24, 'vibra', 0, 'hum', .8), (25, 'vaso', 0, 'pop', .8),
   (26, None, 0, 'tick', 1), (27, None, 0, 'tick', 1), (28, None, 0, 'tick', 1), (29, 'cocina', 0, 'whoosh', .6), (30, None, 0, 'tick', 1), (31, None, 0, 'tick', 1), (32, None, 0, 'tick', 1.1),
   (33, 'explota', 0, 'shatter', 1.1), (33, 'explota', .02, 'thud', .8), (35, None, 0, 'boom', .8), (36, 'carro', 0, 'pop', .8), (37, 'almuerzo', 0, 'pop', .7),
   (38, 'desapareció', 0, 'thud', .8), (40, 'sol', 0, 'chime', .7), (42, 'fiebre', 0, 'ding', .8), (43, 'terrible', 0, 'boom', .7), (44, 'brillando', 0, 'chime', .7),
   (46, 'luna', 0, 'chime', .9), (47, 'llaves', 0, 'click', 1), (48, None, 0, 'boom', .8), (49, 'golpeas', 0, 'thud', 1), (49, 'golpeas', .2, 'thud', .9), (49, 'balón', 0, 'pop', .7),
   (53, 'idea', 0, 'pop', .7), (54, 'herramientas', 0, 'crunch', .8), (55, 'años', 0, 'ding', .8), (56, None, 0, 'boom', .8), (57, 'nico', 0, 'ring', .8),
   (58, 'vez', 0, 'ring', .8), (59, None, 0, 'ring', .8), (60, None, 0, 'ring', .8), (61, 'buzón', 0, 'thud', .9), (62, 'urgente', 0, 'click', .9), (63, 'leer', 0, 'whoosh_dn', .6),
   (64, None, 0, 'boom', .8), (65, 'parque', 0, 'whoosh', .8), (66, 'globos', 0, 'pop', .8), (66, 'música', 0, 'chime', .8), (67, 'calor', 0, 'pop', .6),
   (68, 'tobogán', 0, 'whoosh', .6), (69, 'grita', 0, 'pop', .8), (70, 'más', 0, 'thud', .8), (71, 'subes', 0, 'whoosh', .7), (71, 'corres', 0, 'whoosh', .8), (72, 'loco', 0, 'pop', .7),
   (73, None, 0, 'boom', .9), (74, 'cielo', 0, 'chime', .7), (76, None, 0, 'riser', .7), (77, 'reflejo', 0, 'chime', .8),
   (79, None, 0, 'tick', 1.1), (80, None, 0, 'tick', 1.1), (81, None, 0, 'tick', 1.2), (82, 'apaga', 0, 'boom', 1.3), (82, 'apaga', .02, 'whoosh_dn', 1),
   (85, 'interruptor', 0, 'click', 1.3), (86, 'medianoche', 0, 'whoosh_dn', .8), (90, 'estrellas', 0, 'chime', 1), (91, None, 0, 'chime', .9), (92, 'ocho', 0, 'ding', .8),
   (93, 'gritos', 0, 'siren', .7), (93, 'gritos', 0, 'boom', .8), (94, 'peor', 0, 'boom', .8), (95, 'suelta', 0, 'rumble', .8), (96, 'cuerda', 0, 'whoosh', .6),
   (97, 'cortó', 0, 'shatter', .8), (97, 'cortó', .02, 'boom', .9), (98, 'disparado', 0, 'whoosh', 1), (98, 'kilómetros', 0, 'pop', .8), (99, 'nada', 0, 'thud', .6),
   (100, 'brillante', 0, 'chime', .8), (102, 'júpiter', 0, 'boom', .8), (103, 'rebotando', 0, 'whoosh', .6), (104, 'despedida', 0, 'chime', .7), (105, 'apagar', 0, 'whoosh_dn', .7),
   (106, 'caos', 0, 'siren', .8), (107, 'bocinas', 0, 'screech', .7), (108, 'todos', 0, 'whoosh', .8), (109, 'atrapado', 0, 'thud', .8), (110, 'túnel', 0, 'whoosh', .7),
   (111, 'mensaje', 0, 'ding', .9), (112, 'calor', 0, 'rumble', .7), (113, 'linterna', 0, 'click', 1), (114, 'elena', 0, 'chime', .8), (115, 'rápido', 0, 'pop', .7),
   (116, 'celular', 0, 'pop', .8), (117, 'cuarenta', 0, 'boom', .8), (117, 'pálida', 0, 'whoosh_dn', .7), (119, None, 0, 'boom', .9), (120, 'frío', 0, 'wave', .5),
   (121, 'café', 0, 'pop', .8), (122, 'electricidad', 0, 'hum', .9), (122, 'electricidad', .1, 'ding', 1)],
   off=[(82, 93, .0), (93, 94, .5), (118, 119, .4)])
WORD_SFX['congelar'] = dict(bpm=104, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'cinco', 0, 'tick', .9), (0, 'desearías', 0, 'boom', .7), (1, 'chasqueas', 0, 'pop', 1.2), (1, 'chasqueas', .05, 'ding', .6), (1, 'congela', 0, 'shatter', .7), (1, 'congela', .05, 'whoosh', .8),
   (2, 'carros', 0, 'pop', .7), (2, 'gente', 0, 'pop', .7), (2, 'paloma', 0, 'chime', .6), (3, 'tú', 0, 'ding', .6),
   (4, 'segundo', 0, 'tick', 1), (5, 'dios', 0, 'chime', .9), (6, 'quisieras', 0, 'pop', .7),
   (7, 'segundo', 0, 'tick', 1), (8, 'negro', 0, 'hum', .7), (9, 'luz', 0, 'glitch', .4), (10, 'ciego', 0, 'boom', .8),
   (11, 'segundo', 0, 'tick', 1), (12, 'gritas', 0, 'whoosh', .4), (13, 'quieto', 0, 'thud', .7),
   (14, 'segundo', 0, 'tick', 1), (15, 'dedo', 0, 'thud', .8), (16, 'cemento', 0, 'crunch', 1),
   (17, 'segundo', 0, 'tick', 1), (18, 'pulmones', 0, 'hum', .6), (19, 'atrapado', 0, 'thud', .8), (19, 'ciego', 0, 'thud', .8), (19, 'aire', 0, 'boom', .8),
   (20, 'vuelve', -.05, 'whoosh', 1), (20, 'vuelve', .05, 'shatter', .6), (21, 'suelo', 0, 'thud', 1.1), (22, 'nada', 0, 'tick', .7),
   (23, 'largos', 0, 'boom', .6), (24, 'chasquear', 0, 'pop', .7), (24, None, 1.4, 'pop', .8)],
   off=[(8, 11, .25), (11, 20, .45), (20, 21, .15)])
WORD_SFX['acelerar'] = dict(bpm=124, mood='fun', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .7)], ev=[
   (0, 'correr', 0, 'whoosh', .8), (0, 'hora', 0, 'tick', .8), (0, 'tierra', 0, 'boom', .7), (1, 'regla', 0, 'pop', .7), (1, 'diez', 0, 'ding', .8),
   (2, 'segundo', 0, 'tick', 1), (3, 'superas', 0, 'whoosh', 1), (4, 'segundo', 0, 'tick', 1), (5, 'rebasas', 0, 'whoosh', .9), (5, 'autopista', 0, 'whoosh', .8), (6, 'conductores', 0, 'screech', .6),
   (7, 'segundo', 0, 'tick', 1), (8, 'fórmula', 0, 'whoosh', 1), (8, 'fórmula', .05, 'screech', .5), (9, 'viento', 0, 'rumble', .7),
   (10, 'minuto', 0, 'tick', 1), (11, 'avión', 0, 'rumble', .9), (12, 'mosquito', 0, 'hum', .5), (12, 'pedrada', -.25, 'thud', 1.2), (12, 'pedrada', -.2, 'pop', .8),
   (13, 'minuto', 0, 'tick', 1), (14, 'bum', -.05, 'boom', 1.4), (15, 'ventanas', -.2, 'shatter', 1), (15, 'paso', 0, 'shatter', .7),
   (16, 'minuto', 0, 'tick', 1), (17, 'quema', 0, 'rumble', .8), (18, 'sobrevivirías', 0, 'boom', .8), (19, 'indestructible', 0, 'chime', .9),
   (20, 'minuto', 0, 'tick', 1), (21, 'pies', 0, 'whoosh', .7), (22, 'órbita', 0, 'chime', .8), (23, 'escapas', 0, 'riser', .7), (23, 'siempre', 0, 'boom', .7),
   (24, 'peor', 0, 'thud', .7), (25, 'corriendo', 0, 'pop', .6), (26, None, 1.4, 'pop', .8)],
   off=[(24, 26, .35)])
WORD_SFX['crecer'] = dict(bpm=108, mood='fun', chords=[(48, 'M'), (55, 'M'), (57, 'm'), (53, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'metro', 0, 'riser', .5), (0, 'semanas', 0, 'tick', .8), (0, 'destruiría', 0, 'boom', .8),
   (1, 'día', 0, 'ding', .8), (2, 'mides', 0, 'pop', .7), (3, 'alto', 0, 'pop', .6), (4, 'día', 0, 'ding', .8), (5, 'aro', 0, 'pop', .6), (6, 'equipos', 0, 'cash', .8),
   (7, 'día', 0, 'ding', .8), (8, 'jirafa', 0, 'pop', .7), (9, 'ropa', 0, 'crunch', .8), (9, 'cama', 0, 'thud', .6), (9, 'zapatos', 0, 'thud', .6),
   (10, 'día', 0, 'ding', .8), (11, 'corazón', 0, 'tock', 1), (11, 'sangre', 0, 'tock', 1), (11, 'cabeza', 0, 'tock', 1), (12, 'mareas', 0, 'glitch', .5),
   (13, 'día', 0, 'ding', .8), (14, 'edificio', 0, 'thud', .8), (15, 'comes', 0, 'whoosh', .8), (15, 'camión', .4, 'crunch', 1), (15, 'hambre', 0, 'rumble', .6),
   (16, 'día', 0, 'ding', .8), (17, 'mil', 0, 'thud', .8), (18, 'setenta', 0, 'boom', 1.1), (20, 'huesos', 0, 'hum', .5), (21, 'crac', -.05, 'crunch', 1.4), (21, 'crac', 0, 'thud', 1),
   (22, 'eiffel', 0, 'chime', .8), (23, 'everest', 0, 'whoosh', .8), (23, 'pequeño', 0, 'chime', .8), (24, None, 1.4, 'pop', .8)],
   off=[(19, 22, .35)])
# 2026-12-11: universe shorts (otro, borde), guiones del usuario
WORD_SFX['otro'] = dict(bpm=100, mood='dream', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'universo', 0, 'whoosh', .9), (0, 'hay', 0, 'boom', .8), (0, 'idéntico', 0, 'ding', .8), (0, 'viendo', 0, 'glitch', .6),
   (1, 'ciencia', 0, 'thud', .9), (2, 'físicos', 0, 'chime', .7), (2, 'calcularon', 0, 'ding', .8), (3, 'incluido', 0, 'pop', .7), (3, 'partículas', 0, 'shatter', .7), (3, 'partículas', .05, 'pop', .9),
   (4, 'limitado', 0, 'click', .9), (5, 'infinito', 0, 'boom', .6), (5, 'nadie', 0, 'tick', .8), (5, 'repiten', 0, 'whoosh', .8), (6, 'eres', 0, 'chime', .9),
   (7, 'Max', 0, 'pop', .7), (7, 'distancia', 0, 'boom', .7), (8, 'ceros', 0, 'riser', .6), (8, 'segundo', 0, 'tick', .9), (8, 'veinte', 0, 'boom', .8),
   (9, 'infinitos', 0, 'whoosh', .8), (9, 'infinitos', 0, 'chime', .8), (10, 'carrera', 0, 'pop', .8), (11, 'nunca', 0, 'thud', .7), (12, 'existe', 0, 'chime', .9),
   (13, 'jamás', 0, 'whoosh_dn', .8), (13, 'jamás', 0, 'boom', .6), (14, None, 0, 'pop', .8), (15, 'comentarios', 0, 'ding', .8)], off=[])
WORD_SFX['borde'] = dict(bpm=108, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'nave', 0, 'click', 1), (0, 'velocidad', 0, 'boom', 1), (0, 'velocidad', .02, 'whoosh', 1), (0, 'borde', 0, 'whoosh', .7), (1, 'nunca', 0, 'thud', 1), (1, 'nunca', .02, 'boom', .6),
   (2, 'Luna', 0, 'whoosh', .9), (2, 'segundo', 0, 'tick', .9), (3, 'Sol', 0, 'whoosh', .9), (3, 'ocho', 0, 'rumble', .6), (4, 'bien', 0, 'ding', .9),
   (5, 'Andrómeda', 0, 'chime', .9), (5, 'te', 0, 'tick', .8), (5, 'años', 0, 'boom', .7), (6, 'problema', 0, 'thud', 1), (7, 'estirando', 0, 'whoosh', .8),
   (8, 'lejanas', 0, 'whoosh', .8), (8, 'rápido', 0, 'pop', .7), (9, 'pared', 0, 'thud', .9), (10, 'luz', 0, 'chime', .8), (11, 'más', 0, 'chime', .9), (11, 'más', 0, 'whoosh', .6),
   (12, None, 0, 'boom', .6), (13, None, 0, 'pop', .8), (14, 'otros', 0, 'chime', .8), (14, 'pregunta', 0, 'glitch', .5), (15, 'afuera', 0, 'whoosh_dn', .8), (16, None, 0, 'pop', .8), (17, 'comentarios', 0, 'ding', .8)], off=[])
WORD_SFX['cable'] = dict(bpm=112, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'cable', 0, 'whoosh', .6), (0, 'cae', 0, 'glitch', .9), (0, 'cae', .05, 'whoosh_dn', .8), (0, 'cerca', 0, 'boom', .8), (0, 'cerca', 0, 'glitch', .8), (0, 'peor', 0, 'thud', 1), (0, 'corriendo.', .1, 'crunch', .8),
   (1, 'raro', 0, 'pop', .8), (2, 'huir', 0, 'whoosh', .8), (3, 'correr', 0, 'whoosh', .6), (3, 'matar', -.1, 'glitch', 1), (3, 'matar', 0, 'boom', 1), (3, 'matar', .05, 'hum', .7),
   (4, 'toca', 0, 'thud', .9), (4, 'electricidad', 0, 'glitch', .8), (4, 'riega', 0, 'hum', .7), (4, 'charco', 0, 'wave', .5), (4, 'charco', 0, 'pop', .7),
   (5, 'fuerte', 0, 'ding', .7), (5, 'débil', 0, 'chime', .6), (6, 'paso', 0, 'whoosh', .7), (6, 'pie', 0, 'pop', .8), (6, 'otro', 0, 'pop', .8), (6, 'distinto', 0, 'thud', 1),
   (7, 'sube', 0, 'glitch', .9), (7, 'sube', 0, 'riser', .5), (7, 'baja', 0, 'glitch', .9), (8, 'hacer', 0, 'chime', .9),
   (9, 'juntos', 0, 'pop', .8), (9, 'pasitos', 0, 'tick', .8), (9, 'arrastrando', 0, 'ticks', .5), (9, 'separarlos', 0, 'thud', .9), (9, 'diez', 0, 'ding', .9),
   (10, 'carro', 0, 'glitch', .7), (10, 'quédate', 0, 'thud', .8), (10, 'llama', 0, 'ring', .6), (11, 'salvar', 0, 'chime', .9), (12, None, 0, 'pop', .9), (12, None, .1, 'ding', .8)], off=[])
WORD_SFX['alejandro'] = dict(bpm=104, mood='tense', chords=[(50, 'm'), (46, 'M'), (48, 'M'), (45, 'm')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'veinticinco', 0, 'pop', .8), (0, 'ejército', 0, 'rumble', .7), (0, 'mundo.', 0, 'boom', .8), (1, 'año', 0, 'whoosh', .6), (1, 'gaugamela.', 0, 'thud', .9),
   (2, 'rey', 0, 'ding', .7), (3, 'cinco', 0, 'boom', .9), (4, 'aplanar', 0, 'rumble', .6), (4, 'carros', 0, 'cart', .7), (4, 'cuchillas', 0, 'glitch', .8),
   (5, 'noche', 0, 'crickets', .6), (5, 'ataquemos', 0, 'whoosh', .6), (6, 'yo', 0, 'thud', .9), (6, 'victorias.', 0, 'ding', .8), (7, 'dormir.', 0, 'pop', .6),
   (8, 'amanecer', 0, 'chime', .7), (8, 'rarísimo.', 0, 'pop', .8), (9, 'frente,', 0, 'thud', .7), (9, 'derecha.', 0, 'whoosh', .8), (10, 'siguieron', 0, 'rumble', .6),
   (11, 'soltó', 0, 'cart', .9), (11, 'cuchillas.', 0, 'whoosh', .8), (12, 'abrieron', 0, 'whoosh', .7), (12, 'tumbaron', 0, 'crunch', .9), (12, 'jabalinas.', 0, 'thud', .9),
   (13, 'esperando:', 0, 'riser', .6), (14, 'rompió', 0, 'crunch', 1), (14, 'centro.', 0, 'boom', .8), (15, 'hueco.', 0, 'ding', .9),
   (16, 'caballería,', 0, 'rumble', .8), (16, 'cuña', 0, 'pop', .8), (16, 'entró', 0, 'whoosh', .9), (16, 'darío.', 0, 'boom', .9),
   (17, 'vio', 0, 'glitch', .7), (17, 'vuelta.', 0, 'whoosh_dn', .8), (18, 'huyó.', 0, 'screech', .7), (19, 'abajo.', 0, 'boom', 1), (19, 'abajo.', .05, 'rumble', .7),
   (20, 'movimiento,', 0, 'chime', .8), (20, 'persa.', 0, 'ding', .9)], off=[])
WORD_SFX['pajaro'] = dict(bpm=80, mood='calm', chords=[(55, 'M'), (52, 'm'), (48, 'M'), (50, 'M')], intro=[(0.0, 'bird', .9), (0.02, 'whoosh', .3)], ev=[
   (0, 'mañana', 0, 'bird', .8), (1, 'contestó', 0, 'birdher', .9), (1, 'contestó', 0, 'hum', .4), (2, 'dúo', 0, 'chime', .6),
   (3, 'empezaba', 0, 'bird', .9), (3, 'ella', 0, 'birdher', .9), (4, 'último', 0, 'boom', .5), (5, 'cantaba', 0, 'bird', .9), (6, 'silencio', 0, 'hum', .4),
   (7, 'nunca', 0, 'thud', .5), (8, 'Ernesto', 0, 'pop', .6), (8, 'escuchaba', 0, 'bird', .45), (9, 'decisión', 0, 'thud', .7), (9, 'noche', 0, 'crickets', .5),
   (10, 'meses', 0, 'whoosh', .5), (10, 'escondidas', 0, 'whistle', .55), (11, 'grabación', 0, 'click', .8), (11, 'hembra', 0, 'birdher', .6),
   (12, 'amanecer', 0, 'chime', .6), (12, 'cantó', 0, 'bird', 1), (13, 'llegó', 0, 'whistle', .9), (13, 'respuesta', 0, 'chime', .9),
   (14, 'voló', 0, 'whoosh', .8), (15, 'pareja', 0, 'hum', .4), (16, 'silbando', 0, 'whistle', .8), (17, 'nadie', 0, 'bird', .8), (17, 'nadie', .3, 'whistle', .6), (17, 'contestara', 0, 'chime', .8)], off=[(4, 5, .5), (7, 8, .5), (15, 16, .55)])
WORD_SFX['gomitas'] = dict(bpm=96, mood='fun', chords=[(55, 'M'), (60, 'M'), (57, 'm'), (53, 'M')], intro=[(0.0, 'pop', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'gomitas', 0, 'pop', .8), (0, 'segundo', 0, 'riser', .5), (1, 'NO', 0, 'screech', .5), (1, 'NO', 0, 'thud', .9), (2, 'cerca', 0, 'whoosh', .5),
   (3, 'puntito', 0, 'tick', .8), (3, 'movía', 0, 'glitch', .5), (4, 'frasco', 0, 'click', .7), (4, 'charco', 0, 'splash', .7), (5, 'días', 0, 'whoosh', .5),
   (6, 'colitas', 0, 'pop', .9), (7, 'patitas', 0, 'pop', .9), (8, 'saltaron', 0, 'boing', 1), (8, 'frasco', 0, 'boing', .8), (9, 'charco', 0, 'splash', .8), (9, 'año', 0, 'ding', .6),
   (10, 'más', 0, 'croak', .9), (10, 'más', .3, 'croak', .7), (11, 'Veinte', 0, 'whoosh', .7), (11, 'Veinte', 0, 'boom', .5), (12, 'laguna', 0, 'chime', .7), (12, 'ranas', 0, 'croak', 1), (12, 'ranas', .35, 'croak', .8),
   (13, 'bióloga', 0, 'ding', .8), (14, 'gomitas', 0, 'pop', .8), (14, 'come', 0, 'croak', .8), (14, 'come', .2, 'chime', .7)], off=[])
WORD_SFX['carrito'] = dict(bpm=118, mood='fun', chords=[(57, 'm'), (53, 'M'), (55, 'M'), (52, 'm')], intro=[(0.0, 'cart', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'rieron', 0, 'pop', .7), (0, 'pista', 0, 'thud', .6), (1, 'curva', 0, 'boom', .6), (1, 'curva', 0, 'skid', .6), (2, 'Mateo', 0, 'pop', .6), (2, 'tablas', 0, 'tock', .9),
   (3, 'nuevos', 0, 'ding', .7), (3, 'rapidísimos', 0, 'whoosh', .8), (4, 'regla', 0, 'thud', .7), (5, 'meta', 0, 'ding', .7), (6, None, 0, 'boom', .8), (6, None, 0, 'cart', .8), (6, None, .02, 'whoosh', .9),
   (7, 'último', 0, 'thud', .7), (8, 'giró', 0, 'whoosh', .7), (9, 'hierba', 0, 'cart', .5), (10, 'carcajadas', 0, 'pop', .7), (11, 'nadie', 0, 'chime', .6),
   (12, 'obra', 0, 'thud', .8), (12, 'arena', 0, 'ding', .6), (13, 'velocidad', 0, 'whoosh', 1), (13, 'velocidad', 0, 'cart', .8), (14, 'patinaron', 0, 'skid', 1), (14, 'uno', 0, 'crunch', .9), (14, 'tras', 0, 'skid', .8), (14, 'otro', 0, 'crunch', .9),
   (15, 'lento', 0, 'cart', .4), (15, 'cruzó', 0, 'chime', 1), (15, 'cruzó', 0, 'boom', .6), (15, 'solo', 0, 'ding', .9)], off=[])
WORD_SFX['paloma'] = dict(bpm=86, mood='calm', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'bird', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'veinte', 0, 'thud', .7), (0, 'paloma', 0, 'bird', .7), (1, 'burlaban', 0, 'pop', .7), (2, 'loco', 0, 'pop', .8), (3, 'pájaro', 0, 'pop', .8),
   (4, 'libre', 0, 'click', .9), (4, 'nadie', 0, 'thud', .9), (5, 'persona', 0, 'whoosh_dn', .5), (6, 'casi', 0, 'ding', .8), (7, 'voló', 0, 'bird', .9), (7, 'voló', 0, 'whoosh', .7),
   (7, 'calle', 0, 'whoosh', .5), (8, 'casa', 0, 'ding', .8), (9, 'abrió', 0, 'tock', .8), (9, 'papelitos', 0, 'pop', .8), (10, 'Hijo', 0, 'chime', .9),
   (11, 'loco', 0, 'thud', .9), (12, 'madre', 0, 'chime', 1), (12, 'vivo', 0, 'bird', .6)], off=[(10, 11, .5)])
WORD_SFX['martin'] = dict(bpm=100, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .7)], ev=[
   (0, 'Martín', 0, 'skid', .9), (0, 'TRES', 0, 'boom', .7), (1, 'anciano', 0, 'hum', .5), (1, 'sombrero', 0, 'pop', .7), (2, 'segunda', 0, 'whoosh', .6), (2, 'desplomó', 0, 'shatter', .9), (2, 'desplomó', 0, 'boom', .8),
   (2, 'segundo', 0, 'tick', .8), (3, 'tercera', 0, 'whoosh', .6), (3, 'cayó', 0, 'crunch', 1), (3, 'cayó', 0, 'rumble', .7), (4, 'seguro', 0, 'thud', .7), (5, 'Muerte', 0, 'glitch', .7), (5, 'persiguiendo', 0, 'riser', .5),
   (6, 'noche', 0, 'thunder', .5), (7, 'sigues', 0, 'thud', .8), (8, 'paz', 0, 'boom', .8), (9, 'sonrió', 0, 'chime', .5), (10, 'Muerte', 0, 'whoosh_dn', .6),
   (11, 'abuelo', 0, 'ding', 1), (12, 'morí', 0, 'hum', .7), (13, 'cuido', 0, 'chime', 1.1)], off=[(11, 14, .45)])
WORD_SFX['herencia'] = dict(bpm=92, mood='tense', chords=[(52, 'm'), (48, 'M'), (50, 'm'), (47, 'M')], intro=[(0.0, 'ticks', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'años', 0, 'tock', .8), (0, 'herencia', 0, 'cash', .8), (0, 'hermano', 0, 'thud', .8), (1, 'nunca', 0, 'thud', .7), (1, 'casa', 0, 'pop', .8), (1, 'autos', 0, 'pop', .8), (1, 'cuentas', 0, 'cash', .9),
   (2, None, 0, 'hum', .5), (3, 'caja', 0, 'tock', .8), (3, 'reloj', 0, 'ticks', .7), (4, 'burlaron', 0, 'pop', .7), (5, 'noche', 0, 'crickets', .6), (5, 'abrió', 0, 'click', 1),
   (6, 'llave', 0, 'ding', .9), (6, 'nota', 0, 'whoosh', .5), (7, 'prueba', 0, 'chime', .7), (8, 'deudas', 0, 'boom', .8), (8, 'deudas', 0, 'whoosh_dn', .6),
   (9, 'verdadero', 0, 'chime', 1), (9, 'verdadero', .1, 'cash', .8), (10, 'casa', 0, 'thud', .8), (11, 'debía', 0, 'boom', .9)], off=[(7, 10, .5)])
# 2026-12-13: twist-story batch (porche, mapache, celular)
WORD_SFX['porche'] = dict(bpm=84, mood='calm', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'crickets', .5), (0.02, 'whoosh', .5)], ev=[
   (0, 'luz', 0, 'click', .9), (0, 'ENCENDIDA', 0, 'hum', .5), (1, 'VEINTE', 0, 'thud', .9), (1, 'AÑOS', 0, 'ticks', .6), (2, 'Nadie', 0, 'pop', .7),
   (3, 'tíos', 0, 'whoosh', .5), (3, 'gasta', 0, 'cash', .9), (3, 'plata', 0, 'cash', .8), (4, 'contesta', 0, 'crickets', .6),
   (5, 'niño', 0, 'whoosh_dn', .5), (5, 'CADA', 0, 'thud', .8), (6, 'alguien', 0, 'chime', .5), (7, 'llave', 0, 'ding', .9), (8, 'ÁBRELE', 0, 'boom', .8),
   (9, 'Anoche', 0, 'thunder', .9), (9, 'tocó', 0, 'tock', 1), (9, 'puerta', 0, 'tock', 1), (10, 'OJOS', 0, 'riser', .6),
   (11, 'susurró', 0, 'hum', .4), (12, 'HIJO', 0, 'chime', .8), (12, 'luz', 0, 'chime', 1), (13, 'tío', 0, 'whoosh', .6), (13, 'NADIE', 0, 'boom', .9)], off=[(9, 11, .5)])
WORD_SFX['mapache'] = dict(bpm=116, mood='fun', chords=[(55, 'M'), (60, 'M'), (57, 'm'), (53, 'M')], intro=[(0.0, 'bird', .6), (0.02, 'whoosh', .6)], ev=[
   (0, 'GALLETAS', 0, 'crunch', .9), (0, 'ventana', 0, 'pop', .7), (1, 'mañana', 0, 'ding', .6), (2, 'como', 0, 'boing', .7), (3, 'Obvio', 0, 'whoosh', .7),
   (4, 'desconocido', 0, 'thud', .8), (5, 'capucha', 0, 'tock', .8), (6, 'RARO', 0, 'screech', .4), (7, 'cámara', 0, 'click', 1),
   (8, 'Tres', 0, 'ticks', .6), (9, 'ALGO', 0, 'whoosh_dn', .7), (10, 'sombra', 0, 'hum', .5), (11, 'BRILLANTES', 0, 'glitch', .6),
   (12, 'diminutas', 0, 'riser', .6), (13, 'MAPACHE', 0, 'boom', .9), (13, 'MAPACHE', .05, 'boing', .8), (14, 'ROBA', 0, 'crunch', .9), (14, 'COCINA', 0, 'pop', .8),
   (15, 'DEVOLVIENDO', 0, 'boing', 1), (15, 'DEVOLVIENDO', .3, 'pop', .8)], off=[(8, 13, .45)])
WORD_SFX['celular'] = dict(bpm=78, mood='tense', chords=[(52, 'm'), (48, 'M'), (53, 'm'), (47, 'M')], intro=[(0.0, 'glitch', .5), (0.02, 'whoosh', .5)], ev=[
   (0, 'video', 0, 'pop', .8), (1, 'TRES', 0, 'thud', .9), (1, 'DIECISIETE', 0, 'tick', .8), (2, 'DURMIENDO', 0, 'hum', .5),
   (3, 'mesa', 0, 'tock', .8), (4, 'minuto', 0, 'glitch', .5), (4, 'ARMARIO', 0, 'screech', .35), (4, 'sola', 0, 'thud', .7),
   (5, 'mano', 0, 'whoosh_dn', .7), (6, 'celular', 0, 'thud', .9), (6, 'celular', 0, 'glitch', .7), (7, 'voltea', 0, 'whoosh', .8), (7, 'CARA', 0, 'boom', .8),
   (8, 'YO', 0, 'boom', .9), (9, 'misma', 0, 'ding', .6), (10, 'NUNCA', 0, 'thud', .9), (10, 'sonrío', 0, 'glitch', .8),
   (11, 'susurra', 0, 'hum', .5), (12, 'NO', 0, 'glitch', .7), (12, 'ARMARIO', 0, 'glitch', .8), (12, 'HOY', 0, 'boom', .9),
   (13, 'fecha', 0, 'tick', .8), (14, 'MAÑANA', 0, 'boom', 1), (14, 'MAÑANA', .4, 'screech', .35)], off=[(4, 8, .4), (11, 13, .3)])
WORD_SFX['colegio'] = dict(bpm=112, mood='fun', chords=[(55, 'M'), (60, 'M'), (57, 'm'), (53, 'M')], intro=[(0.0, 'pop', .6), (0.02, 'whoosh', .6)], ev=[
   (0, 'colegio', 0, 'ring', .5), (0, 'científico', 0, 'ding', .8), (1, 'siete', 0, 'pop', .8), (2, 'cabeza', 0, 'glitch', .6), (2, 'cuarenta', 0, 'thud', .9),
   (3, 'Día', 0, 'whoosh', .6), (3, 'dos', 0, 'tick', .8), (4, 'cielo', 0, 'chime', .8), (4, 'azul', 0, 'ding', .8),
   (5, 'recreo', 0, 'whistle', .7), (5, 'calculas', 0, 'ticks', .6), (5, 'perfecto', 0, 'ding', .8), (6, 'Gol', 0, 'boom', .9), (6, 'Gol', 0, 'whoosh', .8), (6, 'cancha', 0, 'chime', .8),
   (7, 'Semana', 0, 'whoosh', .6), (7, 'director', 0, 'thud', .8), (7, 'oficina', 0, 'tock', .7), (8, 'regañarte', 0, 'screech', .4), (8, 'ayuda', 0, 'pop', .9),
   (9, 'problema', 0, 'thud', .8), (9, 'entienden', 0, 'glitch', .7), (10, 'genio', 0, 'chime', .7), (11, 'solo', 0, 'hum', .5),
   (12, 'entiendes', 0, 'chime', .6), (12, 'feliz', 0, 'pop', .5), (13, 'jugar', 0, 'boing', .9), (13, 'sí', 0, 'ding', .9), (14, 'Volverías', 0, 'whoosh', .6), (15, 'Comenta', 0, 'pop', .9)], off=[(10, 12, .5)])
WORD_SFX['crush'] = dict(bpm=100, mood='fun', chords=[(57, 'M'), (52, 'M'), (54, 'm'), (50, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'crush', 0, 'pop', .7), (0, 'mente', 0, 'glitch', .6), (1, 'escuchar', 0, 'hum', .5), (1, 'TODO', 0, 'thud', .9), (2, 'horas', 0, 'tick', .8),
   (3, 'sabes', 0, 'ding', .6), (4, 'Ocho', 0, 'ring', .6), (5, 'lindo', 0, 'chime', .8), (6, 'sonríe', 0, 'ding', .8), (7, 'Raro', 0, 'boing', .7),
   (8, 'mediodía', 0, 'whoosh', .6), (8, 'salir', 0, 'chime', .7), (9, 'atraganta', 0, 'splash', .9), (9, 'jugo', 0, 'pop', .7),
   (10, 'descubres', 0, 'thud', .9), (10, 'escuchando', 0, 'glitch', .8), (11, 'Pánico', 0, 'siren', .6), (11, 'total', 0, 'boom', .7),
   (12, 'matemáticas', 0, 'ticks', .6), (12, 'perro', 0, 'pop', .8), (12, 'sea', 0, 'boing', .7), (13, 'once', 0, 'crickets', .5), (13, 'acerca', 0, 'whoosh', .5), (13, 'oído', 0, 'riser', .5),
   (14, 'Yo', 0, 'chime', 1), (14, 'también', 0, 'ding', .9), (15, 'Dejarías', 0, 'whoosh', .6), (16, 'Sí', 0, 'pop', .9), (16, 'no', 0, 'pop', .8)], off=[(13, 15, .45)])
WORD_SFX['sinhumanos'] = dict(bpm=92, mood='tense', chords=[(50, 'm'), (46, 'M'), (48, 'M'), (45, 'm')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'humanos', 0, 'glitch', .7), (0, 'mañana', 0, 'thud', .8), (1, 'ocho', 0, 'ring', .6), (1, 'desaparecen', 0, 'whoosh', .9), (1, 'desaparecen', .1, 'pop', .9),
   (2, 'queda', 0, 'hum', .5), (3, 'autos', 0, 'skid', .7), (3, 'quietos', 0, 'thud', .7), (3, 'detienen', 0, 'crunch', .7),
   (4, 'días', 0, 'whoosh', .5), (4, 'apagan', 0, 'glitch', .9), (4, 'apagan', .05, 'boom', .7), (5, 'oscuras', 0, 'whoosh_dn', .8), (5, 'oscuras', 0, 'crickets', .5),
   (6, 'animales', 0, 'bird', .8), (6, 'calles', 0, 'pop', .8), (7, 'años', 0, 'whoosh', .6), (7, 'rompen', 0, 'crunch', .9), (7, 'selva', 0, 'rumble', .7), (7, 'traga', 0, 'bird', .6),
   (8, 'siglos', 0, 'whoosh', .7), (9, 'basura', 0, 'thud', .8), (9, 'plástica', 0, 'ding', .8),
   (10, 'Tierra', 0, 'chime', .8), (11, 'necesitamos', 0, 'hum', .5), (11, 'ella', 0, 'chime', .8), (12, 'primero', 0, 'pop', .8), (13, 'Comenta', 0, 'ding', .9)], off=[(2, 3, .5), (10, 12, .55)])
WORD_SFX['copia'] = dict(bpm=92, mood='tense', chords=[(50, 'm'), (46, 'M'), (48, 'M'), (45, 'm')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'universo', 0, 'hum', .6), (0, 'igual', 0, 'glitch', .8), (1, 'esto', 0, 'pop', .9), (2, 'bien', 0, 'thud', .7),
   (3, 'infinito', 0, 'whoosh', .7), (3, 'átomos', 0, 'pop', .8), (3, 'repiten', 0, 'glitch', .8), (4, 'Tierra', 0, 'boom', .7), (5, 'casa', 0, 'pop', .8),
   (6, 'tú', 0, 'chime', .8), (6, 'cara', 0, 'pop', .8), (6, 'recuerdos', 0, 'pop', .8), (6, 'celular', 0, 'ding', .8), (7, 'inquietante', 0, 'whoosh_dn', .8),
   (8, 'lejos', 0, 'whoosh', .7), (8, 'número', 0, 'ticks', .7), (8, 'universo', 0, 'boom', .8), (9, 'decisión', 0, 'tock', .9), (10, 'cambió', 0, 'whoosh', .8), (10, 'completo', 0, 'chime', .8),
   (11, 'piénsalo', 0, 'hum', .5), (12, 'original', 0, 'boom', .9)], off=[(7, 8, .45), (11, 13, .5)])
WORD_SFX['friccion'] = dict(bpm=104, mood='fun', chords=[(48, 'M'), (55, 'M'), (57, 'm'), (53, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'fricción', 0, 'glitch', .8), (0, 'cinco', 0, 'tock', .9), (1, 'uno', 0, 'ding', .9), (1, 'paso', 0, 'whoosh', .7), (2, 'resbalan', 0, 'skid', .8), (2, 'hielo', 0, 'shatter', .5),
   (3, 'caes', 0, 'thud', 1), (3, 'detienes', 0, 'whoosh', .6), (4, 'deslizándote', 0, 'whoosh', .7), (5, 'dos', 0, 'ding', .9), (5, 'nudos', 0, 'pop', .8), (5, 'solos', 0, 'pop', .8),
   (6, 'tornillos', 0, 'tick', .9), (6, 'girar', 0, 'ticks', .7), (6, 'clavos', 0, 'pop', .9), (6, 'madera', 0, 'thud', .7), (7, 'tres', 0, 'ding', .9), (7, 'frenar', 0, 'screech', .8),
   (8, 'llantas', 0, 'skid', .7), (8, 'nada', 0, 'whoosh', .6), (9, 'cuatro', 0, 'ding', .9), (9, 'muebles', 0, 'whoosh', .6), (9, 'platos', 0, 'shatter', .6), (9, 'personas', 0, 'whoosh', .6),
   (10, 'bajo', 0, 'thud', .9), (11, 'cinco', 0, 'ding', .9), (11, 'golpe', 0, 'boom', 1), (12, 'seco', 0, 'crunch', 1), (12, 'seco', .05, 'thud', 1),
   (14, 'segundos', 0, 'tock', .9), (15, 'irreconocible', 0, 'boom', .8)], off=[(11, 12, .4), (13, 15, .5)])
WORD_SFX['anillos'] = dict(bpm=96, mood='tense', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'anillos', 0, 'whoosh', .8), (0, 'Saturno', 0, 'chime', .8), (1, 'casa', 0, 'pop', .7), (1, 'cielo', 0, 'whoosh', .6), (2, 'gigante', 0, 'boom', .8), (2, 'brillante', 0, 'chime', .7),
   (3, 'Colombia', 0, 'pop', .9), (3, 'México', 0, 'pop', .9), (3, 'luz', 0, 'chime', .8), (4, 'oscuras', 0, 'crickets', .5), (5, 'reflejarían', 0, 'whoosh', .6), (5, 'plateado', 0, 'chime', .9),
   (6, 'Pero', 0, 'whoosh_dn', .8), (7, 'sombra', 0, 'hum', .7), (7, 'meses', 0, 'ticks', .7), (8, 'fríos', 0, 'wave', .6),
   (9, 'roca', 0, 'whoosh', .8), (9, 'hielo', 0, 'shatter', .6), (9, 'meteoritos', 0, 'boom', 1), (9, 'meteoritos', .1, 'rumble', .8),
   (10, 'espectacular', 0, 'chime', .8), (11, 'pagar', 0, 'boom', .8)], off=[(6, 7, .45), (10, 12, .5)])
WORD_SFX['gravedad5b'] = dict(bpm=100, mood='tense', chords=[(50, 'm'), (46, 'M'), (53, 'M'), (48, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'gravedad', 0, 'glitch', .8), (0, 'cinco', 0, 'tock', .9), (1, 'volando', 0, 'whoosh', .7), (2, 'MUCHO', 0, 'boom', .9), (3, 'uno', 0, 'ding', .9), (3, 'flota', 0, 'whoosh', .7),
   (4, 'Tú', 0, 'pop', .9), (4, 'perro', 0, 'boing', .8), (4, 'café', 0, 'splash', .6), (5, 'tranquilo', 0, 'chime', .7), (5, 'disparado', 0, 'whoosh', .6), (6, 'giras', 0, 'whoosh', .6), (6, 'Tierra', 0, 'chime', .7),
   (7, 'dos', 0, 'ding', .9), (7, 'aire', 0, 'wave', .6), (7, 'aplastado', 0, 'thud', .8), (8, 'escaparse', 0, 'whoosh', .9), (8, 'espacio', 0, 'whoosh_dn', .6), (9, 'truenan', 0, 'crunch', .9), (9, 'truenan', .15, 'pop', 1),
   (10, 'tres', 0, 'ding', .9), (10, 'piscinas', 0, 'splash', .8), (10, 'mares', 0, 'wave', .8), (10, 'despegan', 0, 'whoosh', .7), (11, 'casas', 0, 'boom', .8),
   (12, 'cuatro', 0, 'ding', .9), (12, 'aterrador', 0, 'whoosh_dn', .8), (13, 'centro', 0, 'hum', .7), (13, 'peso', 0, 'thud', .9), (14, 'gravedad', 0, 'glitch', .6),
   (15, 'EXPANDIRSE', 0, 'rumble', 1), (15, 'EXPANDIRSE', .1, 'boom', .8), (16, 'cinco', 0, 'ding', .9), (16, 'vuelve', 0, 'riser', .6), (17, 'cae', 0, 'boom', 1), (17, 'cae', .05, 'crunch', 1),
   (18, 'Terremotos', 0, 'rumble', 1), (18, 'mundo', 0, 'shatter', .6), (19, 'tsunamis', 0, 'wave', 1), (19, 'costa', 0, 'splash', .9),
   (20, 'segundos', 0, 'tock', .9), (21, 'bastaría', 0, 'boom', .7), (22, 'harías', 0, 'chime', .8)], off=[(12, 13, .45), (20, 22, .5)])
WORD_SFX['notas'] = dict(bpm=74, mood='calm', chords=[(48, 'M'), (45, 'm'), (41, 'M'), (43, 'M')], intro=[(0.0, 'chime', .5), (0.02, 'whoosh', .5)], ev=[
   (0, 'nota', 0, 'pop', .8), (0, 'almuerzo', 0, 'click', .6), (1, 'días', 0, 'tick', .7), (2, 'uno', 0, 'ding', .7), (3, 'Chistes', 0, 'boing', .7), (3, 'dibujitos', 0, 'pop', .7), (3, 'ánimo', 0, 'chime', .6),
   (4, 'burlaba', 0, 'whoosh', .5), (5, 'todas', 0, 'thud', .6), (6, 'quince', 0, 'chime', .5), (6, 'murió', 0, 'boom', .6), (7, 'siguiente', 0, 'bird', .5), (8, 'nota', 0, 'ding', .9),
   (9, 'también', 0, 'pop', .7), (10, 'letra', 0, 'chime', .7), (11, 'mamá', 0, 'whoosh', .5), (12, 'pregunté', 0, 'whoosh_dn', .5), (13, 'graduación', 0, 'riser', .5), (13, 'última', 0, 'chime', .8),
   (16, 'enfermo', 0, 'thud', .5), (16, 'mil', 0, 'whoosh', .7), (17, 'última', 0, 'ding', .6), (18, 'orgulloso', 0, 'chime', 1.0), (19, 'día', 0, 'chime', .8)], off=[(14, 18, .45)])
WORD_SFX['perro'] = dict(bpm=78, mood='calm', chords=[(43, 'M'), (40, 'm'), (48, 'M'), (45, 'm')], intro=[(0.0, 'tock', .6), (0.02, 'whoosh', .5)], ev=[
   (0, 'seis', 0, 'ding', .8), (0, 'perro', 0, 'boing', .5), (0, 'parada', 0, 'thud', .5), (1, 'teoría', 0, 'pop', .7), (2, 'muerto', 0, 'thud', .7), (3, 'esperando', 0, 'whoosh_dn', .5),
   (4, 'comida', 0, 'pop', .7), (5, 'fotos', 0, 'click', 1.0), (5, 'fotos', .2, 'click', .8), (6, 'lloraban', 0, 'chime', .5), (7, 'niña', 0, 'pop', .7), (7, 'seguirlo', 0, 'whoosh', .5),
   (9, 'bus', 0, 'rumble', .8), (9, 'llegó', 0, 'skid', .6), (10, 'bajó', 0, 'thud', .5), (10, 'ciego', 0, 'chime', .6), (11, 'levantó', 0, 'boing', .6), (12, 'pierna', 0, 'chime', .6),
   (13, 'paso', 0, 'tick', .6), (13, 'casa', 0, 'ding', .7), (14, 'notado', 0, 'whoosh_dn', .5), (15, 'nadie', 0, 'thud', .6), (16, 'él', 0, 'chime', 1.0)], off=[(14, 16, .5)])
WORD_SFX['ascensor'] = dict(bpm=84, mood='tense', chords=[(45, 'm'), (44, 'M'), (41, 'M'), (40, 'M')], intro=[(0.0, 'hum', .6), (0.02, 'whoosh_dn', .5)], ev=[
   (0, 'tres', 0, 'click', .9), (1, 'detuvo', 0, 'thud', .7), (1, 'siete', 0, 'ding', 1.0), (2, 'abrieron', 0, 'whoosh', .6), (2, 'oscuro', 0, 'hum', .6), (3, 'Nadie', 0, 'whoosh_dn', .5),
   (5, 'falla', 0, 'glitch', .6), (6, 'siguiente', 0, 'ding', .8), (7, 'otra', 0, 'ding', .8), (8, 'señora', 0, 'whoosh', .5), (9, 'susurró', 0, 'whoosh', .5), (10, 'siete', 0, 'screech', .5),
   (11, 'dos', 0, 'ding', .7), (12, 'quejarme', 0, 'tock', .6), (13, 'confundido', 0, 'pop', .5), (14, 'seis', 0, 'boom', .9), (15, 'tarjeta', 0, 'click', .7), (16, 'setecientos', 0, 'glitch', .8),
   (16, 'cuatro', 0, 'boom', .9), (17, 'noche', 0, 'hum', .7), (18, 'buscarme', 0, 'ding', 1.0), (18, 'buscarme', .1, 'boom', .8)], off=[(3, 5, .4), (17, 18, .4)])
WORD_SFX['lampara'] = dict(bpm=76, mood='calm', chords=[(50, 'm'), (46, 'M'), (41, 'M'), (48, 'M')], intro=[(0.0, 'hum', .5), (0.02, 'whoosh', .5)], ev=[
   (0, 'TREINTA', 0, 'tock', .7), (0, 'lámpara', 0, 'chime', .8), (1, 'montaña', 0, 'whoosh', .6), (2, 'noches', 0, 'crickets', .6), (3, 'LOCO', 0, 'thud', .8),
   (4, 'esposa', 0, 'chime', .6), (5, 'vecinos', 0, 'pop', .7), (6, 'apagara', 0, 'pop', .7), (7, 'sonreía', 0, 'ding', .6), (8, 'murió', 0, 'boom', .7),
   (9, 'APAGADA', 0, 'click', .9), (9, 'APAGADA', .05, 'thud', .7), (10, 'MOTORES', 0, 'rumble', .9), (11, 'camiones', 0, 'skid', .7), (12, 'bajaron', 0, 'thud', .6),
   (13, 'luz', 0, 'ding', .7), (14, 'ÚNICA', 0, 'chime', .8), (15, 'PELIGROSA', 0, 'screech', .7), (16, 'nadie', 0, 'whoosh_dn', .6), (17, 'CUIDANDO', 0, 'riser', .6),
   (17, 'todos', 0, 'chime', .9), (18, 'enciende', 0, 'click', .8), (18, 'noche', 0, 'chime', .7)], off=[(8, 10, .5), (16, 17, .55)])
WORD_SFX['mentiras'] = dict(bpm=80, mood='calm', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'chime', .5), (0.02, 'whoosh', .5)], ev=[
   (0, 'NÚMERO', 0, 'ding', .8), (1, 'MENTIRAS', 0, 'glitch', .6), (1, 'toda', 0, 'thud', .6), (2, 'novecientas', 0, 'pop', .8), (3, 'CERO', 0, 'chime', .9),
   (4, 'admiré', 0, 'chime', .6), (5, 'honesta', 0, 'pop', .8), (6, 'sola', 0, 'thud', .7), (7, 'certificado', 0, 'whoosh', .6), (8, 'cero', 0, 'tick', .7),
   (9, 'TRES', 0, 'boom', .9), (10, 'tres', 0, 'pop', .7), (11, 'recordé', 0, 'riser', .6), (12, 'comida', 0, 'tock', .6), (13, 'comí', 0, 'glitch', .7),
   (14, 'llorando', 0, 'whoosh_dn', .5), (15, 'bien', 0, 'glitch', .7), (16, 'doble', 0, 'tick', .6), (17, 'cansada', 0, 'glitch', .7), (18, 'todas', 0, 'thud', .8),
   (19, 'MÍ', 0, 'chime', 1.0)], off=[(11, 12, .5), (18, 19, .5)])
WORD_SFX['cajera'] = dict(bpm=96, mood='tense', chords=[(52, 'm'), (48, 'M'), (50, 'm'), (47, 'M')], intro=[(0.0, 'ticks', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'setenta', 0, 'pop', .7), (0, 'banco', 0, 'ding', .7), (0, 'ahorros', 0, 'cash', .8), (1, 'Urgente', 0, 'thud', .9), (2, 'revisó', 0, 'click', .8),
   (3, 'caído', 0, 'glitch', .8), (4, 'insistió', 0, 'pop', .7), (5, 'documento', 0, 'click', .7), (6, 'firma', 0, 'whoosh', .6), (7, 'gerente', 0, 'tock', .7),
   (8, 'fila', 0, 'ticks', .6), (9, 'quejaba', 0, 'pop', .7), (10, 'INÚTIL', 0, 'boom', .9), (11, 'teléfono', 0, 'ring', .6), (12, 'nieto', 0, 'chime', .5),
   (13, 'minutos', 0, 'siren', .7), (13, 'POLICÍAS', 0, 'thud', .9), (14, 'señora', 0, 'whoosh', .6), (15, 'hombre', 0, 'siren', .6), (15, 'teléfono', 0, 'riser', .6),
   (16, 'nieto', 0, 'glitch', .8), (17, 'ESTAFADOR', 0, 'boom', 1.0), (18, 'notado', 0, 'whoosh_dn', .6), (19, 'tiempo', 0, 'ding', .8), (20, 'inútil', 0, 'thud', .6),
   (20, 'salvó', 0, 'chime', 1.0)], off=[(15, 18, .5)])
WORD_SFX['cocacola'] = dict(bpm=92, mood='calm', chords=[(45, 'm'), (41, 'M'), (43, 'M'), (40, 'm')], intro=[(0.0, 'whoosh', .6), (0.02, 'boom', .5)], ev=[
   (0, 'egipto', 0, 'whoosh', .7), (0, 'latas', 0, 'pop', .7), (1, 'ejecutan', 0, 'thud', .9), (2, 'lata', 0, 'click', .7), (3, 'pssst', 0, 'whoosh_dn', 1.0), (3, 'pssst', 0, 'glitch', .6),
   (4, 'gritan', 0, 'screech', .7), (5, 'serpiente', 0, 'boing', .7), (6, 'prueba', 0, 'pop', .6), (7, 'platos', 0, 'boing', .8), (8, 'azúcar', 0, 'ding', .7), (9, 'miel', 0, 'chime', .6),
   (10, 'cien', 0, 'pop', .8), (11, 'problema', 0, 'thud', .8), (11, 'monedas', 0, 'cash', .7), (12, 'pan', 0, 'pop', .7), (13, 'cerveza', 0, 'splash', .7), (14, 'pirámides', 0, 'tock', .7),
   (15, 'faraón', 0, 'riser', .8), (16, 'bebida', 0, 'whoosh', .6), (17, 'dioses', 0, 'chime', 1.0), (18, 'rico', 0, 'cash', .9), (19, 'diez', 0, 'tick', .8), (20, 'acaben', 0, 'whoosh_dn', .6),
   (21, 'brujo', 0, 'boom', 1.0), (22, 'lata', 0, 'ding', .8)], off=[(3, 4, .5), (21, 22, .5)])
WORD_SFX['hoyo'] = dict(bpm=96, mood='tense', chords=[(40, 'm'), (36, 'M'), (38, 'M'), (35, 'M')], intro=[(0.0, 'whoosh_dn', .7), (0.02, 'rumble', .5)], ev=[
   (0, 'hoyo', 0, 'whoosh_dn', .8), (0, 'planeta', 0, 'boom', .7), (1, 'minutos', 0, 'ticks', .7), (2, 'estómago', 0, 'boing', .6), (3, 'rápido', 0, 'whoosh', .8),
   (4, 'calor', 0, 'rumble', .7), (5, 'rojas', 0, 'rumble', .8), (6, 'centro', 0, 'boom', .8), (6, 'veintiocho', 0, 'riser', .7), (7, 'sol', 0, 'thud', .9),
   (8, 'loco', 0, 'glitch', .9), (9, 'frenar', 0, 'skid', .8), (10, 'atrás', 0, 'whoosh_dn', .7), (11, 'mundo', 0, 'whoosh', .7), (12, 'cabeza', 0, 'pop', .8),
   (13, 'caer', 0, 'boing', .9), (14, 'roce', 0, 'wave', .6), (15, 'flotando', 0, 'chime', .8), (15, 'siempre', 0, 'hum', .6), (16, 'saltar', 0, 'ding', .8)], off=[(8, 9, .5)])
WORD_SFX['internet'] = dict(bpm=94, mood='tense', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'ticks', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'ocho', 0, 'ring', .6), (0, 'apaga', 0, 'glitch', .9), (0, 'planeta', 0, 'boom', .7), (1, 'qué', 0, 'boing', .6), (2, 'uno', 0, 'thud', .8),
   (2, 'whatsapp', 0, 'pop', .7), (2, 'tiktok', 0, 'pop', .7), (2, 'youtube', 0, 'pop', .8), (3, 'millones', 0, 'whoosh', .6), (4, 'segundos', 0, 'tick', .8),
   (5, 'dos', 0, 'thud', .8), (5, 'funcionar', 0, 'glitch', .8), (6, 'pagar', 0, 'thud', .8), (7, 'cajeros', 0, 'cash', .6), (7, 'cuadra', 0, 'whoosh', .7), (8, 'sirven', 0, 'crunch', .8),
   (9, 'tres', 0, 'thud', .8), (9, 'vuelos', 0, 'click', .6), (9, 'cierran', 0, 'shatter', .5), (9, 'comida', 0, 'pop', .7), (10, 'gps', 0, 'ding', .9), (11, 'satélites', 0, 'riser', .7),
   (12, 'siete', 0, 'thud', .8), (12, 'extraño', 0, 'crickets', .6), (13, 'calle', 0, 'whoosh', .6), (14, 'vecinos', 0, 'chime', .8), (15, 'regresa', 0, 'ring', .7), (16, 'cuenta', 0, 'pop', .7),
   (17, 'internet', 0, 'ding', .8)], off=[(12, 13, .5)])
WORD_SFX['vaso'] = dict(bpm=84, mood='dream', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .6), (0.02, 'chime', .4)], ev=[
   (0, 'mendigo', 0, 'thud', .6), (0, 'millonario', 0, 'cash', .6), (0, 'agua', 0, 'splash', .6), (1, 'años', 0, 'tick', .7), (1, 'vida', 0, 'chime', .7),
   (2, 'calor', 0, 'hum', .6), (3, 'tocó', 0, 'tock', .9), (3, 'mansión', 0, 'whoosh', .5), (4, 'abajo', 0, 'whoosh_dn', .6), (5, 'puerta', 0, 'click', .6),
   (6, 'agua', 0, 'splash', .6), (6, 'comida', 0, 'pop', .6), (6, 'billete', 0, 'cash', .7), (8, 'cara', 0, 'chime', .7), (9, 'años', 0, 'ticks', .7),
   (10, 'todo', 0, 'crunch', .8), (11, 'enfermo', 0, 'thud', .8), (12, 'nadie', 0, 'click', .5), (13, 'pagar', 0, 'cash', .5), (14, 'jefe', 0, 'whoosh', .7),
   (15, 'fijamente', 0, 'riser', .6), (17, 'agua', 0, 'boom', .6), (18, 'nota', 0, 'pop', .7), (19, 'pagada', 0, 'thud', .9), (20, 'agua', 0, 'chime', .9)], off=[(16, 17, .5)])
WORD_SFX['libro'] = dict(bpm=80, mood='dream', chords=[(41, 'M'), (45, 'm'), (43, 'M'), (48, 'M')], intro=[(0.0, 'whoosh', .5), (0.02, 'chime', .4)], ev=[
   (0, 'libro', 0, 'thud', .6), (0, 'dólar', 0, 'cash', .7), (1, 'nota', 0, 'pop', .7), (1, 'vida', 0, 'chime', .7), (3, 'banca', 0, 'whoosh', .5), (3, 'cinco', 0, 'ding', .7),
   (4, 'broma', 0, 'boing', .6), (5, 'ganó', 0, 'whoosh', .6), (6, 'parque', 0, 'bird', .6), (7, 'anciano', 0, 'tock', .6), (8, 'nota', 0, 'pop', .7), (9, 'llorar', 0, 'hum', .5),
   (10, 'años', 0, 'ticks', .6), (11, 'amaba', 0, 'chime', .7), (13, 'vino', 0, 'thud', .7), (14, 'silencio', 0, 'crickets', .5), (15, 'celular', 0, 'click', .7),
   (16, 'foto', 0, 'pop', .7), (17, 'ella', 0, 'riser', .6), (18, 'asintió', 0, 'thud', .7), (19, 'abuela', 0, 'boom', .7), (21, 'murió', 0, 'whoosh_dn', .6), (22, 'encontró', 0, 'chime', .9)], off=[(14, 15, .5)])
WORD_SFX['invisible'] = dict(bpm=92, mood='tense', chords=[(40, 'm'), (36, 'M'), (43, 'M'), (38, 'M')], intro=[(0.0, 'whoosh', .6), (0.02, 'click', .5)], ev=[
   (0, 'ignoraban', 0, 'whoosh_dn', .6), (0, 'nuevo', 0, 'pop', .6), (1, 'realidad', 0, 'riser', .6), (2, 'lunes', 0, 'ding', .6), (2, 'mochila', 0, 'thud', .5),
   (3, 'baño', 0, 'boing', .7), (4, 'nadie', 0, 'crickets', .6), (5, 'café', 0, 'pop', .7), (6, 'burla', 0, 'boing', .6), (7, 'gritaba', 0, 'boom', .8),
   (8, 'quejaba', 0, 'hum', .5), (9, 'observaba', 0, 'tick', .7), (10, 'libreta', 0, 'click', .7), (11, 'mes', 0, 'ticks', .6), (12, 'dueño', 0, 'cash', .7),
   (13, 'abrió', 0, 'riser', .7), (14, 'nuevo', 0, 'whoosh', .7), (15, 'traje', 0, 'boom', .9), (16, 'libreta', 0, 'click', .7), (17, 'nadie', 0, 'thud', .9),
   (18, 'tarde', 0, 'whoosh_dn', .6), (19, 'gerente', 0, 'chime', .9)], off=[(13, 14, .5)])
WORD_SFX['restaurante'] = dict(bpm=90, mood='tense', chords=[(40, 'm'), (36, 'M'), (43, 'M'), (38, 'M')], intro=[(0.0, 'whoosh', .6), (0.02, 'click', .5)], ev=[
   (0, 'echar', 0, 'whoosh', .6), (0, 'ropa', 0, 'thud', .6), (1, 'diez', 0, 'tick', .8), (1, 'minutos', 0, 'ticks', .6), (2, 'servía', 0, 'boing', .5), (3, 'reían', 0, 'boing', .7),
   (4, 'mateo', 0, 'pop', .7), (4, 'agua', 0, 'splash', .5), (5, 'sopa', 0, 'pop', .6), (6, 'bolsillo', 0, 'cash', .8), (7, 'vio', 0, 'riser', .6), (8, 'mañana', 0, 'boom', .8),
   (9, 'entraron', 0, 'whoosh', .7), (9, 'abogados', 0, 'tock', .9), (10, 'carpeta', 0, 'click', .7), (12, 'compra', 0, 'riser', .6), (12, 'lista', 0, 'thud', .9),
   (13, 'dueño', 0, 'boom', .9), (14, 'gerente', 0, 'riser', .6), (15, 'mateo', 0, 'chime', .9), (16, 'justicia', 0, 'ding', .8)], off=[(13, 14, .5)])
WORD_SFX['cafes'] = dict(bpm=82, mood='dream', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .5), (0.02, 'chime', .4)], ev=[
   (0, 'quince', 0, 'ticks', .6), (0, 'cafés', 0, 'pop', .7), (1, 'segundo', 0, 'boing', .6), (2, 'esposa', 0, 'hum', .5), (3, 'memoria', 0, 'glitch', .4),
   (4, 'siguió', 0, 'whoosh', .6), (5, 'café', 0, 'pop', .7), (5, 'guardia', 0, 'tock', .7), (6, 'nombre', 0, 'boing', .5), (7, 'veinte', 0, 'whoosh_dn', .6), (7, 'esquina', 0, 'screech', .5),
   (8, 'carro', 0, 'boom', .7), (8, 'llamas', 0, 'rumble', .6), (9, 'nada', 0, 'whoosh_dn', .5), (10, 'giró', 0, 'whoosh', .6), (11, 'leyó', 0, 'riser', .6), (12, 'gracias', 0, 'chime', .9),
   (13, 'mismo', 0, 'ding', .7)], off=[(11, 12, .5)])
WORD_SFX['pato'] = dict(bpm=88, mood='dream', chords=[(41, 'M'), (45, 'm'), (43, 'M'), (48, 'M')], intro=[(0.0, 'whoosh', .5), (0.02, 'chime', .4)], ev=[
   (0, 'joyas', 0, 'chime', .6), (1, 'horrible', 0, 'boing', .7), (1, 'pato', 0, 'pop', .7), (2, 'murió', 0, 'hum', .5), (2, 'llevó', 0, 'whoosh', .6), (3, 'riéndose', 0, 'boing', .6),
   (4, 'vender', 0, 'cash', .6), (5, 'joyero', 0, 'click', .6), (6, 'falsas', 0, 'boom', .9), (6, 'todas', 0, 'thud', .8), (7, 'colgó', 0, 'tock', .7), (8, 'encantaba', 0, 'chime', .6),
   (9, 'flojo', 0, 'tick', .7), (10, 'cayó', 0, 'shatter', .8), (11, 'escondido', 0, 'riser', .7), (12, 'original', 0, 'chime', .8), (12, 'famoso', 0, 'ding', .7), (13, 'valía', 0, 'cash', .8),
   (14, 'nota', 0, 'pop', .7), (15, 'brilla', 0, 'chime', .6), (16, 'brilla', 0, 'chime', .8), (17, 'elegido', 0, 'ding', .8)], off=[(9, 11, .5)])
WORD_SFX['bateria'] = dict(bpm=96, mood='tense', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .6), (0.02, 'ding', .5)], ev=[
   (0, 'roma', 0, 'boom', .7), (0, 'celular', 0, 'pop', .7), (0, 'ciento', 0, 'ding', .7), (1, 'minutos', 0, 'tick', .7), (1, 'arrestar', 0, 'thud', .9),
   (2, 'música', 0, 'chime', .8), (3, 'dioses', 0, 'boom', .8), (3, 'piedra', 0, 'thud', .7), (4, 'linterna', 0, 'click', 1.0), (4, 'linterna', 0, 'hum', .5),
   (5, 'soldados', 0, 'whoosh', .7), (5, 'júpiter', 0, 'boom', .9), (6, 'césar', 0, 'riser', .7), (7, 'selfie', 0, 'click', 1.0), (8, 'cara', 0, 'chime', .8),
   (8, 'definición', 0, 'ding', .8), (9, 'problema', 0, 'thud', .8), (10, 'enchufes', 0, 'glitch', .8), (11, 'pantalla', 0, 'tick', .8), (11, 'apague', 0, 'whoosh_dn', .7),
   (12, 'dios', 0, 'boom', 1.0), (13, 'ciento', 0, 'tick', .8), (14, 'comentarios', 0, 'pop', .8)], off=[(11, 13, .5)])
WORD_SFX['pizzeria'] = dict(bpm=94, mood='calm', chords=[(43, 'M'), (40, 'm'), (45, 'm'), (41, 'M')], intro=[(0.0, 'whoosh', .6), (0.02, 'pop', .5)], ev=[
   (0, 'pizzería', 0, 'pop', .7), (0, 'egipto', 0, 'whoosh', .7), (1, 'faraón', 0, 'boom', .8), (1, 'negocio', 0, 'cash', .8), (2, 'primer', 0, 'thud', .8),
   (2, 'mozzarella', 0, 'glitch', .6), (3, 'cabra', 0, 'boing', .8), (4, 'sale', 0, 'pop', .7), (5, 'segundo', 0, 'thud', .8), (5, 'américa', 0, 'whoosh', .7),
   (6, 'existe', 0, 'crunch', .6), (7, 'dátiles', 0, 'pop', .7), (8, 'raro', 0, 'boing', .7), (8, 'dulce', 0, 'chime', .7), (9, 'pirámides', 0, 'tock', .7),
   (9, 'porción', 0, 'crunch', .7), (10, 'fila', 0, 'whoosh', .8), (10, 'kilómetros', 0, 'boom', .8), (11, 'faraón', 0, 'riser', .8), (11, 'oro', 0, 'cash', .9),
   (12, 'oro', 0, 'cash', .9), (13, 'él', 0, 'thud', .9), (14, 'oro', 0, 'ding', .8), (15, 'pueblo', 0, 'chime', .8), (16, 'ocho', 0, 'pop', .9)], off=[(13, 14, .5)])
WORD_SFX['anillos2'] = dict(bpm=94, mood='tense', chords=[(52, 'm'), (48, 'M'), (55, 'M'), (50, 'M')], intro=[(0.0, 'riser', .5), (0.02, 'whoosh', .6)], ev=[
   (0, 'arriba', 0, 'whoosh', .7), (1, 'anillo', 0, 'boom', .9), (1, 'cielo', 0, 'chime', .8), (2, 'anillos', 0, 'whoosh', .7), (2, 'ecuador', 0, 'ding', .7),
   (3, 'distinto', 0, 'pop', .7), (4, 'línea', 0, 'click', .7), (4, 'delgada', 0, 'pop', .6), (5, 'norte', 0, 'whoosh', .6), (5, 'sur', 0, 'whoosh', .6),
   (6, 'gigante', 0, 'boom', .9), (7, 'noche', 0, 'crickets', .6), (7, 'sol', 0, 'chime', .8), (8, 'claras', 0, 'ding', .7), (9, 'cuidado', 0, 'thud', .9),
   (10, 'sombra', 0, 'whoosh_dn', .8), (10, 'planeta', 0, 'rumble', .6), (11, 'inviernos', 0, 'wave', .6), (11, 'fríos', 0, 'shatter', .5), (12, 'casa', 0, 'chime', .8),
   (13, 'comentarios', 0, 'pop', .8)], off=[(9, 10, .5)])
WORD_SFX['restaurante'] = dict(bpm=90, mood='tense', chords=[(40, 'm'), (36, 'M'), (43, 'M'), (38, 'M')], intro=[(0.0, 'whoosh', .6), (0.02, 'click', .5)], ev=[
   (0, 'echar', 0, 'whoosh', .6), (0, 'ropa', 0, 'thud', .6), (1, 'diez', 0, 'tick', .8), (1, 'minutos', 0, 'ticks', .6), (2, 'servía', 0, 'boing', .5), (3, 'reían', 0, 'boing', .7),
   (4, 'mateo', 0, 'pop', .7), (4, 'agua', 0, 'splash', .5), (5, 'sopa', 0, 'pop', .6), (6, 'bolsillo', 0, 'cash', .8), (7, 'vio', 0, 'riser', .6), (8, 'mañana', 0, 'boom', .8),
   (9, 'entraron', 0, 'whoosh', .7), (9, 'abogados', 0, 'tock', .9), (10, 'carpeta', 0, 'click', .7), (12, 'compra', 0, 'riser', .6), (12, 'lista', 0, 'thud', .9),
   (13, 'dueño', 0, 'boom', .9), (14, 'gerente', 0, 'riser', .6), (15, 'mateo', 0, 'chime', .9), (16, 'justicia', 0, 'ding', .8)], off=[(13, 14, .5)])
WORD_SFX['cafes'] = dict(bpm=82, mood='dream', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .5), (0.02, 'chime', .4)], ev=[
   (0, 'quince', 0, 'ticks', .6), (0, 'cafés', 0, 'pop', .7), (1, 'segundo', 0, 'boing', .6), (2, 'esposa', 0, 'hum', .5), (3, 'memoria', 0, 'glitch', .4),
   (4, 'siguió', 0, 'whoosh', .6), (5, 'café', 0, 'pop', .7), (5, 'guardia', 0, 'tock', .7), (6, 'nombre', 0, 'boing', .5), (7, 'veinte', 0, 'whoosh_dn', .6), (7, 'esquina', 0, 'screech', .5),
   (8, 'carro', 0, 'boom', .7), (8, 'llamas', 0, 'rumble', .6), (9, 'nada', 0, 'whoosh_dn', .5), (10, 'giró', 0, 'whoosh', .6), (11, 'leyó', 0, 'riser', .6), (12, 'gracias', 0, 'chime', .9),
   (13, 'mismo', 0, 'ding', .7)], off=[(11, 12, .5)])
WORD_SFX['pato'] = dict(bpm=88, mood='dream', chords=[(41, 'M'), (45, 'm'), (43, 'M'), (48, 'M')], intro=[(0.0, 'whoosh', .5), (0.02, 'chime', .4)], ev=[
   (0, 'joyas', 0, 'chime', .6), (1, 'horrible', 0, 'boing', .7), (1, 'pato', 0, 'pop', .7), (2, 'murió', 0, 'hum', .5), (2, 'llevó', 0, 'whoosh', .6), (3, 'riéndose', 0, 'boing', .6),
   (4, 'vender', 0, 'cash', .6), (5, 'joyero', 0, 'click', .6), (6, 'falsas', 0, 'boom', .9), (6, 'todas', 0, 'thud', .8), (7, 'colgó', 0, 'tock', .7), (8, 'encantaba', 0, 'chime', .6),
   (9, 'flojo', 0, 'tick', .7), (10, 'cayó', 0, 'shatter', .8), (11, 'escondido', 0, 'riser', .7), (12, 'original', 0, 'chime', .8), (12, 'famoso', 0, 'ding', .7), (13, 'valía', 0, 'cash', .8),
   (14, 'nota', 0, 'pop', .7), (15, 'brilla', 0, 'chime', .6), (16, 'brilla', 0, 'chime', .8), (17, 'elegido', 0, 'ding', .8)], off=[(9, 11, .5)])
WORD_SFX['numeros'] = dict(bpm=92, mood='tense', chords=[(45, 'm'), (41, 'M'), (48, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .6), (0.05, 'riser', .5)], ev=[
   (0, 'vida', 0, 'tick', .7), (1, 'Despiertas', 0, 'pop', .6), (1, 'número', 0, 'chime', .8), (2, None, 0, 'ding', .7), (3, None, 0, 'whoosh', .6), (3, 'todos', 0, 'chime', .7),
   (4, 'noventa', 0, 'ding', .7), (5, 'doce', 0, 'tock', .8), (6, 'divertido', 0, 'boing', .7), (7, 'mejor', 0, 'whoosh', .6), (8, None, 0, 'boom', 1.0), (8, None, .5, 'tick', .8), (9, 'congela', 0, 'crunch', .7),
   (10, None, 0, 'siren', .5), (10, 'hospital', 0, 'whoosh', .6), (11, 'corazón', 0, 'thud', .8), (11, 'corazón', .35, 'thud', .6), (12, 'operan', 0, 'tick', .7), (13, 'cambia', -.6, 'riser', .7), (14, None, 0, 'chime', .9), (14, None, .1, 'ding', .7),
   (15, 'entiendes', 0, 'hum', .5), (16, 'advertencia', 0, 'boom', .8), (17, 'espejo', 0, 'whoosh', .7), (18, 'ningún', 0, 'whoosh_dn', .6), (19, None, 0, 'riser', .8), (20, None, 0, 'boom', 1.0), (21, None, .1, 'pop', .6)], off=[(8, 9, .5), (18, 20, .5)])
WORD_SFX['cielo'] = dict(bpm=104, mood='dream', chords=[(48, 'M'), (45, 'm'), (41, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .6), (0.9, 'whoosh', .5), (1.6, 'pop', .5)], ev=[
   (1, 'playa', 0, 'click', .7), (1, 'bum', 0, 'boom', 1.0), (2, None, 0, 'wave', .5), (2, 'mundo', 0, 'whoosh', .6), (3, 'galaxia', 0, 'click', .7), (3, 'tres', 0, 'ding', .6), (3, 'noche', 0, 'whoosh_dn', .8), (3, 'noche', .15, 'crickets', .5),
   (4, None, 0, 'screech', .5), (5, 'pájaros', 0, 'bird', .6), (6, 'risa', 0, 'boing', .7), (7, 'gato', 0, 'pop', .7), (8, 'gigante', 0, 'boom', .9), (8, 'gigante', .3, 'rumble', .5), (9, 'noticias', 0, 'ding', .7), (10, 'gobiernos', 0, 'siren', .5),
   (11, None, 0, 'riser', .5), (12, 'cae', 0, 'whoosh_dn', .8), (13, 'quiebra', 0, 'shatter', 1.0), (14, None, 0, 'hum', .6), (15, 'grieta', -.4, 'shatter', .8), (15, 'grieta', 0, 'thunder', .8), (16, None, 0, 'rumble', .6), (17, 'asomarse', 0, 'boom', 1.0), (18, None, .1, 'pop', .6)], off=[(12, 13, .5), (14, 17, .4)])
WORD_SFX['invisible2'] = dict(bpm=100, mood='tense', chords=[(43, 'M'), (48, 'M'), (45, 'm'), (41, 'M')], intro=[(0.0, 'whoosh', .5)], ev=[
   (0, 'despertaras', 0, 'chime', .7), (0, 'invisible', 0, 'pop', .8), (1, None, 0, 'tick', .6), (1, 'mejor', 0, 'chime', .8), (2, 'gratis', 0, 'cash', .7), (2, 'cine', 0, 'crunch', .6), (3, 'hermano', -.5, 'whoosh', .7), (3, 'hermano', 0, 'screech', .5), (4, 'fuiste', 0, 'boing', .6),
   (5, 'problema', 0, 'boom', .9), (6, 'ojos', 0, 'whoosh', .5), (6, 'luz', 0, 'chime', .8), (7, 'invisible', 0, 'riser', .5), (7, 'atraviesa', 0, 'whoosh', .8), (8, 'ojos', 0, 'glitch', .7), (9, None, 0, 'tock', .7), (10, None, 0, 'whoosh_dn', .9), (10, 'total', 0, 'hum', .6), (11, 'ciego', 0, 'boom', 1.0),
   (12, 'calle', 0, 'rumble', .5), (13, None, .1, 'whoosh', .9), (13, 'frena', -.2, 'whoosh', .9), (13, 'frena', 0, 'screech', .6), (13, 've', 0, 'tock', .6), (14, None, 0, 'ring', .4), (15, 'corriendo', 0, 'whoosh', .7), (15, 'voz', 0, 'hum', .5), (16, None, 0, 'chime', .5), (17, 'tampoco', 0, 'whoosh_dn', .7), (17, 'nadie', 0, 'boom', .7), (18, None, .1, 'pop', .6)], off=[(9, 12, .5), (17, 18, .4)])
WORD_SFX['guardia'] = dict(bpm=112, mood='fun', chords=[(45, 'm'), (50, 'm'), (52, 'M'), (45, 'm')], intro=[(0.0, 'whoosh', .6), (0.3, 'boing', .4)], ev=[
   (0, 'todas', 0, 'tock', .5), (0, 'noches', 0, 'tock', .5), (1, None, 0, 'whoosh', .6), (1, 'sueldo', -.2, 'cash', .9), (2, None, 0, 'crickets', .5), (2, 'cuadro', -.35, 'pop', .8), (3, None, 0, 'boing', .5), (4, None, 0, 'whoosh', .6), (4, 'otro', -.1, 'pop', .8), (5, 'almohada', 0, 'chime', .6),
   (6, None, .3, 'pop', .6), (6, None, .6, 'pop', .6), (6, None, .9, 'pop', .6), (6, None, 1.2, 'pop', .6), (6, 'siete', 0, 'boom', .8), (7, None, 0, 'screech', .4), (8, None, 0, 'thud', .9), (9, 'sonreía', -.1, 'ding', .7), (10, 'siete', 0, 'pop', .5), (10, 'perfecto', 0, 'chime', .8),
   (11, None, 0, 'boing', .5), (12, 'fácil', 0, 'ding', .7), (13, None, 0, 'siren', .7), (13, 'tumbó', 0, 'boom', 1.0), (13, 'tumbó', .05, 'crunch', .8), (14, None, 0, 'whoosh', .6), (14, 'siete', 0, 'ding', .8), (15, 'cuarenta', -.15, 'riser', .5), (15, 'robadas', .3, 'boom', .6), (16, 'cómo', 0, 'pop', .6),
   (17, 'falsos', 0, 'thud', 1.0), (18, None, .1, 'whoosh', .6), (18, 'rastreador', -.2, 'tick', .8), (18, 'rastreador', .2, 'tick', .8), (18, 'escondido', 0, 'ding', .7), (18, 'escondido', .5, 'ding', .7), (19, 'inútil', .4, 'whoosh', .7), (20, None, 0, 'whoosh', .7), (20, 'detective', 0, 'boom', .9), (20, 'detective', .05, 'chime', .8),
   (21, None, .2, 'pop', .6), (22, 'verdaderas', 0, 'thud', .7), (23, None, 0, 'hum', .5), (24, 'colchón', -.25, 'whoosh', .8), (24, 'colchón', 0, 'chime', 1.0), (25, None, 0, 'pop', .6), (26, 'nunca', 0, 'whoosh', .5), (26, 'levanté', .15, 'ding', .8)], off=[(16, 18, .5), (21, 23, .4)])
WORD_SFX['habitacion'] = dict(bpm=76, mood='calm', chords=[(48, 'M'), (45, 'm'), (41, 'M'), (43, 'M')], intro=[(0.0, 'whoosh', .5), (0.1, 'ding', .7)], ev=[
   (0, 'años', 0, 'tock', .7), (0, 'misma', 0, 'ticks', .5), (1, 'jamás', 0, 'boom', .7), (2, None, 0, 'whoosh', .5), (2, 'dejaba', .3, 'cash', .7), (3, None, 0, 'pop', .6), (4, None, 0, 'whoosh_dn', .5), (5, None, 0, 'tock', .5), (5, None, .45, 'tock', .5), (6, 'loco', 0, 'boing', .6),
   (7, None, 0, 'rain', .7), (7, None, .45, 'thunder', .7), (7, 'no', 0, 'tock', .7), (8, None, .3, 'tock', .5), (8, None, .8, 'tock', .5), (8, 'abrió', 0, 'whoosh', .6), (8, 'abrió', .2, 'chime', .5), (9, None, 0, 'hum', .4), (10, None, 0, 'chime', .6), (11, None, 0, 'pop', .5), (12, None, 0, 'whoosh', .5),
   (13, None, 0, 'whoosh_dn', .7), (13, 'perdido', 0, 'boom', .7), (14, None, 0, 'whoosh', .4), (15, 'espérame', 0, 'chime', .6), (15, 'habitación', 0, 'ding', .6), (16, 'tocaron', 0, 'thud', 1.0), (16, 'tocaron', .22, 'thud', 1.0), (16, 'tocaron', .44, 'thud', 1.0), (17, None, 0, 'whoosh', .7), (17, None, .1, 'rain', .5), (17, None, .5, 'thunder', .5),
   (18, 'niño', 0, 'chime', .7), (19, None, 0, 'boom', .6), (20, 'subiendo', 0, 'tock', .8), (20, 'subiendo', .6, 'tock', .8), (20, 'subiendo', 1.2, 'tock', .8), (20, 'subiendo', 1.8, 'tock', .8), (21, None, 0, 'chime', .6), (22, 'doce', 0, 'chime', .9), (22, 'doce', .5, 'ding', .6)], off=[(16, 17, .5), (19, 20, .6)])
WORD_SFX['septimo'] = dict(bpm=84, mood='tense', chords=[(45, 'm'), (41, 'M'), (50, 'm'), (52, 'M')], intro=[(0.0, 'whoosh', .6), (0.1, 'crickets', .5)], ev=[
   (0, 'regla', 0, 'boom', .7), (1, 'séptimo', -.15, 'click', .9), (1, 'séptimo', 0, 'ding', .8), (2, None, 0, 'ding', .7), (2, 'entra', -.1, 'whoosh', .6), (2, 'callas', 0, 'thud', .6), (3, 'mira', 0, 'screech', .5), (3, 'mueves', 0, 'thud', .7), (4, 'temblaba', -.2, 'rumble', .6), (5, None, 0, 'hum', .5), (6, None, 0, 'tock', .6), (7, 'flores', 0, 'chime', .7),
   (8, 'rompí', 0, 'crunch', .7), (9, 'hola', 0, 'pop', .8), (10, 'pálido', -.4, 'riser', .6), (10, 'pálido', 0, 'glitch', .5), (11, 'soltó', 0, 'whoosh_dn', .7), (11, 'soltó', .45, 'splash', .5), (12, None, .1, 'whoosh', .6), (12, None, .5, 'whoosh', .6), (13, 'viera', 0, 'tock', .7), (14, 'espejo', 0, 'chime', .8), (15, 'él', 0, 'ding', .7), (16, None, 0, 'riser', .7), (16, 'no', 0, 'boom', 1.0), (16, 'no', .05, 'glitch', .6),
   (17, None, 0, 'whoosh', .8), (18, None, 0, 'pop', .5), (19, None, 0, 'hum', .5), (20, 'protegerte', .45, 'whoosh', .6), (21, 'asustarlo', 0, 'screech', .5), (22, None, 0, 'riser', .5), (22, 'vivo', .3, 'boom', .9), (23, None, 0, 'bird', .5), (23, 'mudó', -.7, 'cart', .7), (24, None, 0, 'chime', .5), (25, None, 0, 'ding', .6), (25, 'directo', 0, 'screech', .5), (26, None, 0, 'hum', .6),
   (27, 'tampoco', 0, 'whoosh', .5), (27, 'espejo', 0, 'boom', 1.0), (27, 'espejo', .1, 'glitch', .5)], off=[(16, 16, .6), (26, 27, .4)])
def word_cfg(name):
    d = json.load(open(f'src/{name}_words.json')); Wd = d['words']; c = WORD_SFX[name]
    import re
    n = lambda x: re.sub(r'[^\wáéíóúñü]', '', x.lower())
    def at(k, w):
        if w is None: return [x for x in Wd if x['seg'] == k][0]['s']
        return [x for x in Wd if x['seg'] == k and n(x['w']) == n(w)][0]['s']
    segst = lambda k: at(k, None) if any(x['seg'] == k for x in Wd) else d['duration'] + .6
    dur = d['duration'] + .6
    sfx = c.get('intro', [(0.0, 'boom', .7), (0.02, 'whoosh', .7)]) + [(max(0, at(k, w) + o), kind, lv) for k, w, o, kind, lv in c['ev']]
    off = [(segst(a) - .1, min(dur, segst(b)), lv) for a, b, lv in c['off']]
    return dict(dur=dur, bpm=c['bpm'], mood=c['mood'], chords=c['chords'], voicefile=d['voice'], music_off=off, sfx=sfx)
def load_file(path, dur):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64); out = np.zeros(int(dur * SR)); n = min(len(v), len(out)); out[:n] = v[:n]; return out
if len(sys.argv) > 1 and 'pueblo' in sys.argv[1:]: VIDEOS['pueblo'] = pueblo_cfg()
for _n in WORD_SFX:
    if len(sys.argv) > 1 and _n in sys.argv[1:]: VIDEOS[_n] = word_cfg(_n)
for name, cfg in VIDEOS.items():
    if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
    off = json.load(open(f'src/{name}_words.json'))['offset']
    dur = cfg['dur']; N = int(dur * SR)
    voice = load_voice(name, off, dur) if 'voicefile' not in cfg else load_file(cfg['voicefile'], dur)
    mus = music(dur, cfg['bpm'], cfg['chords'], cfg['mood'])
    # music volume automation
    g = np.ones(N)
    for a, b, lv in cfg['music_off']:
        i, j = int(a * SR), int(b * SR); g[i:j] = lv
    g = np.convolve(g, np.ones(4800) / 4800, mode='same'); g[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))
    # duck under the voice
    ve = np.abs(voice); ve = np.convolve(ve, np.ones(2400) / 2400, mode='same'); duck = 1 - 0.45 * np.clip(ve / 0.05, 0, 1)
    duck = np.convolve(duck, np.ones(4800) / 4800, mode='same')
    mus = mus * g * duck
    # true stereo: voice centred, music widened, SFX panned left/right
    sfxL = np.zeros(N + 4 * SR); sfxR = np.zeros(N + 4 * SR)
    for k, (t0, kind, lv) in enumerate(cfg['sfx']):
        s = SFX[kind](); i = int(t0 * SR); pan = 0.0 if kind in ('boom', 'thud', 'rumble', 'riser', 'hum') else (-.45 if k % 2 else .45)
        sfxL[i:i + len(s)] += s * lv * np.sqrt((1 - pan) / 2) * 1.414; sfxR[i:i + len(s)] += s * lv * np.sqrt((1 + pan) / 2) * 1.414
    sfxL, sfxR = sfxL[:N], sfxR[:N]
    DRY = name in ('porche', 'mapache', 'celular', 'saturno', 'agua', 'cubo', 'dolor', 'ladron', 'genio', 'sofia', 'propina', 'examen', 'piloto', 'planetas', 'encendedor', 'carro', 'ventana', 'altura', 'abuelo', 'mente', 'bostezo', 'grito', 'billeteras', 'cocinero', 'platos', 'arepas', 'azteca', 'gravedad5', 'congelar', 'acelerar', 'crecer', 'sol8', 'otro', 'borde', 'cable', 'alejandro', 'pajaro', 'gomitas', 'carrito', 'paloma', 'martin', 'herencia', 'colegio', 'crush', 'sinhumanos', 'copia', 'friccion', 'anillos', 'lampara', 'mentiras', 'cajera', 'gravedad5b', 'notas', 'perro', 'ascensor', 'cocacola', 'hoyo', 'internet', 'vaso', 'libro', 'invisible', 'restaurante', 'cafes', 'pato', 'bateria', 'pizzeria', 'anillos2', 'boveda', 'dostazas', 'reflejo', 'numeros', 'cielo', 'invisible2', 'guardia', 'habitacion', 'septimo')  # the user asked for no echo: no delay-based widening, SFX centred
    if DRY:
        musL2 = musR2 = mus; sfxL = sfxR = (sfxL + sfxR) * .5
    else:
        d = int(0.014 * SR); musR = np.concatenate([np.zeros(d), mus[:-d]])
        side = (mus - musR) * 0.5; musL2 = mus + side * .6; musR2 = musR - side * .6
    vrms = np.sqrt(np.mean(voice[np.abs(voice) > .01] ** 2))
    vgain = 0.12 if name in ('tierra', 'gta', 'futuro') else 0.15; mgain = 0.22 if name in ('tierra', 'gta', 'futuro') else 0.17
    L = voice * (vgain / vrms) + musL2 * mgain + sfxL * 0.2
    R = voice * (vgain / vrms) + musR2 * mgain + sfxR * 0.2
    st = np.tanh(np.stack([L, R], 1) * 1.1) / 1.1
    st *= 0.89 / np.max(np.abs(st))
    pcm = (st * 32767).astype(np.int16)
    with wave.open(f'audio/out/{name}_mix.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print('mix', name)
