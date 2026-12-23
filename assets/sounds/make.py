# Makes the sounds from scratch: python3 make.py (needs numpy and ffmpeg)
# The tune is original: a jig in D dorian for lute, whistle and hand drum.
import subprocess, numpy as np

SR = 44100
rng = np.random.default_rng(7)
NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
hz = lambda n: 440 * 2 ** ((NOTE[n[0]] + 12 * int(n[1]) - 57) / 12)
T = lambda s: np.arange(int(s * SR)) / SR


def pluck(f, dur, bright=0.5):
    """a plucked string: a burst of noise going round a loop that softens it"""
    n = int(SR / f) + 1
    buf = rng.uniform(-1, 1, n)
    for _ in range(int(1 + (1 - bright) * 5)):
        buf = (buf + np.roll(buf, 1)) / 2
    buf -= np.roll(buf, max(1, n // 5)) * 0.7  # plucked near the bridge
    out = []
    for _ in range(int(dur * f) + 3):
        out.append(buf)
        buf = (buf * 0.5 + np.roll(buf, 1) * 0.5) * 0.996
    # the loop is a whole number of samples: stretch it to the exact pitch
    x = np.concatenate(out)
    x = np.interp(np.arange(int(dur * SR)) * (n + 0.5) * f / SR, np.arange(len(x)), x)
    x[-400:] *= np.linspace(1, 0, 400)
    return x / (np.abs(x).max() + 1e-9)


def lute(f, dur, bright=0.5):
    return (pluck(f * 0.9985, dur, bright) + pluck(f * 1.0015, dur, bright)) / 2


def whistle(f, dur):
    t = T(dur + 0.06)
    vib = 1 + 0.005 * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - 0.12) / 0.2, 0, 1)
    scoop = 1 - 0.02 * np.exp(-t / 0.018)
    ph = 2 * np.pi * np.cumsum(f * vib * scoop) / SR
    x = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.09 * np.sin(3 * ph)
    breath = np.convolve(rng.normal(0, 1, len(t)), [0.25, 0, -0.5, 0, 0.25], "same")
    env = np.clip(t / 0.035, 0, 1) * np.clip((dur + 0.06 - t) / 0.06, 0, 1)
    return (x + breath * 0.035) * env


def drum(hard=1.0):
    t = T(0.35)
    ph = 2 * np.pi * np.cumsum(78 + 60 * np.exp(-t / 0.025)) / SR
    slap = np.convolve(rng.normal(0, 1, len(t)), np.ones(12) / 12, "same") * np.exp(-t / 0.012)
    return (np.sin(ph) * np.exp(-t / 0.11) + slap * 0.7) * hard


def jingle():
    t = T(0.12)
    return sum(np.sin(2 * np.pi * f * t) for f in (6200, 7450, 8900)) * np.exp(-t / 0.025) / 3


def put(mix, at, x, gain, pan=0.0):
    """pan: -1 left, 1 right. Anything past the end wraps round, so the tune loops"""
    i = (int(at * SR) + np.arange(len(x))) % mix.shape[1]
    np.add.at(mix[0], i, x * gain * np.cos((pan + 1) * np.pi / 4))
    np.add.at(mix[1], i, x * gain * np.sin((pan + 1) * np.pi / 4))


def room(mix, secs, wet, loop=False):
    t = T(secs)
    n = mix.shape[1] + (0 if loop else len(t))
    out = np.zeros((2, n))
    for c in (0, 1):
        ir = rng.normal(0, 1, len(t)) * np.exp(-t / (secs / 5))
        ir = np.convolve(ir, np.ones(5) / 5, "same")
        ir /= np.sqrt((ir**2).sum())
        w = np.fft.irfft(np.fft.rfft(mix[c], n) * np.fft.rfft(ir, n), n)
        out[c, : mix.shape[1]] += mix[c]
        out[c] += w * wet
    return out


def save(name, mix, peak, rate):
    mix = np.tanh(mix / np.abs(mix).max() * 1.15)
    pcm = (mix / np.abs(mix).max() * peak * 32767).astype("<i2").T.tobytes()
    cmd = f"ffmpeg -y -loglevel error -f s16le -ar {SR} -ac 2 -i - -codec:a libmp3lame -b:a {rate}k {name}.mp3"
    subprocess.run(cmd.split(), input=pcm, check=True)


