import { MUSIC_FILES, SOUND_FILES } from "./data/audio";
import { debugBridge } from "./debug";
import { session } from "./session";

/**
 * Music and sounds. What plays, and when, follows upstream's MusicPlayerState (tuxemon/audio.py).
 * This state is right also while the browser blocks sound or a file is missing.
 */

const SETTINGS_KEY = "arithmon_audio";
const FADE_S = 1;
/** A sound that loads later than this would no longer fit what is on screen. */
const LATE_MS = 1000;
/** Decoded tunes are large. Two are enough to go back to the map's tune after a battle. */
const TUNES_KEPT = 3;

export interface AudioSettings {
  /** 0 to 100, as in upstream's options. */
  musicVolume: number;
  soundVolume: number;
  musicMuted: boolean;
}
const DEFAULTS: AudioSettings = { musicVolume: 50, soundVolume: 20, musicMuted: false };

/** Upstream's level for battles is 1, whatever the options say. For the rest it is the option. */
export type AudioLevel = "normal" | "battle";

interface Tune {
  slug: string;
  level: AudioLevel;
  /** Fades the tune in and out. */
  fade?: GainNode;
  /** Follows the volume and mute options. */
  volume?: GainNode;
  source?: AudioBufferSourceNode;
  startsAt?: number;
}

let tune: Tune | null = null;
/** The tune that still fades out. */
let fading: Tune | null = null;
let previousSlug: string | null = null;
let context: AudioContext | null = null;
/** Time on the audio clock when the last tune has faded out. Tunes never overlap. */
let quietAt = 0;
const buffers = new Map<string, Promise<AudioBuffer | null>>();
export const audioSettings: AudioSettings = loadSettings();

function loadSettings(): AudioSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}") as Partial<AudioSettings>;
    return {
      musicVolume: toVolume(saved.musicVolume, DEFAULTS.musicVolume),
      soundVolume: toVolume(saved.soundVolume, DEFAULTS.soundVolume),
      musicMuted: saved.musicMuted === true,
    };
  } catch {
    return { ...DEFAULTS }; // No storage, or not our JSON.
  }
}

function toVolume(value: unknown, fallback: number): number {
  return typeof value === "number" && value >= 0 && value <= 100 ? value : fallback;
}

export function changeAudioSettings(change: Partial<AudioSettings>): void {
  Object.assign(audioSettings, change);
  for (const heard of [tune, fading]) {
    if (heard?.volume) heard.volume.gain.value = musicGain(heard.level);
  }
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(audioSettings));
  } catch {
    // The change still counts until the page closes.
  }
}

/** At the default options this gives upstream's levels. Unlike upstream, battles follow the options too. */
function gainFor(level: AudioLevel, volume: number, standard: number): number {
  return level === "battle" ? Math.min(1, volume / standard) : volume / 100;
}

function musicGain(level: AudioLevel): number {
  if (audioSettings.musicMuted) return 0;
  return gainFor(level, audioSettings.musicVolume, DEFAULTS.musicVolume);
}

/** Loops a tune until another one starts. Does nothing if it already plays. */
export function playMusic(
  slug: string,
  { level = "normal", fadePrevious = false }: { level?: AudioLevel; fadePrevious?: boolean } = {},
): void {
  const isPlaying = tune?.slug === slug;
  session.musicPlaying = slug;
  if (isPlaying) return;
  if (tune) endTune(tune, fadePrevious);
  previousSlug = tune?.slug ?? null;
  tune = { slug, level };
  debugBridge.emit("music_started", { music: slug, level, hasFile: !!MUSIC_FILES[slug] });
  void startTune(tune);
}

export function stopMusic(): void {
  if (!tune) return;
  debugBridge.emit("music_stopped", { music: tune.slug });
  endTune(tune, true);
  tune = null;
  session.musicPlaying = null;
}

/** For a load, as upstream: silence at once. The loaded map then starts its own tune, if it has one. */
export function cutMusic(): void {
  for (const heard of [tune, fading]) heard?.source?.stop();
  if (tune) debugBridge.emit("music_stopped", { music: tune.slug });
  tune = null;
  fading = null;
  quietAt = 0;
  session.musicPlaying = null;
}

/** The tune stands still until `resumeMusic`, and then goes on from the same place. */
export function pauseMusic(): void {
  if (tune?.source) tune.source.playbackRate.value = 0;
}

export function resumeMusic(): void {
  if (tune?.source) tune.source.playbackRate.value = 1;
}

/** What upstream does as a battle closes: the tune before the last change plays again. */
export function resumePreviousMusic(): void {
  if (previousSlug) playMusic(previousSlug);
  previousSlug = null;
}

