// Plays the course's recordings (static/audio, named by lib/clip-name.ts), one at a time.
//
// A recording is fetched whole and played from memory: Safari asks a server for pieces of a sound file, which a cache
// can't always answer. One <audio> element plays everything, because phones let a page start sound by itself only
// through an element that the learner's own tap has started before.
import { useSyncExternalStore } from "react";
import type { Variety } from "../../../shared/constants";
import type { Exercise } from "../data/types";
import { clipPath } from "./clip-name";
import { readString, storageKeys, writeString } from "./storage-keys";

export interface NowPlaying {
  text: string;
  slow: boolean;
  status: "loading" | "playing" | "failed";
}

const SLOW = 0.72;
const KEEP = 60; // recordings held in memory, about 8 KB each

let now: NowPlaying | null = null;
const listeners = new Set<() => void>();
function show(next: NowPlaying | null) {
  now = next;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

// ---- Fetching --------------------------------------------------------------------------------

const ready = new Map<string, string>(); // path: address of the recording in memory, the latest used last
const loading = new Map<string, Promise<string>>();

function load(path: string): Promise<string> {
  const known = ready.get(path);
  if (known) {
    ready.delete(path);
    ready.set(path, known);
    return Promise.resolve(known);
  }
  let request = loading.get(path);
  if (!request) {
    request = fetch(path)
      .then(async (response) => {
        if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/")) throw Error("No recording");
        const address = URL.createObjectURL(await response.blob());
        ready.set(path, address);
        for (const [oldest, old] of ready) {
          if (ready.size <= KEEP) break;
          ready.delete(oldest);
          URL.revokeObjectURL(old);
        }
        return address;
      })
      .finally(() => loading.delete(path));
    loading.set(path, request);
  }
  return request;
}

/** Fetches recordings that are about to be needed, so that they play at once. */
export function prepareSounds(texts: Iterable<string>, variety: Variety) {
  for (const text of texts) if (text) load(clipPath(text, variety)).catch(() => {});
}

// ---- Playing ---------------------------------------------------------------------------------

let player: HTMLAudioElement | undefined;
let started = false; // whether a tap has already started the player
let turn = 0; // the latest request; an older one gives up
let settle: ((finished: boolean) => void) | undefined;

/** A moment of silence, to start the player during the tap while the recording is still on its way. */
function silence() {
  const samples = 400;
  const wav = new DataView(new ArrayBuffer(44 + samples));
  const write = (at: number, text: string) => [...text].forEach((c, i) => wav.setUint8(at + i, c.charCodeAt(0)));
  write(0, "RIFF");
  wav.setUint32(4, 36 + samples, true);
  write(8, "WAVEfmt ");
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true);
  wav.setUint16(22, 1, true);
  wav.setUint32(24, 8000, true);
  wav.setUint32(28, 8000, true);
  wav.setUint16(32, 1, true);
  wav.setUint16(34, 8, true);
  write(36, "data");
  wav.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) wav.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([wav], { type: "audio/wav" }));
}

function release(finished: boolean) {
  const done = settle;
  settle = undefined;
  done?.(finished);
}

/** Stops the recording that is playing. */
export function stopSound() {
  turn++;
  player?.pause();
  release(false);
  if (now) show(null);
}

/**
 * Says a text of the course. The promise becomes true when it has been said to the end, and false when it was
 * stopped, could not be fetched, or the browser wants a tap first.
 */
export async function say(text: string, variety: Variety, slow = false): Promise<boolean> {
  const mine = ++turn;
  release(false);
  player ??= new Audio();
  const audio = player;
  audio.pause();
  const path = clipPath(text, variety);
  let address = ready.get(path);
  if (!address) {
    show({ text, slow, status: "loading" });
    if (!started) {
      audio.src = silence();
      audio.play().then(
        () => (started = true),
        () => {},
      );
    }
    try {
      address = await load(path);
    } catch {
      if (mine === turn) show({ text, slow, status: "failed" });
      return false;
    }
    if (mine !== turn) return false;
  }
  return new Promise((resolve) => {
    settle = resolve;
    const end = (finished: boolean, failed = false) => {
      if (mine !== turn) return;
      show(failed ? { text, slow, status: "failed" } : null);
      release(finished);
    };
    audio.onended = () => end(true);
    audio.onerror = () => end(false, true);
    audio.src = address;
    // Set after the address, which puts the speed back to normal. The pitch stays the same (the browser's default).
    audio.playbackRate = slow ? SLOW : 1;
    show({ text, slow, status: "playing" });
    audio.play().then(
      () => (started = true),
      () => end(false),
    );
  });
}

/** The recording that is loading, playing or could not play, or null. */
export const useNowPlaying = () =>
  useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );

// ---- Playing by itself -----------------------------------------------------------------------

const settingListeners = new Set<() => void>();
const readAuto = () => readString(storageKeys.sound) !== "off";

/** Whether lessons play a sentence by themselves after an answer. The speaker buttons work either way. */
export const useAutoSound = () =>
  useSyncExternalStore(
    (listener) => {
      settingListeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        settingListeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
    readAuto,
    () => true,
  );

export function setAutoSound(on: boolean) {
  writeString(storageKeys.sound, on ? "on" : "off");
  if (!on) stopSound();
  for (const listener of settingListeners) listener();
}

/** Whether a question's sentence has a recording: every question of the course does, AI-made and level-check ones not. */
export const isRecorded = (exercise: Exercise) => !/^(ai|place):/.test(exercise.id);
