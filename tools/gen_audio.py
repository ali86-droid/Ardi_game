"""Generate Ardi's original audio library (all sounds synthesized here, no third-party recordings).
Melodies are public-domain compositions/folk tunes, played by our own synth.
Usage: python3 tools/gen_audio.py   (needs numpy + ffmpeg) -> public/audio/*.mp3 + server/audio_manifest.json
"""
import json, os, subprocess, tempfile, wave
import numpy as np

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio')
LEN = 10.0
rng = np.random.default_rng(7)

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.01, r=0.1):
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR))
    e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R); return e
def note(name):
    names = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}
    n = name[0]; rest = name[1:]; acc = 0
    if rest and rest[0] in '#b': acc = 1 if rest[0] == '#' else -1; rest = rest[1:]
    octv = int(rest) if rest else 4
    return 440 * 2 ** ((names[n] + acc + (octv - 4) * 12) / 12)
def place(buf, sig, at):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if i < len(buf): buf[i:j] += sig[:j - i]

# ---------- instrument voices ----------
def piano(f, d):
    x = t(d + .6); s = sum((0.6 / k) * np.sin(2 * np.pi * f * k * x) * np.exp(-x * (2.5 + k)) for k in range(1, 7))
    return s * env(len(x), .005, .05)
def pluck(f, d, decay=.996, bright=1.0):
    n = int(SR * (d + 1.0)); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p) * bright; out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, .002, .05)
def violin(f, d):
    x = t(d); vib = 5 * np.sin(2 * np.pi * 5.5 * x) * np.clip(x * 2, 0, 1)
    ph = 2 * np.pi * np.cumsum(f + vib) / SR
    s = sum((1 / k) * np.sin(k * ph) for k in range(1, 12)) * 0.35
    return s * env(len(x), .12, .15)
def flute(f, d):
    x = t(d); vib = 4 * np.sin(2 * np.pi * 5 * x)
    ph = 2 * np.pi * np.cumsum(f + vib) / SR
    s = np.sin(ph) * .6 + .12 * np.sin(2 * ph) + rng.normal(0, .03, len(x))
    return s * env(len(x), .08, .1)
def trumpet(f, d):
    x = t(d); ph = 2 * np.pi * f * x
    bright = np.clip(x / .08, 0, 1)
    s = sum((1 / k ** (1.4 - .6 * bright)) * np.sin(k * ph) for k in range(1, 10)) * .3
    return s * env(len(x), .03, .08)
def marimba(f, d):
    x = t(d + .4); s = (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 20)) * np.exp(-x * 6)
    return s * .7 * env(len(x), .002, .02)
def bell(f, d):
    x = t(d + 2.5); ratios = [0.5, 1, 1.19, 1.56, 2, 2.51, 3]
    s = sum(np.sin(2 * np.pi * f * r * x) * np.exp(-x * (0.8 + i * .5)) / (i + 1) for i, r in enumerate(ratios))
    return s * .5 * env(len(x), .002, .1)
def harp(f, d): return pluck(f, d + 1.5, decay=.998, bright=.7)

def drum_kick(): x = t(.4); f = 120 * np.exp(-x * 20) + 45; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 8)
def drum_snare(): x = t(.25); return (rng.normal(0, .5, len(x)) + .4 * np.sin(2 * np.pi * 190 * x)) * np.exp(-x * 18)
def drum_hat(): x = t(.08); return rng.normal(0, .25, len(x)) * np.exp(-x * 60)
def doum(): x = t(.5); f = 90 * np.exp(-x * 6) + 70; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7)
def tak(): x = t(.12); return (np.sin(2 * np.pi * 900 * x) * .6 + rng.normal(0, .3, len(x))) * np.exp(-x * 45)

def melody(voice, notes, bpm=110, gap=.0):
    beat = 60 / bpm; buf = np.zeros(int(SR * LEN)); at = 0.25
    while at < LEN:
        for n, b in notes:
            if at >= LEN: break
            if n != 'R': place(buf, voice(note(n), b * beat * .95), at)
            at += b * beat + gap
        at += beat
    return buf

