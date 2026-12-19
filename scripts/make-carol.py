"""혼나소 배경음악: 저작권이 끝난 캐롤 멜로디(징글벨, 위 위시 유 어 메리 크리스마스, 덱 더 홀스)를
가사 없이 새로 편곡해 합성한다. 외부 음원·샘플을 쓰지 않는다.

사용법: python3 scripts/make-carol.py <출력.wav>
그 뒤 afconvert -f m4af -d aac -b 128000 <출력.wav> public/honnaso/audio/carol-medley.m4a
"""
import array
import math
import random
import struct
import sys
import wave

RATE = 32000
BPM = 132
BEAT = 60 / BPM
random.seed(25)

NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}


def freq(name):
    pitch, octave = name[:-1], int(name[-1])
    midi = 12 * (octave + 1) + NOTE[pitch]
    return 440 * 2 ** ((midi - 69) / 12)


CHORDS = {
    'G': ['G3', 'B3', 'D4'], 'C': ['C4', 'E4', 'G4'], 'D': ['D4', 'F#4', 'A4'], 'D7': ['D4', 'F#4', 'C5'],
    'A7': ['A3', 'C#4', 'G4'], 'Em': ['E3', 'G3', 'B3'], 'B7': ['B3', 'D#4', 'A4'], 'Am': ['A3', 'C4', 'E4'],
}
BASS = {'G': 'G2', 'C': 'C3', 'D': 'D3', 'D7': 'D3', 'A7': 'A2', 'Em': 'E2', 'B7': 'B2', 'Am': 'A2'}

# (음, 박) / 'R'은 쉼표
JINGLE = [
    ('B4', 1), ('B4', 1), ('B4', 2), ('B4', 1), ('B4', 1), ('B4', 2),
    ('B4', 1), ('D5', 1), ('G4', 1.5), ('A4', .5), ('B4', 4),
    ('C5', 1), ('C5', 1), ('C5', 1.5), ('C5', .5), ('C5', 1), ('B4', 1), ('B4', 1), ('B4', .5), ('B4', .5),
    ('B4', 1), ('A4', 1), ('A4', 1), ('B4', 1), ('A4', 2), ('D5', 2),
    ('B4', 1), ('B4', 1), ('B4', 2), ('B4', 1), ('B4', 1), ('B4', 2),
    ('B4', 1), ('D5', 1), ('G4', 1.5), ('A4', .5), ('B4', 4),
    ('C5', 1), ('C5', 1), ('C5', 1.5), ('C5', .5), ('C5', 1), ('B4', 1), ('B4', 1), ('B4', .5), ('B4', .5),
    ('D5', 1), ('D5', 1), ('C5', 1), ('A4', 1), ('G4', 4),
]
JINGLE_CHORDS = ['G', 'G', 'G', 'G', 'C', 'G', 'A7', 'D7', 'G', 'G', 'G', 'G', 'C', 'G', 'D7', 'G']

WISH = [  # 3/4, 못갖춘마디 한 박
    ('D4', 1),
    ('G4', 1), ('G4', .5), ('A4', .5), ('G4', .5), ('F#4', .5), ('E4', 1), ('E4', 1), ('E4', 1),
    ('A4', 1), ('A4', .5), ('B4', .5), ('A4', .5), ('G4', .5), ('F#4', 1), ('D4', 1), ('D4', 1),
    ('B4', 1), ('B4', .5), ('C5', .5), ('B4', .5), ('A4', .5), ('G4', 1), ('E4', 1), ('D4', .5), ('D4', .5),
    ('E4', 1), ('A4', 1), ('F#4', 1), ('G4', 2), ('R', 1),
]
WISH_CHORDS = ['G', 'C', 'C', 'A7', 'D7', 'B7', 'Em', 'C', 'D7', 'G']  # 첫 칸은 못갖춘마디(1박)

DECK = [
    ('D5', 1.5), ('C5', .5), ('B4', 1), ('A4', 1), ('G4', 1), ('A4', 1), ('B4', 1), ('G4', 1),
    ('A4', .5), ('B4', .5), ('C5', .5), ('A4', .5), ('B4', 1.5), ('A4', .5), ('G4', 1), ('F#4', 1), ('G4', 2),
    ('D5', 1.5), ('C5', .5), ('B4', 1), ('A4', 1), ('G4', 1), ('A4', 1), ('B4', 1), ('G4', 1),
    ('A4', .5), ('B4', .5), ('C5', .5), ('A4', .5), ('B4', 1.5), ('A4', .5), ('G4', 1), ('F#4', 1), ('G4', 2),
    ('A4', 1.5), ('B4', .5), ('C5', 1), ('A4', 1), ('B4', 1.5), ('C5', .5), ('D5', 1), ('A4', 1),
    ('B4', .5), ('C#5', .5), ('D5', 1), ('E5', .5), ('F#5', .5), ('G5', 1), ('F#5', 1), ('E5', 1), ('D5', 2),
    ('D5', 1.5), ('C5', .5), ('B4', 1), ('A4', 1), ('G4', 1), ('A4', 1), ('B4', 1), ('G4', 1),
    ('E5', .5), ('E5', .5), ('E5', .5), ('E5', .5), ('D5', 1.5), ('C5', .5), ('B4', 1), ('A4', 1), ('G4', 2),
]
DECK_CHORDS = ['G', 'G', 'D7', 'G', 'G', 'G', 'D7', 'G', 'D', 'G', 'A7', 'D', 'G', 'C', 'C', 'G']