# ---- the tune: six beats a bar, "-" holds the note before it ----
A = """A4 D5 E5 F5 E5 D5 | E5 C5 G4 C5 D5 E5 | F5 E5 D5 A4 D5 F5 | E5 - D5 C5 A4 -
A4 D5 E5 F5 E5 F5 | G5 E5 C5 E5 F5 G5 | A5 F5 D5 E5 C5 E5 | D5 - - D5 - -"""
B = """A5 - F5 A5 G5 F5 | G5 - E5 G5 F5 E5 | F5 E5 F5 A5 G5 F5 | E5 D5 C5 A4 - -
F5 - G5 A5 G5 F5 | G5 A5 G5 E5 D5 C5 | D5 E5 F5 E5 D5 C5 | D5 - - D5 - -"""
CH = {"Dm": "D3 A3 D4 F4", "C": "C3 G3 C4 E4", "Am": "A2 E3 A3 C4", "F": "F2 C3 F3 A3"}
CA = "Dm Dm|C C|Dm Dm|Am Am|Dm Dm|C C|Dm Am|Dm Dm"
CB = "Dm Dm|C C|F Dm|Am Am|F Dm|C C|Dm Am|Dm Dm"
BEAT = 0.2


def tavern():
    form = [(A, CA, 0), (A, CA, 1), (B, CB, 1), (B, CB, 2)]
    mix = np.zeros((2, int(round(len(form) * 48 * BEAT * SR))))
    for part, (tune, chords, full) in enumerate(form):
        start = part * 48 * BEAT
        notes = tune.replace("|", " ").split()
        assert len(notes) == 48
        for i, n in enumerate(notes):
            if n == "-":
                continue
            hold = 1
            while i + hold < 48 and notes[i + hold] == "-":
                hold += 1
            at = start + i * BEAT + rng.uniform(0, 0.008)
            soft = 1.0 if i % 3 == 0 else 0.75
            put(mix, at, lute(hz(n), 0.35 + hold * 0.3, 0.75), 0.42 * soft, -0.25)
            if full:  # the whistle joins in, and doubles an octave up at the end
                put(mix, at, whistle(hz(n) * (2 if full == 2 else 1), hold * BEAT * 0.9), 0.1 if full == 2 else 0.15, 0.35)
        for h, c in enumerate(chords.replace("|", " ").split()):
            at, tones = start + h * 3 * BEAT, CH[c].split()
            put(mix, at, lute(hz(tones[0]), 0.9, 0.35), 0.5, 0.05)
            for k, n in enumerate(tones[1:]):  # a quick strum on the last beat
                put(mix, at + 2 * BEAT + k * 0.012, lute(hz(n), 0.45, 0.5), 0.17, 0.2)
            if full:
                put(mix, at, drum(1 if h % 2 == 0 else 0.6), 0.42)
                put(mix, at + 2 * BEAT, drum(0.35), 0.3)
                put(mix, at + BEAT * (h % 2 and 2 or 0), jingle(), 0.05, 0.5)
    mix = room(mix, 0.9, 0.22, loop=True)
    # launch.js loops 0.1 s to 38.5 s, so the padding mp3 adds is never heard
    save("tavern", np.hstack([mix, mix[:, : SR // 5]]), 0.8, 96)


def portal():
    """air spinning faster and faster into the portal, then a burst as the soul goes through (0.85 s)"""
    t = T(2.4)
    n, mix = len(t), np.zeros((2, len(t)))
    spin = 2 * np.pi * np.cumsum(2.2 + 9 * np.clip(t / 0.85, 0, 1) ** 2 * np.exp(-np.clip(t - 0.95, 0, 9) * 1.6)) / SR
    swell = np.where(t < 0.85, (t / 0.85) ** 1.6, np.exp(-(t - 0.85) / 0.45)) * np.clip((2.4 - t) / 0.4, 0, 1)
    # noise through a filter whose pitch goes round with the spin
    air = sweep(rng.normal(0, 1, n), 450 + 1500 * swell + 420 * np.sin(spin), 0.22)
    hum = sum(np.sin(2 * np.pi * np.cumsum(p * (1 + 0.5 * swell) * (1 + 0.012 * np.sin(spin + k))) / SR + k) for k, p in enumerate((98, 147, 196.8, 294)))
    x = (air * 0.35 + hum * 0.16) * swell
    pan = 0.75 * np.sin(spin / 2)
    mix[0], mix[1] = x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)
    b = T(0.7)
    put(mix, 0.85, np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-b / 0.05)) / SR) * np.exp(-b / 0.2), 0.6)
    for k in range(16):
        d = T(0.4)
        put(mix, 0.88 + rng.uniform(0, 0.55), np.sin(2 * np.pi * rng.choice([1175, 1397, 1760, 2349, 2794]) * d) * np.exp(-d / 0.09), 0.05, rng.uniform(-1, 1))
    save("portal", room(mix[:, : int(2.0 * SR)], 1.2, 0.35), 0.8, 96)


