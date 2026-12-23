# Makes the sounds: python3 make.py [names, or all of them] (needs numpy and ffmpeg)
# The violins, violas, cellos, basses, flutes and percussion in adventure and square are
# recordings from VSCO 2: Community Edition by Versilian Studios / Sam Gossner (public
# domain, CC0). Point VSCO at a copy of https://github.com/sgossner/VSCO-2-CE
# The frame drums in mystery are from their VCSL (CC0, github.com/sgossner/VCSL), and the
# lute there is FreePats' Spanish guitar (CC0, github.com/freepats/spanish-classical-guitar),
# strung in pairs like a lute. VCSL and GUITAR say where those are.
# Every tune is original. launch.js loops each from 0.1 s for the length printed here.
import glob, os, re, subprocess, sys, numpy as np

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


CHOIR = [1, 0.45, 0.3, 0.06, 0.03]
VSCO = os.environ.get("VSCO", "/home/user/sgossner/vsco-2-ce")


VCSL = os.environ.get("VCSL", "/home/user/sgossner/vcsl")
GUITAR = os.environ.get("GUITAR", "/home/user/freepats/spanish-classical-guitar")


def record(path):
    """one recording, from the moment it starts to sound"""
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, "f4").astype(float)
    return x[max(0, np.argmax(np.abs(x) > 0.06 * np.abs(x).max()) - 200) :]


class Hits:
    """a drum or shaker: a different recording each time, so it never sounds like a machine"""

    def __init__(self, *names, src=VSCO):
        self.takes = [record(p) for n in names for p in sorted(glob.glob(f"{glob.escape(src)}/{n}.wav"))]
        assert self.takes, names
        self.takes = [x / np.abs(x).max() for x in self.takes]
        self.n = 0

    def __call__(self, secs=9):
        self.n += 1
        x = self.takes[self.n % len(self.takes)][: int(secs * SR)].copy()
        x[-300:] *= np.linspace(1, 0, 300)
        return x


