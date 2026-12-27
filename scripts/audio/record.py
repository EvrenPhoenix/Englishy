"""Speaks a list of texts with the Kokoro speech model and saves each as a small MP3 file.

Usage: python record.py <model folder> <jobs.json>   (record.mjs writes the list and runs this)

A word on its own comes out of a speech model unclear or cut short, so a short text is spoken after a lead-in sentence
and cut at the pause between the two. Every recording is trimmed, brought to the same loudness and given a short,
silent start, so that playing one after another sounds even.
"""
import json
import re
import sys
import warnings

warnings.filterwarnings("ignore")
import numpy as np
import soundfile
import torch

torch.set_num_threads(1)
from kokoro import KModel, KPipeline

RATE = 24000
REPO = "hexgrad/Kokoro-82M"
LEAD_IN = "Listen to the next word, and say it again."
GAP = 0.35  # seconds between two speakers
LOUDNESS = 10 ** (-20 / 20)
VOICES = {
    "gb": {"narrator": "bf_emma", "woman": "bf_isabella", "woman2": "bf_lily", "man": "bm_george", "man2": "bm_fable"},
    "us": {"narrator": "af_heart", "woman": "af_bella", "woman2": "af_sarah", "man": "am_michael", "man2": "am_fenrir"},
}


def frames(audio, length, step):
    """Loudness of each short stretch of the audio."""
    starts = range(0, max(1, len(audio) - length), step)
    return np.array([np.sqrt(np.mean(audio[i : i + length] ** 2)) for i in starts])


