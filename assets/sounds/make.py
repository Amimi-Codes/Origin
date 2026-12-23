# Makes the sounds from scratch: python3 make.py (needs numpy and ffmpeg)
# Every tune is original. launch.js loops each from 0.1 s for the length printed here.
import subprocess, numpy as np

SR = 44100
rng = np.random.default_rng(7)
NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
hz = lambda n: 440 * 2 ** ((NOTE[n[0]] + n.count("#") - n.count("b") + 12 * int(n[-1]) - 57) / 12)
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


def tone(f, dur, amps, attack=0.05, release=0.2, vib=0.004, voices=1):
    """a held note built from its overtones; more voices make a section"""
    t = T(dur + release)
    x = np.zeros(len(t))
    for v in range(voices):
        wob = 1 + vib * np.sin(2 * np.pi * (5 + 0.4 * v) * t + v * 2) * np.clip(t / 0.4, 0, 1)
        ph = 2 * np.pi * np.cumsum(f * (1 + (v - (voices - 1) / 2) * 0.0035) * wob) / SR + rng.uniform(0, 6)
        x += sum(a * np.sin((k + 1) * ph) for k, a in enumerate(amps) if a and f * (k + 1) < 9000)
    return x / voices * np.clip(t / attack, 0, 1) * np.clip((dur + release - t) / release, 0, 1)


STRINGS = [1, 0.5, 0.33, 0.22, 0.15, 0.1, 0.07]
HORN = [0.8, 1, 0.6, 0.35, 0.16, 0.08]
CHOIR = [1, 0.45, 0.3, 0.06, 0.03]
RECORDER = [1, 0.12, 0.2, 0.03, 0.04]


def bell(f, dur, ring=0.6):
    t = T(dur)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / ring) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / ring * 3) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / ring * 8)) * np.clip(t / 0.002, 0, 1)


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


def play(mix, tune, beat, voice, gain, pan=0.0, at=0.0):
    """tune: "D4 1.5, E4 .5, ..." with lengths in beats; "-" rests"""
    for part in tune.replace("|", ",").split(","):
        n, long = part.split()
        if n != "-":
            put(mix, at + rng.uniform(0, 0.01), voice(hz(n), float(long) * beat), gain, pan)
        at += float(long) * beat
    return at


