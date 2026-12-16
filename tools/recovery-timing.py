"""Estimate English synthesis lengths from tab-watch-deadline Chromium reports.

Requires espeakng-loader==0.2.4. This measures generated audio, excluding
screen reader scheduling, navigation and the player's response time.
"""
import ctypes as c
import json
from pathlib import Path
import re
import sys

import espeakng_loader as loader

lib = loader.load_library()
data_dir = str(Path(loader.get_data_path()).parent).encode()
rate = lib.espeak_Initialize(2, 0, data_dir, 0)  # synchronous PCM
if rate <= 0 or lib.espeak_SetVoiceByName(b'en-us'):
    raise RuntimeError('Cannot initialize eSpeak NG en-us')


@c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
def count(wav, size, events):
    global samples
    samples += size
    return 0


lib.espeak_SetSynthCallback(count)


def length(text):
    global samples
    samples = 0
    data = text.encode()
    if lib.espeak_Synth(data, len(data)+1, 0, 1, 0, 1, None, None):
        raise RuntimeError('Synthesis failed')
    return samples/rate


for path in sys.argv[1:]:
    manual, tab = json.loads(Path(path).read_text())['visits'][1:3]
    prefixes = []
    for text in (manual, tab):
        end = re.search(r'Assignment (due 22:00|expired)', text).end()
        prefixes.append(text[:end]+'.')
    print(path, 'wpm / manual prefix / tab prefix / full pair (seconds)')
    for speed in (175, 250):
        if lib.espeak_SetParameter(1, speed, 0):
            raise RuntimeError('Cannot set speech rate')
        print(speed, *(round(length(p), 2) for p in prefixes),
              round(length(manual)+length(tab), 2))