def melody_tone(t, f):
    return (math.sin(2 * math.pi * f * t) + .35 * math.sin(4 * math.pi * f * t)
            + .12 * math.sin(6 * math.pi * f * t) + .06 * math.sin(2 * math.pi * 4.2 * f * t))


def add_note(buf, start, length, f, amp, kind):
    i0 = int(start * RATE)
    if kind == 'melody':
        tail, n = .55, int((length + .55) * RATE)
        for i in range(n):
            t = i / RATE
            env = min(1, t / .006) * math.exp(-t / .85) * (1 if t < length else max(0, 1 - (t - length) / tail))
            if i0 + i < len(buf): buf[i0 + i] += amp * env * melody_tone(t, f)
    elif kind == 'glock':
        n = int(1.2 * RATE)
        for i in range(n):
            t = i / RATE
            env = min(1, t / .002) * math.exp(-t / .35)
            if i0 + i < len(buf): buf[i0 + i] += amp * env * (math.sin(2 * math.pi * f * t) + .25 * math.sin(2 * math.pi * 2.76 * f * t))
    elif kind == 'pad':
        n = int((length + .3) * RATE)
        for i in range(n):
            t = i / RATE
            env = min(1, t / .12) * (1 if t < length else max(0, 1 - (t - length) / .3))
            vib = 1 + .003 * math.sin(2 * math.pi * 5 * t)
            if i0 + i < len(buf): buf[i0 + i] += amp * env * (math.sin(2 * math.pi * f * vib * t) + .18 * math.sin(4 * math.pi * f * t))
    elif kind == 'bass':
        n = int(min(length, 1.4) * RATE)
        for i in range(n):
            t = i / RATE
            env = min(1, t / .01) * math.exp(-t / .55) * min(1, (n - i) / (.03 * RATE))
            if i0 + i < len(buf): buf[i0 + i] += amp * env * (math.sin(2 * math.pi * f * t) + .3 * math.sin(4 * math.pi * f * t))


def add_bell(buf, start, amp):
    i0 = int(start * RATE)
    prev = 0.0
    for i in range(int(.09 * RATE)):
        t = i / RATE
        noise = random.uniform(-1, 1)
        high = noise - prev  # 간단한 고역 통과로 방울 소리처럼
        prev = noise
        env = math.exp(-t / .025)
        if i0 + i < len(buf): buf[i0 + i] += amp * env * high * (1 + .5 * math.sin(2 * math.pi * 7000 * t))


def section(buf, start, melody, chords, beats_per_bar, pickup=0, bells=.06, glock=False, mel_amp=.28):
    t = start
    for name, beats in melody:
        if name != 'R':
            add_note(buf, t, beats * BEAT * .92, freq(name), mel_amp, 'melody')
            if glock:
                pitch, octave = name[:-1], int(name[-1])
                add_note(buf, t, 0, freq(pitch + str(octave + 1)), .05, 'glock')
        t += beats * BEAT
    end = t
    # 반주
    bar_t = start
    for index, chord in enumerate(chords):
        bar_beats = pickup if (pickup and index == 0) else beats_per_bar
        for note in CHORDS[chord]:
            add_note(buf, bar_t, bar_beats * BEAT * .96, freq(note), .045, 'pad')
        steps = [0] if beats_per_bar == 3 else [0, 2]
        for step in steps:
            if step < bar_beats:
                add_note(buf, bar_t + step * BEAT, 2 * BEAT, freq(BASS[chord]), .2, 'bass')
        if beats_per_bar == 3 and bar_beats == 3:
            for step in (1, 2):
                add_note(buf, bar_t + step * BEAT, .6 * BEAT, freq(CHORDS[chord][0].replace('3', '4')), .03, 'bass')
        bar_t += bar_beats * BEAT
    if bells:
        b = start
        k = 0
        while b < end - .01:
            add_bell(buf, b, bells * (1.25 if k % 2 == 0 else .8))
            b += BEAT / 2
            k += 1
    return end


def main(out):
    total = 100
    buf = array.array('d', [0.0]) * int(total * RATE)
    t = .3
    # 인트로: 방울 두 마디
    for k in range(16):
        add_bell(buf, t + k * BEAT / 2, .07 * (1.25 if k % 2 == 0 else .8))
    t += 8 * BEAT
    t = section(buf, t, JINGLE, JINGLE_CHORDS, 4, glock=True)
    t += BEAT
    t = section(buf, t, WISH, WISH_CHORDS, 3, pickup=1, bells=.03, mel_amp=.27)
    t += BEAT
    t = section(buf, t, DECK, DECK_CHORDS, 4, bells=.045)
    t += 1.2
    end = min(int(t * RATE), len(buf))
    buf = buf[:end]
    # 정규화 (피크 0.89)
    peak = max(abs(x) for x in buf)
    scale = .89 / peak
    pcm = array.array('h', (int(max(-1, min(1, x * scale)) * 32767) for x in buf))
    with wave.open(out, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm.tobytes())
    print('seconds', round(end / RATE, 1))


if __name__ == '__main__':
    main(sys.argv[1])