def sweep(x, f, q):
    """noise through a filter whose pitch moves"""
    lo, b, out = 0.0, 0.0, np.empty(len(x))
    k = 2 * np.sin(np.pi * np.broadcast_to(f, len(x)) / SR)
    for i in range(len(x)):
        lo += k[i] * b
        b += k[i] * (x[i] - lo - q * b)
        out[i] = b
    return out


def mimic():
    """a natural 1, timed to assets/dice/mimic.js: rattle, split, growl, leap, bite at 2.5 s"""
    mix = np.zeros((2, int(3.6 * SR)))
    for k in range(17):
        t = T(0.05)
        put(mix, 0.06 + k * 0.05 + rng.uniform(0, 0.015), (np.sin(2 * np.pi * rng.uniform(1500, 2600) * t) + rng.normal(0, 1, len(t))) / 2 * np.exp(-t / 0.006), 0.16 + 0.012 * k, rng.uniform(-0.5, 0.5))
    for k in range(12):
        t = T(0.03)
        put(mix, 0.58 + k * 0.032, rng.normal(0, 1, len(t)) * np.exp(-t / 0.004), 0.35 * rng.uniform(0.4, 1), rng.uniform(-0.4, 0.4))
    t = T(1.25)
    arc = np.sin(np.pi * t / 1.25)
    ph = np.cumsum(62 + 46 * np.sin(np.pi * np.clip(t / 1.1, 0, 1)) + 9 * np.sin(2 * np.pi * 23 * t)) / SR
    src = 2 * (ph % 1) - 1 + 0.6 * (2 * ((ph * 0.503) % 1) - 1) + rng.normal(0, 0.5, len(t))
    src *= 0.62 + 0.3 * np.sign(np.sin(2 * np.pi * 27 * t + 2 * np.sin(9 * t)))
    v = sweep(src, 380 + 420 * arc, 0.35) + 0.7 * sweep(src, 1150 + 500 * arc, 0.3) + 0.5 * sweep(src, 140, 0.6)
    put(mix, 0.9, np.tanh(v * 1.1) * np.clip(t / 0.12, 0, 1) * np.clip((1.25 - t) / 0.35, 0, 1), 0.62)
    t = T(0.46)
    put(mix, 2.04, sweep(rng.normal(0, 1, len(t)), 300 + 2400 * (t / 0.46) ** 2, 0.5) * (t / 0.46) ** 2, 0.6)
    t = T(0.5)
    put(mix, 2.485, np.sin(2 * np.pi * np.cumsum(42 + 120 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.13), 1.3)
    for k in range(9):
        t = T(0.06)
        put(mix, 2.485 + rng.uniform(0, 0.035), (np.sin(2 * np.pi * rng.uniform(900, 3200) * t) + rng.normal(0, 0.8, len(t))) * np.exp(-t / 0.009), 0.42, rng.uniform(-0.8, 0.8))
    save("mimic", room(mix, 0.8, 0.2), 0.8, 96)


def fairy():
    """a handful of tiny bells climbing, with glitter on top"""
    mix = np.zeros((2, int(1.1 * SR)))
    for k, n in enumerate("D6 F6 A6 C7 D7 F7 A7 C8 D8".split()):
        t = T(0.7 - k * 0.03)
        f = hz(n) * rng.uniform(0.998, 1.002)
        bell = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.16) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.05)
        put(mix[:, :], k * 0.042, bell * np.clip(t / 0.003, 0, 1), 0.3 * 0.93**k, (-1) ** k * 0.6)
    for _ in range(22):
        t = T(0.12)
        put(mix, rng.uniform(0.1, 0.85), np.sin(2 * np.pi * rng.uniform(4500, 8500) * t) * np.exp(-t / 0.03), 0.04, rng.uniform(-1, 1))
    save("fairy", room(mix, 1.0, 0.45), 0.5, 80)


tavern()
portal()
fairy()
mimic()
