"""Second batch of Ardi's original sounds: vehicles, technology, mystery, nature/animals and Arabic heritage
(maqamat and darbuka rhythms). Everything is synthesized here, so we own it outright.
Usage: python3 tools/gen_audio2.py   (needs numpy + ffmpeg) -> public/audio/*.mp3
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from gen_audio import SR, LEN, rng, t, env, note, place, pluck, doum, tak, bell, sweep, sq, repeat_clip, lp, tone, write

def saw(f, x): return 2 * ((f * x) % 1) - 1
def fm_saw(freq):  # freq: array of instantaneous Hz
    ph = np.cumsum(freq) / SR; return 2 * (ph % 1) - 1
def band(x, lo_k, hi_k):  # crude band-pass: difference of moving averages
    return lp(x, lo_k) - lp(x, hi_k)
def seg(n_sec, curve):
    """Piecewise-linear curve over n_sec: curve = [(time, value), ...]."""
    xs = t(n_sec); ts, vs = zip(*curve); return np.interp(xs, ts, vs)

# ---------- vehicles ----------
def car_engine():
    f = seg(LEN, [(0, 28), (1.5, 28), (3, 70), (4.5, 45), (6, 85), (7.5, 35), (10, 30)])
    s = lp(fm_saw(f), 6) * .6 + lp(rng.normal(0, .2, len(f)), 20) * (f / 85)
    return s
def motorcycle():
    f = seg(LEN, [(0, 45), (1, 45), (2, 140), (3, 90), (4.5, 170), (6, 70), (7, 160), (10, 60)])
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .25 + lp(rng.normal(0, .15, len(f)), 4)
def train():
    buf = np.zeros(int(SR * LEN)); at = .1; gap = .5
    while at < LEN:
        chug = lp(rng.normal(0, .5, int(SR * .12)), 10) * np.exp(-t(.12) * 25); place(buf, chug, at)
        at += gap; gap = max(.18, gap * .93)
    x = t(2.2); horn = (saw(311, x) + saw(370, x) + saw(466, x)) * .12 * env(len(x), .05, .3)
    place(buf, lp(horn, 5), 6.5); return buf
def airplane():
    x = t(LEN); n = rng.normal(0, .5, len(x))
    loud = np.exp(-((x - 5) / 2.2) ** 2)
    whine = np.sin(2 * np.pi * np.cumsum(seg(LEN, [(0, 2400), (5, 2200), (10, 1700)])) / SR) * .05
    return (lp(n, 3) * .6 + lp(n, 25) * .8) * loud + whine * loud
def helicopter():
    buf = np.zeros(int(SR * LEN)); at = 0
    while at < LEN:
        thump = lp(rng.normal(0, .7, int(SR * .07)), 18) * np.exp(-t(.07) * 40); place(buf, thump, at); at += 1 / 6.2
    x = t(LEN); return buf + np.sin(2 * np.pi * 820 * x) * .03
def bicycle_bell():
    def ring():
        x = t(.6); s = (np.sin(2 * np.pi * 2350 * x) + .6 * np.sin(2 * np.pi * 3720 * x)) * np.exp(-x * 7)
        return s * (1 + .3 * np.sin(2 * np.pi * 28 * x))
    return repeat_clip(lambda: np.concatenate([ring()[:int(SR * .14)], ring()]), 2.2)
def ship_horn():
    buf = np.zeros(int(SR * LEN))
    for at, d in [(.3, 3.2), (4.6, 4.2)]:
        x = t(d); s = lp(saw(98, x) + .5 * saw(98.6, x), 8) * env(len(x), .25, .6) * .4; place(buf, s, at)
    return buf
def reversing_truck(): return repeat_clip(lambda: tone([1040], .5, .35) * env(int(SR * .5), .005, .01), 1.0)
VEHICLES = {'car_engine': car_engine, 'motorcycle': motorcycle, 'train': train, 'airplane': airplane, 'helicopter': helicopter,
            'bicycle_bell': bicycle_bell, 'ship_horn': ship_horn, 'reversing_truck': reversing_truck}

# ---------- technology ----------
def click(d=.015, k=2, amp=.6): return lp(rng.normal(0, amp, int(SR * d)), k) * np.exp(-t(d) * (4 / d))
def camera_shutter(): return repeat_clip(lambda: np.concatenate([click(.02), np.zeros(int(SR * .07)), click(.03, 3)]), 1.6)
def printer():
    buf = np.zeros(int(SR * LEN)); at = .2; d = 1
    while at < LEN - 1:
        for i in range(int(1.1 * 220)):
            place(buf, click(.003, 1, .4), at + i / 220)
        place(buf, lp(rng.normal(0, .25, int(SR * .35)), 30), at + 1.15)  # paper feed
        at += 1.6; d = -d
    return buf
def notification(): return repeat_clip(lambda: np.concatenate([bell(note('A5'), .2)[:int(SR * .16)], bell(note('E6'), .6)]) * .7, 2.5)
def low_battery():
    def three(): return np.concatenate([np.concatenate([tone([f], .14, .3), np.zeros(int(SR * .06))]) for f in (1320, 990, 660)])
    return repeat_clip(three, 2.6)
def mouse_click(): return repeat_clip(lambda: np.concatenate([click(.008, 1), np.zeros(int(SR * .09)), click(.008, 1)]), 1.3)
def scanner():
    buf = np.zeros(int(SR * LEN))
    for at, d, f0, f1 in [(.3, 3.8, 300, 340), (5, 3.8, 340, 300)]:
        x = t(d); s = np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(x))) / SR)) * .12
        place(buf, lp(s, 8) * env(len(x), .1, .2) + lp(rng.normal(0, .05, len(x)), 6), at)
    return buf
def cash_register():
    def ka():
        drawer = lp(rng.normal(0, .5, int(SR * .25)), 6) * np.exp(-t(.25) * 15)
        return np.concatenate([drawer, bell(note('C7'), .8) * .8 + bell(note('G6'), .8) * .5])
    return repeat_clip(ka, 2.7)
def barcode_beep(): return repeat_clip(lambda: tone([2900], .11, .3), .9)
TECH = {'camera_shutter': camera_shutter, 'printer': printer, 'notification': notification, 'low_battery': low_battery,
        'mouse_click': mouse_click, 'scanner': scanner, 'cash_register': cash_register, 'barcode_beep': barcode_beep}

# ---------- mystery (odd everyday sounds) ----------
def balloon_pop():
    def pop(): return np.concatenate([np.zeros(int(SR * .2)), rng.normal(0, .9, int(SR * .09)) * np.exp(-t(.09) * 60)])
    return repeat_clip(pop, 2.4)
def ping_pong():
    buf = np.zeros(int(SR * LEN)); at = .3; side = 0
    while at < LEN:
        f = 3100 if side else 2600; x = t(.03)
        place(buf, (np.sin(2 * np.pi * f * x) * .5 + rng.normal(0, .2, len(x))) * np.exp(-x * 160), at)
        at += .42 + rng.uniform(-.04, .04); side ^= 1
    return buf
def footsteps():
    buf = np.zeros(int(SR * LEN)); at = .2; i = 0
    while at < LEN:
        step = lp(rng.normal(0, .6, int(SR * .09)), 14) * np.exp(-t(.09) * 45)
        place(buf, step * (1 if i % 2 else .8), at); at += .55; i += 1
    return buf
def popcorn():
    buf = np.zeros(int(SR * LEN)); x = np.arange(400)
    rate = lambda s: 1 + 14 * np.exp(-((s - 5.5) / 2.2) ** 2)
    at = .5
    while at < LEN:
        place(buf, lp(rng.normal(0, .7, int(SR * .012)), 2) * np.exp(-t(.012) * 300), at)
        at += rng.exponential(1 / rate(at))
    return buf + lp(rng.normal(0, .02, len(buf)), 3)
def zipper():
    def zip_():
        out = []; f = 60
        for i in range(70): out.append(click(.004, 1, .35)); out.append(np.zeros(int(SR / f))); f = min(220, f * 1.03)
        return np.concatenate(out)
    return repeat_clip(zip_, 2.8)
def coin_spin():
    buf = np.zeros(int(SR * LEN)); at = 1; gap = .25
    place(buf, bell(note('E7'), .5) * .5, .3)
    while at < 8.5:
        x = t(.03); place(buf, np.sin(2 * np.pi * 4200 * x) * np.exp(-x * 90) * .35, at); at += gap; gap = max(.012, gap * .9)
    return buf
def paper_tear():
    def tear():
        n = rng.normal(0, .5, int(SR * .9)); crackle = (rng.random(len(n)) < .02) * rng.normal(0, 1, len(n))
        return (band(n, 2, 6) + crackle * .5) * env(len(n), .05, .2)
    return repeat_clip(tear, 2.2)
def bouncing_ball():
    buf = np.zeros(int(SR * LEN))
    for start in (.3, 5.2):
        at = start; gap = .7; amp = .8
        while gap > .04 and at < LEN:
            x = t(.05); s = (np.sin(2 * np.pi * 180 * x) + lp(rng.normal(0, .4, len(x)), 6)) * np.exp(-x * 60) * amp
            place(buf, s, at); at += gap; gap *= .78; amp *= .88
    return buf
MYSTERY = {'balloon_pop': balloon_pop, 'ping_pong': ping_pong, 'footsteps': footsteps, 'popcorn': popcorn, 'zipper': zipper,
           'coin_spin': coin_spin, 'paper_tear': paper_tear, 'bouncing_ball': bouncing_ball}

# ---------- nature & small animals (the ones a synth can do convincingly) ----------
def bird():
    buf = np.zeros(int(SR * LEN)); at = .3
    while at < LEN:
        for _ in range(rng.integers(2, 5)):
            d = rng.uniform(.06, .12); x = t(d); f0 = rng.uniform(2800, 3600)
            f = f0 + 900 * np.sin(np.pi * x / d) * rng.choice([-1, 1])
            place(buf, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), .01, .02) * .5, at); at += d + .04
        at += rng.uniform(.5, 1.3)
    return buf
def owl():
    def hoot(d):
        x = t(d); f = 380 - 40 * x / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), .06, .12) * .6
    return repeat_clip(lambda: np.concatenate([hoot(.35), np.zeros(int(SR * .25)), hoot(.18), np.zeros(int(SR * .1)), hoot(.6)]), 3.4)
def bee():
    x = t(LEN); f = 210 + 15 * np.sin(2 * np.pi * .7 * x) + 6 * np.sin(2 * np.pi * 9 * x)
    a = .6 + .4 * np.sin(2 * np.pi * .23 * x + 1)
    return lp(fm_saw(f), 3) * a * .5
def cricket():
    buf = np.zeros(int(SR * LEN)); at = .2
    while at < LEN:
        for i in range(3):
            x = t(.025); place(buf, np.sin(2 * np.pi * 4600 * x) * env(len(x), .003, .005) * .4, at + i * .04)
        at += .42
    return buf
def frog():
    def croak():
        out = [];
        for i in range(9): x = t(.018); out += [lp(saw(110, x), 2) * .6, np.zeros(int(SR * .012))]
        return np.concatenate(out)
    return repeat_clip(croak, 1.1)
def mosquito():
    x = t(LEN); f = 620 + 40 * np.sin(2 * np.pi * .5 * x) + 10 * np.sin(2 * np.pi * 13 * x)
    a = .3 + .7 * np.abs(np.sin(2 * np.pi * .18 * x))
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * a * .15
def woodpecker():
    buf = np.zeros(int(SR * LEN)); at = .4
    while at < LEN:
        for i in range(16):
            x = t(.02); place(buf, (np.sin(2 * np.pi * 1100 * x) * .5 + rng.normal(0, .3, len(x))) * np.exp(-x * 220), at + i * .045)
        at += 2.2
    return buf
def duck():
    def quack():
        x = t(.22); f = 330 - 80 * x / .22
        s = fm_saw(f); return band(s, 2, 12) * env(len(x), .01, .05) * 1.4
    return repeat_clip(lambda: np.concatenate([quack(), np.zeros(int(SR * .12)), quack(), np.zeros(int(SR * .1)), quack()]), 2.4)
NATURE = {'bird': bird, 'owl': owl, 'bee': bee, 'cricket': cricket, 'frog': frog, 'mosquito': mosquito, 'woodpecker': woodpecker, 'duck': duck}

# ---------- Arabic heritage: maqamat (quarter tones included) and darbuka rhythms ----------
def oud(f, d): return pluck(f, d, decay=.995, bright=.8) * .8 + pluck(f * 2, d, decay=.99, bright=.3) * .2
MAQAM = {  # semitones from the tonic; .5 = quarter tone
    'rast': [0, 2, 3.5, 5, 7, 9, 10.5, 12], 'bayati': [0, 1.5, 3, 5, 7, 8, 10, 12], 'hijaz': [0, 1, 4, 5, 7, 8, 10, 12],
    'nahawand': [0, 2, 3, 5, 7, 8, 11, 12], 'kurd': [0, 1, 3, 5, 7, 8, 10, 12], 'saba': [0, 1.5, 3, 4, 7, 8, 10, 12],
    'ajam': [0, 2, 4, 5, 7, 9, 11, 12],
}
def maqam_clip(steps):
    base = note('D3'); buf = np.zeros(int(SR * LEN)); at = .2; beat = .36
    seq = steps + steps[-2::-1] + [steps[0], steps[1], steps[2], steps[1], steps[0]]
    for st in seq:
        if at >= LEN - .4: break
        place(buf, oud(base * 2 ** (st / 12), beat), at); at += beat
    # soft drone on the tonic
    x = t(LEN); return buf + np.sin(2 * np.pi * base / 2 * x) * .05
RHYTHMS = {'maqsum': 'DT-TD-T-', 'baladi': 'DD-TD-T-', 'saidi': 'DT-DD-T-', 'malfuf': 'D--T--T-'}
def rhythm_clip(pat, step=.19):
    buf = np.zeros(int(SR * LEN))
    for i in range(int(LEN / step)):
        c = pat[i % len(pat)]
        if c == 'D': place(buf, doum(), .1 + i * step)
        elif c == 'T': place(buf, tak(), .1 + i * step)
    return buf

if __name__ == '__main__':
    made = 0
    for prefix, table in [('veh_', VEHICLES), ('tech_', TECH), ('mys_', MYSTERY), ('nat_', NATURE)]:
        for k, fn in table.items(): write(prefix + k, fn()); made += 1
    for k, steps in MAQAM.items(): write('maqam_' + k, maqam_clip(steps)); made += 1
    for k, pat in RHYTHMS.items(): write('rhythm_' + k, rhythm_clip(pat)); made += 1
    print(made, 'clips')