def finish(name, mix, secs, wet, level):
    mix = room(mix, secs, wet, loop=True)
    print(name, round(mix.shape[1] / SR, 3))
    save(name, np.hstack([mix, mix[:, : SR // 5]]), level, 96)


def adventure():
    """setting out: horns over galloping strings, D major with a wide open C chord"""
    beat = 60 / 104
    a = """D4 1.5, E4 .5, F#4 1, A4 1 | A4 2.5, G4 .5, F#4 1 | G4 1.5, F#4 .5, E4 1, G4 1 | D4 3, D4 .5, E4 .5
    | F#4 1.5, G4 .5, A4 1, B4 1 | D5 2, B4 1, G4 1 | """
    b = """D5 1.5, C#5 .5, B4 2 | B4 1, A4 1, G4 1, B4 1 | A4 1.5, G4 .5, F#4 2 | E4 3, F#4 .5, G4 .5
    | D5 1.5, E5 .5, F#5 2 | E5 1, D5 1, B4 2 | G4 1, A4 1, B4 1, E5 1 | C#5 2, A4 2"""
    tune = a + "A4 1.5, B4 .5, C#5 1, E5 1 | A4 4 | " + b + " | " + a + "A4 1, C#5 1, E5 1, C#5 1 | D5 4"
    chords = "D D C G Bm G A A  Bm G D A Bm G Em A  D D C G Bm G A D".split()
    ch = {"D": "D2 A2 D3 F#3 A3", "C": "C2 G2 C3 E3 G3", "G": "G2 D3 G3 B3 D4", "Bm": "B1 F#2 B2 D3 F#3", "A": "A1 E2 A2 C#3 E3", "Em": "E2 B2 E3 G3 B3"}
    mix = np.zeros((2, int(round(len(chords) * 4 * beat * SR))))
    play(mix, tune, beat, lambda f, d: tone(f, d * 0.92, HORN, 0.06, 0.18, 0.003, 2), 0.2, -0.15)
    for i, c in enumerate(chords):
        at, n = i * 4 * beat, [hz(x) for x in ch[c].split()]
        big = 8 <= i < 16
        for k, f in enumerate(n[1:]):
            put(mix, at, tone(f * (2 if big else 1), 4 * beat, STRINGS, 0.35, 0.5, 0.004, 3), 0.055, (k - 1.5) * 0.4)
        put(mix, at, tone(n[0] * 2, 4 * beat, STRINGS, 0.08, 0.3, 0.003, 2), 0.13)
        for k, j in enumerate((0, 2, 2, 1, 2, 2, 0, 2, 2, 1, 2, 2, 0, 2, 1, 2)):  # the gallop
            put(mix, at + k * beat / 4, tone(n[j + 1] * 2, beat * 0.13, STRINGS, 0.01, 0.07, 0, 2), 0.1 if k % 4 == 0 else 0.055, 0.45)
        put(mix, at, drum(1), 0.45)
        put(mix, at + 2 * beat, drum(0.7), 0.35)
        put(mix, at + 3.5 * beat, drum(0.5), 0.3)
        if i % 8 == 7:
            for k in range(8):
                put(mix, at + (2 + k / 4) * beat, drum(0.3 + k * 0.08), 0.3)
    finish("adventure", mix, 1.6, 0.4, 0.7)


def square():
    """market day: recorder, hammered dulcimer and lute, G major"""
    beat = 60 / 120
    a = """G4 1, B4 .5, C5 .5, D5 1, B4 1 | C5 1, E5 1, D5 .5, C5 .5, B4 .5, A4 .5 | B4 1, D5 1, G4 1, B4 1 | A4 1, B4 .5, A4 .5, F#4 1, D4 1
    | G4 1, B4 .5, C5 .5, D5 1, G5 1 | E5 1, C5 1, E5 .5, D5 .5, C5 1 | B4 .5, C5 .5, D5 1, A4 .5, B4 .5, F#4 1 | G4 3, - 1"""
    b = """E5 1, G5 1, F#5 .5, E5 .5, D5 1 | D5 1, B4 1, F#5 1, D5 1 | E5 .5, D5 .5, C5 1, E5 1, G5 1 | D5 2, B4 2
    | C5 1, A4 .5, B4 .5, C5 1, E5 1 | D5 .5, C5 .5, B4 .5, A4 .5, D5 1, F#5 1 | E5 1, G5 1, F#5 1, A5 1 | G5 3, - 1"""
    ca, cb = "G G C C G G D D G G C C G D G G", "Em Em Bm Bm C C G G Am Am D D C D G G"
    ch = {"G": "G2 G3 B3 D4", "C": "C3 G3 C4 E4", "D": "D3 F#3 A3 D4", "Em": "E2 G3 B3 E4", "Bm": "B2 F#3 B3 D4", "Am": "A2 E3 A3 C4"}
    form = [(a, ca, 0), (a, ca, 1), (b, cb, 0), (b, cb, 1)]
    mix = np.zeros((2, int(round(len(form) * 32 * beat * SR))))
    for p, (tune, chords, full) in enumerate(form):
        at = p * 32 * beat
        play(mix, tune, beat, lambda f, d: tone(f, d * 0.85, RECORDER, 0.03, 0.07, 0.004), 0.2, -0.3, at)
        if full:  # the dulcimer joins, each note struck twice
            play(mix, tune, beat, lambda f, d: pluck(f * 2, 0.5, 0.9), 0.13, 0.4, at)
            play(mix, tune, beat, lambda f, d: pluck(f, 0.7, 0.9), 0.2, 0.4, at)
        for h, c in enumerate(chords.split()):
            t0, n = at + h * 2 * beat, ch[c].split()
            put(mix, t0, lute(hz(n[0]), 0.9, 0.3), 0.42)
            for k, x in enumerate(n[1:]):
                put(mix, t0 + beat + k * 0.01, lute(hz(x), 0.4, 0.55), 0.16, 0.15)
            put(mix, t0, drum(0.6), 0.3)
            put(mix, t0 + beat, jingle(), 0.09, 0.5)
            put(mix, t0 + 1.5 * beat, jingle(), 0.04, 0.5)
    finish("square", mix, 0.9, 0.25, 0.54)


def mystery():
    """candlelight and old books: harp, music box and a far-off choir, A minor"""
    beat = 60 / 66
    tune = """E5 2, C5 1, B4 1 | A4 3, C5 1 | D5 2, F5 1, E5 1 | G#4 4 | E5 2, A5 1, G5 1 | F5 3, D5 1 | E5 2, D5 1, B4 1 | G#4 2, B4 2
    | C5 2, A4 1, C5 1 | B4 3, G4 1 | A4 2, D5 1, F5 1 | E5 4 | D5 2, F5 1, Bb5 1 | A5 3, F5 1 | E5 2, F5 1, D5 1 | B4 2, G#4 2"""
    chords = "Am F Dm E Am Bb E E F Em Dm Am Bb F E E".split()
    ch = {"Am": "A2 E3 A3 C4 E4", "F": "F2 C3 F3 A3 C4", "Dm": "D2 A2 D3 F3 A3", "E": "E2 B2 E3 G#3 B3", "Bb": "Bb2 F3 Bb3 D4 F4", "Em": "E2 B2 E3 G3 B3"}
    mix = np.zeros((2, int(round(len(chords) * 4 * beat * SR))))
    play(mix, tune, beat, lambda f, d: bell(f * 2, 2.6, 0.7), 0.13, -0.25)
    for i, c in enumerate(chords):
        at, n = i * 4 * beat, [hz(x) for x in ch[c].split()]
        for k, f in enumerate(n[2:]):
            put(mix, at, tone(f, 4 * beat, CHOIR, 1.1, 1.3, 0.006, 4), 0.1, (k - 1) * 0.6)
        put(mix, at, tone(n[0], 4 * beat, [1, 0.5, 0.2], 0.6, 1.0, 0, 2), 0.075)
        for k, j in enumerate((0, 1, 2, 3, 4, 3, 2, 1)):
            put(mix, at + k * beat / 2, pluck(n[j] * 2, 2.2, 0.25), 0.2 if k == 0 else 0.13, 0.3)
    finish("mystery", mix, 2.6, 0.7, 0.65)


def portal():
    """tiny bells spiralling up, faster and faster, that bloom into a chord as the soul goes through (0.85 s)"""
    mix = np.zeros((2, int(2.6 * SR)))
    scale = [x + o for o in "4567" for x in ("D", "F#", "G#", "A", "C#")]  # lydian: the dreamy one
    n = 26
    for k in range(n):
        at, up = 0.85 * (1 - (1 - k / n) ** 1.7), k / n
        note = hz(scale[int(up * 17) % len(scale)])
        put(mix, at, bell(note, 0.9, 0.16 + 0.1 * up), 0.1 + 0.12 * up, np.sin(k * 0.9))
    # a glow that rises underneath and circles round the listener
    t = T(1.0)
    for v, note in enumerate(("D4", "A4", "F#5")):
        f = hz(note) * 2 ** (np.clip(t / 0.85, 0, 1) ** 2 - 1)
        x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.006 * np.sin(2 * np.pi * 7 * t + v))) / SR) * (t / 0.85).clip(0, 1) ** 1.5 * np.clip((1.0 - t) / 0.15, 0, 1)
        turn = np.sin(2 * np.pi * (1.5 * t + 1.5 * t * t) + v * 2.1) * 0.8
        for c, side in ((0, 1 - turn), (1, 1 + turn)):
            mix[c, : len(t)] += x * np.sqrt(side / 2) * 0.13
    for k, note in enumerate("D4 A4 D5 F#5 A5 C#6 E6 G#6".split()):  # the bloom
        put(mix, 0.85 + k * 0.014, bell(hz(note), 1.7, 0.55), 0.17, (k % 2 * 2 - 1) * 0.5)
        put(mix, 0.85, tone(hz(note), 0.35, CHOIR, 0.05, 1.1, 0.006, 3), 0.05, (k % 2 * 2 - 1) * 0.7)
    for _ in range(34):  # stardust drifting down
        at = rng.uniform(0, 1) ** 1.5
        put(mix, 0.9 + at, bell(hz(rng.choice(scale[10:])) * (2 - at * 0.8), 0.4, 0.07), 0.05 * (1.2 - at), rng.uniform(-1, 1))
    save("portal", room(mix, 1.6, 0.5), 0.75, 96)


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
adventure()
square()
mystery()
portal()
fairy()
mimic()