# ---------- melodies (public domain) ----------
TUNES = {
    'ode_to_joy': [(n, 1) for n in 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4'.split()] + [('E4', 1.5), ('D4', .5), ('D4', 2)],
    'twinkle': [(n, 1) for n in 'C4 C4 G4 G4 A4 A4'.split()] + [('G4', 2)] + [(n, 1) for n in 'F4 F4 E4 E4 D4 D4'.split()] + [('C4', 2)],
    'happy_birthday': [('G4', .75), ('G4', .25), ('A4', 1), ('G4', 1), ('C5', 1), ('B4', 2), ('G4', .75), ('G4', .25), ('A4', 1), ('G4', 1), ('D5', 1), ('C5', 2)],
    'fur_elise': [(n, .5) for n in 'E5 D#5 E5 D#5 E5 B4 D5 C5'.split()] + [('A4', 1.5), ('C4', .5), ('E4', .5), ('A4', .5), ('B4', 1.5), ('E4', .5), ('G#4', .5), ('B4', .5), ('C5', 1.5)],
    'jingle_bells': [('E4', 1), ('E4', 1), ('E4', 2), ('E4', 1), ('E4', 1), ('E4', 2), ('E4', 1), ('G4', 1), ('C4', 1.5), ('D4', .5), ('E4', 4)],
    'brahms_lullaby': [('E4', .5), ('E4', .5), ('G4', 2), ('E4', .5), ('E4', .5), ('G4', 2), ('E4', .5), ('G4', .5), ('C5', 1), ('B4', 1.5), ('A4', .5), ('A4', 1), ('G4', 1)],
    'bridal_chorus': [('C4', 1), ('F4', .75), ('F4', .25), ('F4', 2), ('C4', 1), ('G4', .75), ('E4', .25), ('F4', 2)],
    'frere_jacques': [(n, 1) for n in 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4'.split()] + [('G4', 2), ('E4', 1), ('F4', 1), ('G4', 2)],
    'london_bridge': [('G4', 1.5), ('A4', .5), ('G4', 1), ('F4', 1), ('E4', 1), ('F4', 1), ('G4', 2), ('D4', 1), ('E4', 1), ('F4', 2), ('E4', 1), ('F4', 1), ('G4', 2)],
    'mary_lamb': [(n, 1) for n in 'E4 D4 C4 D4 E4 E4'.split()] + [('E4', 2)] + [(n, 1) for n in 'D4 D4'.split()] + [('D4', 2), ('E4', 1), ('G4', 1), ('G4', 2)],
}

def instrument_clip(kind):
    if kind == 'drums':
        buf = np.zeros(int(SR * LEN)); beat = .5
        for i in range(int(LEN / beat)):
            at = i * beat; place(buf, drum_hat(), at); place(buf, drum_hat(), at + .25)
            place(buf, drum_kick() if i % 2 == 0 else drum_snare(), at)
        return buf
    if kind == 'darbuka':  # maqsum rhythm: doum tak - tak doum - tak -
        buf = np.zeros(int(SR * LEN)); step = .2; pat = 'DT-TD-T-'
        for i in range(int(LEN / step)):
            c = pat[i % len(pat)]
            if c == 'D': place(buf, doum(), i * step)
            elif c == 'T': place(buf, tak(), i * step)
        return buf
    voice = {'piano': piano, 'guitar': lambda f, d: pluck(f, d), 'violin': violin, 'flute': flute, 'trumpet': trumpet,
             'xylophone': marimba, 'bells': bell, 'harp': harp}[kind]
    seq = {'bells': [('C5', 2), ('G4', 2), ('E5', 2), ('C5', 2)],
           'harp': [(n, .25) for n in 'C4 E4 G4 C5 E5 G5 E5 C5 G4 E4'.split()],
           'guitar': [(n, .5) for n in 'E3 B3 E4 G#4 B4 G#4 E4 B3'.split()]}.get(kind, [(n, .75) for n in 'C4 D4 E4 G4 E4 D4'.split()] + [('C4', 1.5)])
    return melody(voice, seq, bpm=100)

# ---------- retro game sounds ----------
def sweep(f0, f1, d, wave='square'):
    x = t(d); f = np.geomspace(f0, f1, len(x)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sign(np.sin(ph)) if wave == 'square' else np.sin(ph)
    return s * .3 * env(len(x), .002, .02)
def sq(f, d): x = t(d); return np.sign(np.sin(2 * np.pi * f * x)) * .3 * env(len(x), .002, .01)
def repeat_clip(fn, every=1.4):
    buf = np.zeros(int(SR * LEN)); at = .2
    while at < LEN: place(buf, fn(), at); at += every
    return buf
RETRO = {
    'coin': lambda: np.concatenate([sq(988, .08), sq(1319, .35)]),
    'jump': lambda: sweep(200, 700, .25),
    'laser': lambda: sweep(1800, 200, .25),
    'explosion': lambda: lp(rng.normal(0, .6, int(SR * .9)), 12) * np.exp(-t(.9) * 4),
    'power_up': lambda: np.concatenate([sq(note(n), .07) for n in 'C5 E5 G5 C6 E6 G6 C7'.split()]),
    'game_over': lambda: np.concatenate([sq(note(n), .3) for n in 'G4 F#4 F4'.split()] + [sweep(330, 110, .9)]),
    'one_up': lambda: np.concatenate([sq(note(n), .1) for n in 'E6 G6 E7 C7 D7 G7'.split()]),
    'hit': lambda: sweep(600, 80, .2, 'square') + rng.normal(0, .15, int(SR * .2)) * np.exp(-t(.2) * 20),
}

# ---------- phone & tech ----------
def tone(fs, d, amp=.25): x = t(d); return sum(np.sin(2 * np.pi * f * x) for f in fs) * amp / len(fs)
def cadence(fs, on, off):
    buf = np.zeros(int(SR * LEN)); at = 0
    while at < LEN: place(buf, tone(fs, on) * env(int(SR * on), .01, .01), at); at += on + off
    return buf
DTMF = {'1': (697, 1209), '2': (697, 1336), '3': (697, 1477), '4': (770, 1209), '5': (770, 1336), '6': (770, 1477), '7': (852, 1209), '8': (852, 1336), '9': (852, 1477), '0': (941, 1336)}
def dialing():
    buf = np.zeros(int(SR * LEN)); at = .3
    for d in '0791234567' * 2:
        if at >= LEN: break
        place(buf, tone(DTMF[d], .15) * env(int(SR * .15), .005, .01), at); at += .32
    return buf
def old_ring():
    buf = np.zeros(int(SR * LEN)); at = .1
    while at < LEN:
        x = t(2.0); clap = (np.sin(2 * np.pi * 20 * x) > 0).astype(float)
        place(buf, (np.sin(2 * np.pi * 1100 * x) + .6 * np.sin(2 * np.pi * 1450 * x)) * .25 * clap * env(len(x), .01, .05), at); at += 4
    return buf
def modem():
    buf = np.zeros(int(SR * LEN))
    place(buf, tone([2100], 1.5), .2); place(buf, tone([1650, 980], 1.0), 2.0)
    place(buf, rng.normal(0, .25, int(SR * 1.2)) * np.sin(2 * np.pi * 3 * t(1.2)) ** 2, 3.2)
    place(buf, tone([1200, 2400], 1.5) * (np.sin(2 * np.pi * 30 * t(1.5)) > 0), 4.6)
    place(buf, rng.normal(0, .3, int(SR * 3.5)), 6.3)
    return buf
PHONE = {
    'dial_tone': lambda: tone([350, 440], LEN),
    'busy': lambda: cadence([480, 620], .5, .5),
    'ringback': lambda: cadence([440, 480], 2, 2),
    'dtmf': dialing,
    'old_phone_ring': old_ring,
    'modem': modem,
    'message_beep': lambda: repeat_clip(lambda: np.concatenate([tone([1760], .09), np.zeros(int(SR * .06)), tone([1760], .09)]), 1.5),
    'alarm_clock': lambda: repeat_clip(lambda: np.concatenate(sum([[tone([2600], .08, .4), np.zeros(int(SR * .07))] for _ in range(4)], [])), .9),
}

# ---------- everyday sounds ----------
def lp(x, k=8): return np.convolve(x, np.ones(k) / k, mode='same')
def doorbell(): return repeat_clip(lambda: np.concatenate([bell(note('E5'), .6)[:int(SR * .7)], bell(note('C5'), 1.5)]), 3.5)
def siren():
    x = t(LEN); f = 750 + 350 * np.sin(2 * np.pi * .25 * x); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .2
    return lp(s, 4)
def ticking(): return repeat_clip(lambda: rng.normal(0, .5, int(SR * .012)) * np.exp(-t(.012) * 300) + np.sin(2 * np.pi * 3000 * t(.012)) * .3 * np.exp(-t(.012) * 400), 1.0)
def microwave():
    buf = np.zeros(int(SR * LEN)); place(buf, rng.normal(0, .02, int(SR * 5)) + tone([120, 240], 5, .06), 0)
    for i in range(3): place(buf, tone([1900], .35, .35), 5.4 + i * .6)
    return buf
def horn(): return repeat_clip(lambda: lp(np.sign(np.sin(2 * np.pi * 420 * t(.6))) * .15 + np.sign(np.sin(2 * np.pi * 500 * t(.6))) * .15, 6) * env(int(SR * .6), .01, .03), 1.6)
def rain():
    n = int(SR * LEN); s = lp(rng.normal(0, .25, n), 3)
    for _ in range(400): i = rng.integers(0, n - 200); s[i:i + 200] += rng.normal(0, .5, 200) * np.exp(-np.arange(200) / 30)
    return s * .6
def heartbeat():
    def lub(): x = t(.15); return np.sin(2 * np.pi * 55 * x) * np.exp(-x * 25)
    return repeat_clip(lambda: np.concatenate([lub(), np.zeros(int(SR * .12)), lub() * .7]), .85)
def applause():
    n = int(SR * LEN); s = np.zeros(n)
    for _ in range(2500): i = rng.integers(0, n - 300); s[i:i + 300] += rng.normal(0, .3, 300) * np.exp(-np.arange(300) / 40)
    return s * env(n, 1.0, 1.5) * .5
def kettle():
    x = t(LEN); amp = np.clip(x / 6, 0, 1); f = 1800 + 400 * np.clip((x - 4) / 4, 0, 1)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * amp * .3 + rng.normal(0, .04, len(x)) * (1 - amp * .5))
def typing():
    buf = np.zeros(int(SR * LEN)); at = .2
    while at < LEN:
        click = rng.normal(0, .6, int(SR * .02)) * np.exp(-t(.02) * 250); place(buf, lp(click, 2), at)
        at += rng.uniform(.08, .25) + (.5 if rng.random() < .08 else 0)
    return buf
EVERYDAY = {'doorbell': doorbell, 'siren': siren, 'clock': ticking, 'microwave': microwave, 'car_horn': horn,
            'rain': rain, 'heartbeat': heartbeat, 'applause': applause, 'kettle': kettle, 'typing': typing}

def to_len(x):
    n = int(SR * LEN); x = np.asarray(x, dtype=float)
    return np.pad(x, (0, max(0, n - len(x))))[:n]
def write(name, sig):
    sig = to_len(sig); peak = np.max(np.abs(sig)) or 1
    rms = np.sqrt(np.mean(sig ** 2)) or 1
    sig = sig * min(.9 / peak, 0.18 / rms)  # loudness-normalised, never clipped
    sig *= env(len(sig), .005, .05)
    tmp = tempfile.NamedTemporaryFile(suffix='.wav', delete=False).name
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sig, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '64k', os.path.join(OUT, name + '.mp3')], check=True)
    os.unlink(tmp)
    return sig

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    made = []
    for k in ['piano', 'guitar', 'violin', 'flute', 'trumpet', 'drums', 'xylophone', 'bells', 'harp', 'darbuka']:
        write('inst_' + k, instrument_clip(k)); made.append('inst_' + k)
    for k, notes in TUNES.items():
        sig = write('tune_' + k, melody(piano, notes, bpm=120)); made.append('tune_' + k)
        write('rev_tune_' + k, sig[::-1]); made.append('rev_tune_' + k)
    for k, fn in RETRO.items(): write('retro_' + k, repeat_clip(fn, 1.4)); made.append('retro_' + k)
    for k, fn in PHONE.items(): write('phone_' + k, fn()); made.append('phone_' + k)
    for k, fn in EVERYDAY.items(): write('life_' + k, fn()); made.append('life_' + k)
    print(len(made), 'clips')