def tidy_end(audio, last_sound, begins):
    """Ends the recording where its last sound ends. `begins` is where that sound starts, by the model's own timing.

    The British voices breathe out after a vowel and let go of a final p, t or k so strongly that "pink" becomes
    "pinky". So what follows the last short silence is cut after a vowel, and made quieter and shorter after a stop.
    """
    step = 120
    loud = frames(audio, 480, step)
    peak = loud.max()
    if last_sound in "szʃʒfvθð":  # quiet all the way through, so only real silence ends them
        end = int(np.flatnonzero(loud > peak * 0.007)[-1])
        return audio[: min(len(audio), end * step + 480)]
    end = int(np.flatnonzero(loud > peak * 0.05)[-1])
    stop_sound = last_sound in "ptkbdɡʧʤ"
    begins = min(max(0, begins // step), end)
    # A stop starts with its silence. Any other sound is looked at from its loudest point, so that a silence before it
    # (the t of "water") never counts as its end.
    start = max(0, begins - 5) if stop_sound else begins + int(np.argmax(loud[begins : end + 1]))
    closed = start + int(np.argmin(loud[start:end])) if end > start else end
    release = loud[closed : end + 1].max()
    if loud[closed] < peak * 0.14 and release > loud[closed] * 2.2:
        cut = closed * step + 240
        if not stop_sound:
            audio = audio[:cut].copy()
            end = closed
        else:
            length = {"ʧ": 0.13, "ʤ": 0.11}.get(last_sound, 0.075)
            opens = closed + int(np.argmax(loud[closed : end + 1] > max(loud[closed] * 2, peak * 0.05)))
            stop = min(len(audio), opens * step + 240 + int(length * RATE))
            audio = audio[:stop].copy()
            wanted = peak * (0.45 if last_sound in "ʧʤ" else 0.3)
            if release > wanted:
                audio[cut:] *= wanted / release
            return audio
    return audio[: min(len(audio), end * step + 480 + int(0.05 * RATE))]


def lift(audio, start, stop, peak):
    """Makes a very quiet first or last sound, like the th of "think" and "month", loud enough for a phone."""
    ramp = int(0.012 * RATE)
    if stop - start < 2 * ramp:
        return
    gain = float(np.clip(peak * 0.05 / max(frames(audio[start:stop], 480, 120).max(), 1e-6), 1, 2.5))
    shape = np.full(stop - start, gain, dtype=np.float32)
    if start > 0:
        shape[:ramp] = np.linspace(1, gain, ramp)
    if stop < len(audio):
        shape[-ramp:] = np.linspace(gain, 1, ramp)
    audio[start:stop] *= shape


def trim(audio, last_sound, begins):
    """Without the silence at the start and end, and at an even loudness."""
    audio = tidy_end(audio, last_sound, begins).copy()
    loud = frames(audio, 480, 120)
    peak = loud.max()
    opens = int(np.flatnonzero(loud > peak * 0.12)[0]) * 120 - int(0.02 * RATE)  # just before the first loud sound
    lift(audio, 0, max(0, opens), peak)
    if last_sound in "fvθð":
        lift(audio, max(0, begins), len(audio), peak)
    first = int(np.flatnonzero(loud > max(peak * 0.007, 0.0006))[0])
    audio = audio[max(0, first * 120 - int(0.02 * RATE)) :]
    fade_in, fade_out = int(0.008 * RATE), int(0.035 * RATE)
    audio[:fade_in] *= np.linspace(0, 1, fade_in)
    audio[-fade_out:] *= np.linspace(1, 0, fade_out)
    loud = frames(audio, 1200, 600)
    speech = loud[loud > loud.max() * 0.1]
    audio *= LOUDNESS / np.sqrt(np.mean(speech**2))
    return audio * min(1, 0.95 / np.abs(audio).max())


class Speaker:
    def __init__(self, folder):
        self.folder = folder
        model = KModel(repo_id=REPO, config=f"{folder}/config.json", model=f"{folder}/kokoro-v1_0.pth").eval()
        self.sounds = model.vocab
        self.pipelines = {
            "gb": KPipeline(lang_code="b", repo_id=REPO, model=model),
            "us": KPipeline(lang_code="a", repo_id=REPO, model=model),
        }

    def speak(self, accent, voice, text, speed):
        """The audio, the words with their times, the last sound and where it begins."""
        path = f"{self.folder}/voices/{VOICES[accent][voice]}.pt"
        results = list(self.pipelines[accent](text, voice=path, speed=speed, split_pattern=None))
        tokens = [token for result in results for token in (result.tokens or [])] if len(results) == 1 else []
        # The model gives a length to every sound it knows, after one for the start of the text.
        sounds = [sound for sound in results[-1].phonemes if sound in self.sounds]
        last = max(i for i, sound in enumerate(sounds) if re.match(r"\w", sound) and sound != "ː")
        begins = int(results[-1].pred_dur[: last + 1].sum()) * 600 + sum(len(result.audio) for result in results[:-1])
        return np.concatenate([result.audio.numpy() for result in results]), tokens, sounds[last], begins

    def alone(self, accent, voice, text, speed):
        """A short text, spoken after the lead-in and cut free of it."""
        if not re.search(r"[.!?]$", text):
            text += "."
        audio, tokens, last, begins = self.speak(accent, voice, f"{LEAD_IN} {text}", speed)
        stop = next(token for token in tokens if token.text == "." and token.start_ts is not None)
        start, end = int(stop.start_ts * RATE), int((stop.end_ts or stop.start_ts) * RATE)
        pause = frames(audio[start : end + int(0.12 * RATE)], 480, 120)
        cut = start + int(np.argmin(pause)) * 120 + 240
        return audio[cut:], last, begins - cut

    def record(self, job):
        slow = job["level"] == "pre-a1"
        pieces = []
        for part in job["parts"]:
            words = len(re.sub(r"\]\([^)]*\)", "]", part["say"]).split())
            if words <= 3:
                audio, last, begins = self.alone(job["accent"], part["voice"], part["say"], 0.9)
            else:
                audio, _, last, begins = self.speak(job["accent"], part["voice"], part["say"], 0.88 if slow else 0.95)
            if pieces:
                pieces.append(np.zeros(int(GAP * RATE), dtype=np.float32))
            pieces.append(trim(audio, last, begins))
        silence = np.zeros(int(0.05 * RATE), dtype=np.float32)
        audio = np.concatenate([silence, *pieces, silence])
        soundfile.write(
            job["file"], audio, RATE, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="VARIABLE", compression_level=0.5
        )


if __name__ == "__main__":
    speaker = Speaker(sys.argv[1])
    jobs = json.load(open(sys.argv[2], encoding="utf-8"))
    failed = 0
    for done, job in enumerate(jobs, 1):
        try:
            speaker.record(job)
        except Exception as error:  # one bad text must not stop the others
            failed += 1
            print(f"FAILED {job['accent']} {job['parts']}: {error!r}", flush=True)
        if done % 100 == 0 or done == len(jobs):
            print(f"{done} of {len(jobs)}", flush=True)
    sys.exit(1 if failed else 0)