async function startTune(next: Tune): Promise<void> {
  const file = MUSIC_FILES[next.slug];
  if (!context || !file) return;
  const buffer = await loadBuffer(context, file);
  if (!buffer || tune !== next || next.source) return;
  const at = Math.max(quietAt, context.currentTime);
  next.volume = context.createGain();
  next.volume.gain.value = musicGain(next.level);
  next.volume.connect(context.destination);
  next.fade = context.createGain();
  next.fade.gain.setValueAtTime(0, at);
  next.fade.gain.linearRampToValueAtTime(1, at + FADE_S);
  next.fade.connect(next.volume);
  next.source = context.createBufferSource();
  next.source.buffer = buffer;
  next.source.loop = true;
  next.source.connect(next.fade);
  next.source.start(at);
  next.startsAt = at;
}

function endTune(old: Tune, fades: boolean): void {
  if (!context || !old.source || !old.fade || old.startsAt === undefined) return;
  const now = context.currentTime;
  if (!fades || old.startsAt >= now) {
    old.source.stop();
    return;
  }
  const gain = Math.min(1, (now - old.startsAt) / FADE_S);
  old.fade.gain.cancelScheduledValues(now);
  old.fade.gain.setValueAtTime(gain, now);
  old.fade.gain.linearRampToValueAtTime(0, now + FADE_S);
  quietAt = now + FADE_S;
  old.source.stop(quietAt);
  fading = old;
}

/** Plays a sound once. Before the first key press or click the browser allows none, so it is dropped. */
export function playSound(slug: string, level: AudioLevel = "normal"): void {
  const file = SOUND_FILES[slug];
  debugBridge.emit("sound_played", { sound: slug, level, hasFile: !!file });
  if (context && file) void startSound(context, file, level);
}

type Keys = Record<string, { isDown: boolean }>;
const MOVE_KEYS = ["up", "down", "left", "right"];
const CONFIRM_KEYS = ["confirm", "confirmZ", "confirmEnter"];

/** Call once per update of a menu, before it stores which keys were down. */
export function playMenuSound(
  keys: Keys,
  wasDown: Record<string, boolean>,
  sounding = [...MOVE_KEYS, ...CONFIRM_KEYS],
): void {
  if (sounding.some((k) => keys[k]?.isDown && !wasDown[k])) playSound("sound_menu_select");
}

/** Upstream's world menu is silent when you confirm. */
export function playMenuMoveSound(keys: Keys, wasDown: Record<string, boolean>): void {
  playMenuSound(keys, wasDown, MOVE_KEYS);
}

async function startSound(ctx: AudioContext, file: string, level: AudioLevel): Promise<void> {
  const askedAt = performance.now();
  const buffer = await loadBuffer(ctx, file);
  if (!buffer || performance.now() - askedAt > LATE_MS) return;
  const volume = ctx.createGain();
  volume.gain.value = gainFor(level, audioSettings.soundVolume, DEFAULTS.soundVolume);
  volume.connect(ctx.destination);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(volume);
  source.start();
}

/** null if the file cannot be loaded. A later call tries again. */
function loadBuffer(ctx: AudioContext, file: string): Promise<AudioBuffer | null> {
  const loading = buffers.get(file) ?? fetchBuffer(ctx, file);
  // Put it last, so that the first tune in the map is the one not used for longest.
  buffers.delete(file);
  buffers.set(file, loading);
  const tunes = [...buffers.keys()].filter((f) => f.startsWith("music/"));
  if (tunes.length > TUNES_KEPT) buffers.delete(tunes[0]);
  return loading;
}

async function fetchBuffer(ctx: AudioContext, file: string): Promise<AudioBuffer | null> {
  try {
    const response = await fetch(`assets/audio/${file}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await ctx.decodeAudioData(await response.arrayBuffer());
  } catch (error) {
    console.warn(`No sound from ${file}:`, error);
    buffers.delete(file);
    return null;
  }
}

/** Waits for the key press or click that browsers want before sound, then starts the current tune. */
export function unlockAudioOnInput(): void {
  const events = ["keydown", "pointerdown"] as const;
  const unlock = () => {
    if (!context) {
      try {
        context = new AudioContext();
      } catch (error) {
        console.warn("This browser has no sound:", error);
        for (const type of events) window.removeEventListener(type, unlock, true);
        return;
      }
      context.onstatechange = () => debugBridge.emit("audio_state", { state: context?.state });
      if (tune) void startTune(tune);
    }
    // Some keys, such as Escape, do not count for the browser. Then the next one tries again.
    if (context.state !== "running") context.resume().catch(() => {});
  };
  for (const type of events) window.addEventListener(type, unlock, true);
  document.addEventListener("visibilitychange", () => {
    if (!context) return;
    const change = document.hidden ? context.suspend() : context.resume();
    change.catch(() => {});
  });
}

/** For QA: what plays, and if the browser lets it out. */
export function getAudioState(): Record<string, unknown> {
  return {
    music: tune?.slug ?? null,
    level: tune?.level ?? null,
    gain: tune ? musicGain(tune.level) : 0,
    isSounding: !!tune?.source && context?.state === "running",
    startsIn: tune?.startsAt === undefined ? null : tune.startsAt - (context?.currentTime ?? 0),
    context: context?.state ?? "locked",
    settings: { ...audioSettings },
  };
}