class Players:
    """an instrument: the nearest recorded note, shifted to pitch and evened out in loudness"""

    def __init__(self, folder, loud, octave=1, ring=0.12):
        self.takes, self.ring, self.n = {}, ring, 0
        for p in sorted(glob.glob(f"{glob.escape(VSCO)}/{folder}/*.wav")):
            m = re.search(r"_([A-G]#?)(\d)_(\w+)", p)
            if re.match(loud, m[3]):
                self.takes.setdefault(hz(m[1] + str(int(m[2]) + octave)), []).append(p)
        assert self.takes, folder

    def __call__(self, f, dur):
        near = min(self.takes, key=lambda g: abs(np.log(g / f)))
        takes = self.takes[near]
        self.n += 1
        i = self.n % len(takes)
        if isinstance(takes[i], str):
            x = record(takes[i])
            takes[i] = x / np.sqrt((x[: SR // 3] ** 2).mean()) * 0.18
        x, n = takes[i], int((dur + self.ring) * SR)
        x = np.interp(np.arange(n) * f / near, np.arange(len(x)), x, right=0)
        out = int(self.ring * SR)
        x[-out:] *= np.linspace(1, 0, out) ** 1.5
        return x


class Lute:
    """a real plucked string. Lutes are small and strung in pairs: take a lower note and
    raise it, and play it twice, a hair apart; the low pairs are an octave apart"""

    def __init__(self):
        self.takes = {}
        for p in glob.glob(f"{glob.escape(GUITAR)}/samples/*.flac"):
            m = re.match(r"([A-G]#?)(\d)", os.path.basename(p))
            self.takes[hz(m[1] + m[2])] = p

    def string(self, f, dur):
        near = min(self.takes, key=lambda g: abs(np.log(g * 1.26 / f)))
        if isinstance(self.takes[near], str):
            x = record(self.takes[near])
            # the guitar wasn't perfectly in tune: find each string's true pitch
            w = x[4000 : 4000 + SR] * np.hanning(len(x[4000 : 4000 + SR]))
            X, k = np.abs(np.fft.rfft(w, 1 << 19)), np.arange((1 << 18) + 1) * SR / (1 << 19)
            here = (k > near * 0.95) & (k < near * 1.05)
            self.takes[near] = (x / np.sqrt((x[: SR // 4] ** 2).mean()) * 0.18, k[here][X[here].argmax()])
        x, true = self.takes[near]
        n = int((dur + 0.25) * SR)
        x = np.interp(np.arange(n) * f / true, np.arange(len(x)), x, right=0)
        x = x + np.diff(x, prepend=0) * 1.2  # brighter, nearer the bridge
        x[-SR // 5 :] *= np.linspace(1, 0, len(x[-SR // 5 :])) ** 1.5
        return x

    def __call__(self, f, dur):
        a, b = self.string(f * 0.9978, dur), self.string(f * (2.0 if f < 150 else 1) * 1.0022, dur)
        late = int(rng.uniform(0.004, 0.011) * SR)
        a[late:] += b[: len(a) - late] * (0.5 if f < 150 else 0.8)
        return a * 0.6


def bowed(long, short, bite=0.6):
    """long notes get a bite of the bow at the front; quick ones are all bite"""

    def voice(f, d):
        b = short(f, min(d, 0.3))
        if d < 0.28:
            return b
        x = long(f, d) * np.clip(T(d + long.ring)[: int((d + long.ring) * SR)] / 0.05, 0, 1)
        x[: len(b)] += b[: len(x)] * bite
        return x

    return voice


def clap():
    """a few people clapping, never quite together"""
    x = np.zeros(int(0.2 * SR))
    for _ in range(6):
        i, t = int(rng.uniform(0, 0.014) * SR), T(0.12)
        n = np.convolve(rng.normal(0, 1, len(t)), np.ones(9) / 9, "same")
        n -= np.convolve(n, np.ones(45) / 45, "same")
        x[i : i + len(t)] += n * np.exp(-t / rng.uniform(0.008, 0.022))
    return x / np.abs(x).max()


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
            put(mix, at, lute(hz(n), 0.35 + hold * 0.3, 0.75), 0.2 * soft, -0.25)
            # the whistle has the tune, and jumps an octave up at the end
            put(mix, at, whistle(hz(n) * (2 if full == 2 else 1), hold * BEAT * 0.9), 0.1 if full == 2 else 0.15, 0.2)
        for h, c in enumerate(chords.replace("|", " ").split()):
            at, tones = start + h * 3 * BEAT, CH[c].split()
            put(mix, at, lute(hz(tones[0]), 0.9, 0.35), 0.3, 0.05)
            for k, n in enumerate(tones[1:]):  # a quick strum on the last beat
                put(mix, at + 2 * BEAT + k * 0.012, lute(hz(n), 0.45, 0.5), 0.08, 0.2)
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
    """a party setting out on a long road: a flute and a fiddler start, the whole string section joins, D major"""
    beat = 60 / 112
    a = """D4 1.5, E4 .5, F#4 1, A4 1 | A4 2.5, G4 .5, F#4 1 | G4 1.5, F#4 .5, E4 1, G4 1 | D4 3, D4 .5, E4 .5
    | F#4 1.5, G4 .5, A4 1, B4 1 | D5 2, B4 1, G4 1 | """
    b = """D5 1.5, C#5 .5, B4 2 | B4 1, A4 1, G4 1, B4 1 | A4 1.5, G4 .5, F#4 2 | E4 3, F#4 .5, G4 .5
    | D5 1.5, E5 .5, F#5 2 | E5 1, D5 1, B4 2 | G4 1, A4 1, B4 1, E5 1 | C#5 2, A4 2"""
    a1, a2 = a + "A4 1.5, B4 .5, C#5 1, E5 1 | A4 4", a + "A4 1, C#5 1, E5 1, C#5 1 | D5 4"
    # what the violas and cellos sing against the tune
    under = "F#4 2, A4 2 | D4 3, C#4 1 | C4 2, G4 2 | B3 2, D4 2 | D4 2, F#4 2 | G4 2, D4 2 | "
    u1, u2 = under + "E4 2, C#4 1, E4 1 | E4 3, C#4 1", under + "C#4 2, A3 2 | F#4 4"
    ub = "F#4 2, D4 2 | D4 2, G4 2 | F#4 3, E4 1 | C#4 2, E4 2 | B3 2, D4 2 | G4 3, F#4 1 | G4 2, B4 2 | E4 3, C#4 1"
    ca, cb, cz = "D D C G Bm G A A", "Bm G D A Bm G Em A", "D D C G Bm G A D"
    ch = {"D": "D2 A2 D3 F#3 A3", "C": "C2 G2 C3 E3 G3", "G": "G2 D3 G3 B3 D4", "Bm": "B2 F#3 B3 D4 F#4", "A": "A2 E3 A3 C#4 E4", "Em": "E2 B2 E3 G3 B3"}
    form = [(a1, u1, ca), (a2, u2, cz), (b, ub, cb), (a2, u2, cz)]
    mix = np.zeros((2, int(round(len(form) * 32 * beat * SR))))
    S = "Strings/"
    solo = bowed(Players(S + "Solo Violin/Arco Vib", "f", octave=0), Players(S + "Solo Violin/spic", "v2"), 0.5)
    violins = bowed(Players(S + "Violin Section/susVib", "v2"), Players(S + "Violin Section/Spic", "v2"))
    quick, cellos = Players(S + "Viola Section/spic", "v2"), Players(S + "Cello Section/spic", "v2", ring=0.2)
    violas = bowed(Players(S + "Viola Section/susvib", "v[23]", ring=0.25), quick, 0.3)
    low = bowed(Players(S + "Cello Section/susvib", "v3", ring=0.25), cellos, 0.4)
    flute = Players("Woodwinds/Flute/susvib", "v1", ring=0.2)
    basses, strings = Players(S + "Solo Contrabass/Pizz", "v1|v3", ring=0.5), Lute()
    G = "VSCO 1 Percussion/drums/other/ethnic/giant/"
    war, tap = Hits(G + "mallet/*_f_*", G + "mallet/*_ff_*"), Hits(G + "sticks/*_f_*", G + "sticks/*_mf_*")
    bass, crash = Hits("Percussion/BDrumNewhit_v6*"), Hits("Percussion/cymbal-crash1_mf*")
    tamb, swell = Hits("VSCO 1 Percussion/varWood/tambourine_[dD]own*"), Hits("Percussion/susCymb1-cresc-Short*")
    top = np.argmax(np.convolve(np.abs(swell.takes[0]), np.ones(2000), "same")) / SR
    for part, (tune, counter, chords) in enumerate(form):
        at = part * 32 * beat
        play(mix, tune, beat, solo, 0.4 if part == 0 else 0.28, -0.15, at)
        # the flute leads at first, then sings the other line above the strings, then soars over the tune
        play(mix, counter if part == 1 else tune, beat, lambda f, d: flute(f * 2, d), (0.55, 0.45, 0.42, 0.46)[part], 0.15, at)
        play(mix, counter, beat, violas, 0.4 if part else 0.26, 0.45, at)
        play(mix, counter, beat, lambda f, d: low(f / 2, d), 0.34 if part else 0.22, 0.3, at)
        if part:
            play(mix, tune, beat, violins, 0.52, -0.4, at)
            put(mix, at, crash(4), 0.3, 0.2)
            put(mix, at - top, swell(), 0.2, -0.2)
        if part > 1:  # and more violins above
            play(mix, tune, beat, lambda f, d: violins(f * 2, d), 0.26, -0.6, at)
        for i, c in enumerate(chords.split()):
            t0, n = at + i * 4 * beat, [hz(x) for x in ch[c].split()]
            for t, j in ((0, 0), (2, 1), (3, 0)):  # basses walk
                put(mix, t0 + t * beat, basses(n[j], 0.8), 0.55 if t == 0 else 0.36, 0.1)
            for t, down in ((0, 1), (2, 1), (3.5, 0)):  # a lute, well in the background
                for k, f in enumerate(n[1:] if down else n[:1:-1]):
                    put(mix, t0 + t * beat + k * 0.013, strings(f, 0.7), 0.05 if down else 0.03, -0.55)
            if part:
                for k, j in enumerate((0, 0, 2, 0, 1, 0, 2, 1)):  # cellos drive in eighths
                    put(mix, t0 + k * beat / 2, cellos(n[j], 0.2), 0.5 if k % 4 == 0 else 0.34, 0.35)
                for q in range(4):  # violas gallop: long, short-short
                    for k, j in ((0, 2), (2, 3), (3, 4)):
                        put(mix, t0 + (q + k / 4) * beat, quick(n[j], 0.12), 0.3 if k == 0 else 0.2, 0.6)
                for f in n[2:]:  # held harmony, so the whole section is singing
                    put(mix, t0, violas(f, 3.9 * beat), 0.13, 0.2)
            put(mix, t0, bass(1.5), 0.6 if part else 0.4)
            for t, g in ((0, 0.6), (1.5, 0.3), (2, 0.5), (3.5, 0.36)):
                if part or t in (0, 2):
                    put(mix, t0 + t * beat, war(1.2), g * (1.2 if part else 0.7), -0.1)
            if part == 3 and i % 2:  # just a touch of tambourine, on the way home
                put(mix, t0 + 3 * beat, tamb(0.5), 0.13, 0.6)
            if i == 7:  # a drum run into the next part
                for k in range(8):
                    put(mix, t0 + (2 + k / 4) * beat, tap(0.6), 0.2 + 0.06 * k, -0.4 + k * 0.1)
    finish("adventure", mix, 1.6, 0.3, 0.72)


def square():
    """a street dance: fiddle and flutes over tambourine, claps, stamps and hand drums, D minor"""
    beat = 60 / 168
    a = """A4 .5, C#5 .5, D5 .5, E5 .5, F5 1, D5 1 | E5 .5, F5 .5, E5 .5, D5 .5, C#5 1, A4 1
    | Bb4 .5, D5 .5, G5 .5, F5 .5, E5 .5, D5 .5, E5 .5, F5 .5 | E5 .5, D5 .5, C#5 .5, Bb4 .5, A4 2
    | A4 .5, C#5 .5, D5 .5, E5 .5, F5 1, A5 1 | G5 .5, A5 .5, G5 .5, F5 .5, E5 1, C5 1
    | F5 .5, E5 .5, D5 .5, C#5 .5, D5 .5, E5 .5, F5 .5, C#5 .5 | D5 1, A4 1, D5 2"""
    b = """A5 1.5, Bb5 .5, A5 .5, G5 .5, F5 1 | G5 1.5, A5 .5, G5 .5, F5 .5, E5 1
    | F5 .5, E5 .5, F5 .5, G5 .5, A5 .5, F5 .5, D5 1 | E5 .5, F5 .5, E5 .5, D5 .5, C#5 2
    | D6 1.5, C6 .5, Bb5 .5, A5 .5, G5 1 | C6 1.5, Bb5 .5, A5 .5, G5 .5, F5 1
    | Bb5 .5, A5 .5, G5 .5, F5 .5, E5 .5, G5 .5, C#5 .5, E5 .5 | D5 1, D5 1, D5 2"""
    ca, cb = "Dm Dm A A Gm Gm A A Dm Dm C C Dm A Dm Dm", "Dm Dm C C Dm Dm A A Gm Gm F F Gm A Dm Dm"
    ch = {"Dm": "D2 A2 A3 D4 F4", "A": "A2 E2 A3 C#4 E4", "Gm": "G2 D2 G3 Bb3 D4", "C": "C2 G2 G3 C4 E4", "F": "F2 C2 A3 C4 F4"}
    # tune, chords, how many are playing; None is the tambourine on its own
    form = [(None, 2, 0), (a, ca, 1), (a, ca, 2), (b, cb, 2), (b, cb, 3), (None, 4, 3), (a, ca, 2), (b, cb, 3)]
    bars = sum(x[1] if x[0] is None else 8 for x in form)
    mix = np.zeros((2, int(round(bars * 4 * beat * SR))))
    S, W = "Strings/", "VSCO 1 Percussion/varWood/"
    fiddle = bowed(Players(S + "Solo Violin/Arco Vib", "f", octave=0), Players(S + "Solo Violin/spic", "v2"), 0.8)
    flute = Players("Woodwinds/Flute/stac", "v2|v3")
    violas, violins = Players(S + "Viola Section/spic", "v2"), Players(S + "Violin Section/Spic", "v2")
    basses = Players(S + "Solo Contrabass/Pizz", "v1|v3", ring=0.2)
    hit, shake = Hits(W + "tambourine_[dD]own*"), Hits(W + "tambourine_up*")
    trill, stamp = Hits("Percussion/Tamb1-Roll_v3*"), Hits("Percussion/BDrumNewhit_v5*")
    G = "VSCO 1 Percussion/drums/other/ethnic/giant/hand/"
    big, small = Hits(G + "*_f_*", G + "*_ff_*"), Hits("Percussion/Quinto-HitN_v3*", "Percussion/Conga-HitN_v3*")
    at = 0
    for tune, chords, crowd in form:
        n = chords if tune is None else 8
        for i in range(n):
            t0 = at + i * 4 * beat
            for k in range(8):  # the tambourine: accents fall 3 + 3 + 2, shaken in between
                loud = k in (0, 3, 6)
                put(mix, t0 + k * beat / 2, (hit if loud else shake)(0.5), 0.5 if loud else 0.26, 0.25)
                if crowd >= 2:
                    put(mix, t0 + (k + 0.5) * beat / 2, shake(0.3), 0.12, 0.35)
            for t, g in ((0, 0.6), (1.5, 0.4), (3, 0.5)):
                put(mix, t0 + t * beat, big(0.6), g, -0.2)
            for t, g in ((0.5, 0.12), (1, 0.2), (2, 0.24), (2.5, 0.14), (3.5, 0.24)):
                if crowd or i:
                    put(mix, t0 + t * beat, small(0.5), g, -0.5)
            if crowd or tune is None:
                put(mix, t0, stamp(0.8), 0.42)
                put(mix, t0 + 2 * beat, stamp(0.8), 0.3)
            for t in (1, 3) if crowd < 3 else (1, 2.5, 3):
                if crowd != 1:
                    put(mix, t0 + t * beat, clap(), 0.3, rng.uniform(-0.5, 0.5))
        if tune is None or crowd == 3:  # shaken hard into the next part
            put(mix, at + (n * 4 - 4) * beat, trill(4 * beat) * np.linspace(0.3, 1, int(4 * beat * SR)), 0.3, 0.3)
        if tune:
            play(mix, tune, beat, fiddle, 0.5, -0.1, at)
            if crowd >= 2:
                play(mix, tune, beat, lambda f, d: flute(f * (2 if tune is a else 1), min(d, 0.4)), 0.2, 0.45, at)
            if crowd == 3:
                play(mix, tune, beat, lambda f, d: violins(f / 2, min(d, 0.3)), 0.3, -0.5, at)
            for h, c in enumerate(chords.split()):
                t0, x = at + h * 2 * beat, [hz(y) for y in ch[c].split()]
                put(mix, t0, basses(x[h % 2], 0.4), 0.75)
                for t in (1, 1.5) if h % 2 else (1,):  # off the beat
                    for k, f in enumerate(x[2:]):
                        put(mix, t0 + t * beat, violas(f, 0.12), 0.25, 0.5 - k * 0.15)
        at += n * 4 * beat
    finish("square", mix, 0.8, 0.16, 0.8)


def mystery():
    """a bard in a busy tavern with a strange tale to tell: quick lutes, a hand drum, and a hush before the twist, A minor"""
    beat = 60 / 138
    a = """A4 .5, C5 .5, E5 1, D5 .5, C5 .5, B4 .5, C5 .5 | A4 1, E4 .5, A4 .5, C5 1, B4 .5, A4 .5
    | F4 .5, A4 .5, C5 1, B4 .5, A4 .5, C5 .5, A4 .5 | G#4 1, B4 .5, E5 .5, D5 .5, C5 .5, B4 1
    | A4 .5, C5 .5, E5 1, F5 .5, E5 .5, D5 .5, C5 .5 | D5 1, B4 .5, D5 .5, G5 1, F5 .5, D5 .5
    | C5 .5, A4 .5, F5 .5, E5 .5, D5 .5, B4 .5, G#4 .5, B4 .5 | A4 1.5, E4 .5, A4 2"""
    b = """D5 .5, F5 .5, A5 1, G5 .5, F5 .5, E5 .5, F5 .5 | E5 1, C5 .5, E5 .5, A5 1, E5 1
    | D5 .5, F5 .5, Bb5 1, A5 .5, G5 .5, F5 .5, D5 .5 | E5 .5, F5 .5, E5 .5, D5 .5, B4 .5, C5 .5, G#4 1
    | D5 .5, E5 .5, F5 .5, G5 .5, A5 1, F5 1 | E5 .5, D5 .5, C5 .5, B4 .5, C5 1, A4 1
    | F5 .5, E5 .5, D5 .5, C5 .5, B4 .5, C5 .5, D5 .5, G#4 .5 | A4 1, A5 1, A4 2"""
    # the hush: one chord, then the lute alone
    c = """- 1, A4 .5, B4 .5, C5 .5, D5 .5, E5 1 | - .5, F5 .25, E5 .25, D5 .5, C5 .5, B4 .5, C5 .5, A4 1
    | - 1, Bb4 .5, D5 .5, F5 .5, E5 .5, D5 1 | - .5, A5 .5, G5 .5, F5 .5, E5 .5, D5 .5, Bb4 1
    | - 1, A4 .5, C5 .5, F5 1, E5 1 | D5 .5, C5 .5, D5 .5, C5 .5, A4 2
    | - .5, G#4 .5, B4 .5, D5 .5, F5 .5, D5 .5, B4 .5, G#4 .5
    | E4 .25, F4 .25, G#4 .25, A4 .25, B4 .25, C5 .25, D5 .25, E5 .25, F5 .5, D5 .5, B4 .5, G#4 .5"""
    reply = """- 4 | A4 2, C5 1, B4 1 | - 4 | G#4 2, E4 2 | - 4 | A4 1, B4 1, C5 2 | - 2, B4 1, G#4 1 | A4 4"""
    ca, cb, cc = "Am Am F E Am G F/E Am", "Dm Am Bb E Dm Am F/E Am", "Am Am Bb Bb F F E E"
    ch = {"Am": "A2 E3 A3 C4 E4", "F": "F2 C3 A3 C4 F4", "Dm": "D2 A2 A3 D4 F4", "E": "E2 B2 G#3 B3 E4", "Bb": "Bb2 F3 Bb3 D4 F4", "G": "G2 D3 G3 B3 D4"}
    form = [(a, ca, 0), (a, ca, 1), (b, cb, 2), (c, cc, -1), (b, cb, 2)]
    mix = np.zeros((2, int(round(len(form) * 32 * beat * SR))))
    S, D = "Strings/", "Membranophones/Struck Membranophones/Frame Drum/HDrum"
    string = Lute()
    fiddle = bowed(Players(S + "Solo Violin/Arco Vib", "f", octave=0), Players(S + "Solo Violin/spic", "v2"), 0.5)
    basses, low = Players(S + "Solo Contrabass/Pizz", "v1|v3", ring=0.3), Players(S + "Cello Section/susvib", "v3", ring=0.3)
    boom, slap, tick = Hits(D + "L_Hit_v[23]*", src=VCSL), Hits(D + "S_Hit_v3*", src=VCSL), Hits(D + "S_HitMuted_v2*", src=VCSL)

    def strum(at, notes, gain, up=False, secs=0.6, pan=0.4):
        for k, f in enumerate(notes[::-1] if up else notes):
            put(mix, at + k * 0.011, string(f, secs), gain * (0.75 if up else 1), pan)

    for part, (tune, chords, crowd) in enumerate(form):
        at = part * 32 * beat
        play(mix, tune, beat, lambda f, d: string(f, d + 0.35), 0.95 if crowd < 0 else 0.8, -0.2, at)
        if crowd:  # a second lute doubles the tune an octave down, or up when the room joins in
            play(mix, tune, beat, lambda f, d: string(f * (2 if crowd == 2 else 0.5), d + 0.2), 0.3, -0.5, at)
        if crowd == 2:
            play(mix, reply, beat, fiddle, 0.34, 0.55, at)
        for i, name in enumerate(chords.split()):
            t0 = at + i * 4 * beat
            for h, c2 in enumerate((name.split("/") * 2)[:2]):
                n = [hz(x) for x in ch[c2].split()]
                t1 = t0 + h * 2 * beat
                if crowd < 0:
                    if h == 0 and i != 5:
                        strum(t1, n, 0.42, secs=1.6, pan=0.3)
                        put(mix, t1, basses(n[0], 1.2), 0.8)
                        put(mix, t1, low(n[0] * (2 if n[0] < 80 else 1), 3.6 * beat), 0.16, 0.2)
                        put(mix, t1, boom(1.5), 0.8)
                    continue
                # thumb, then fingers rolling, then a strum off the beat
                for k, j in enumerate((0, 2, 3, 2)):
                    put(mix, t1 + k * beat / 2, string(n[j], 0.5), 0.42 if k == 0 else 0.26, 0.3)
                if crowd:
                    strum(t1 + beat, n[2:], 0.24)
                    strum(t1 + 1.5 * beat, n[2:], 0.2, up=True, secs=0.25)
                    put(mix, t1, basses(n[h % 2 if "/" not in name else 0], 0.5), 0.75)
            if crowd >= 0:  # hand drum: boom, tick-a, slap
                for t, d, g in ((0, boom, 0.62), (1, slap, 0.34), (1.5, boom, 0.34), (2, boom, 0.46), (3, slap, 0.4), (3.5, tick, 0.2)):
                    if crowd or t != 1.5:
                        put(mix, t0 + t * beat, d(0.8), g * (1 if crowd else 0.7), 0.1)
                for k in range(8) if crowd else ():
                    put(mix, t0 + (k + 0.5) * beat / 2, tick(0.3), 0.1, 0.35)
                if crowd == 2:
                    put(mix, t0 + 3 * beat, clap(), 0.16, -0.4)
            elif i == 7:  # fingers drumming the table, faster and louder
                for k in range(12):
                    put(mix, t0 + (1 + k / 4) * beat, slap(0.4), 0.08 + 0.035 * k, 0.1)
    finish("mystery", mix, 1.1, 0.2, 0.9)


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


for name in sys.argv[1:] or "tavern adventure square mystery portal fairy mimic".split():
    rng = np.random.default_rng(7)
    globals()[name]()
