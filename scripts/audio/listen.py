"""Listens to the recordings with a speech recogniser and lists the ones that may not say their text.

Usage: python listen.py <recogniser folder> <expected.json> [threads]   (listen.mjs writes the list and runs this)

Most differences are the recogniser's own (names, homophones, numbers written as digits), so read the list, don't
trust it blindly: a recording is worth making again when a common word came out as another word.
"""
import difflib
import json
import re
import sys

import numpy as np
import soundfile
from faster_whisper import WhisperModel

RATE = 16000
WINDOW = 27  # seconds: the recogniser always works on 30, so short recordings are heard several at a time
GAP = np.zeros(int(0.8 * RATE), np.float32)


def load(path):
    audio, rate = soundfile.read(path, dtype="float32")
    times = np.arange(0, len(audio) / rate, 1 / RATE)
    return np.interp(times, np.arange(len(audio)) / rate, audio).astype(np.float32)


def plain(text):
    return re.sub(r"[^a-z0-9]+", " ", text.lower().replace("'", "").replace("’", "")).split()


model = WhisperModel(
    sys.argv[1], device="cpu", compute_type="int8", cpu_threads=int(sys.argv[3]) if len(sys.argv) > 3 else 4
)


def transcribe(audio, beam):
    segments, _ = model.transcribe(
        audio, language="en", beam_size=beam, condition_on_previous_text=False, without_timestamps=True
    )
    return " ".join(segment.text.strip() for segment in segments)


def doubtful(group):
    """The recordings of a group whose words are missing or different in what was heard."""
    heard = plain(transcribe(np.concatenate([part for item in group for part in (GAP, item["audio"])]), 1))
    said, owner = [], []
    for n, item in enumerate(group):
        words = plain(item["say"])
        said += words
        owner += [n] * len(words)
    found = set()
    for tag, a, b, c, d in difflib.SequenceMatcher(None, said, heard, autojunk=False).get_opcodes():
        if tag != "equal":
            found |= set(owner[a:b]) or {owner[min(a, len(owner) - 1)], owner[max(a - 1, 0)]}
    return [group[n] for n in sorted(found)]


items = json.load(open(sys.argv[2], encoding="utf-8"))
group, length = [], 0
for item in [*items, None]:
    if item:
        item["audio"] = load(item["file"])
        seconds = len(item["audio"]) / RATE + 0.8
    if group and (not item or length + seconds > WINDOW):
        for one in doubtful(group):
            heard = transcribe(np.concatenate([GAP, one["audio"], GAP]), 3)
            if plain(heard) != plain(one["say"]):
                print(f"{one['file'].split('/')[-2]} {one['say']}  ->  {heard}", flush=True)
        for one in group:
            del one["audio"]
        group, length = [], 0
    if item:
        group.append(item)
        length += seconds
