/** Fetches files and keeps them, so that a page that stays open does not mix two versions. */

const ATTEMPTS = 3;
const RETRY_MS = 500;
/** Give up on a file when nothing of it arrives for this long. A slow file is no problem. */
const STALL_MS = 6000;
/** Each stalled attempt takes long, and the player waits. */
const STALLED_ATTEMPTS = 2;

class StallError extends Error {}

/** By path. A file leaves when what it was for is made. */
const kept = new Map<string, Blob>();

export const isFileKept = (path: string) => kept.has(path);
export const dropFile = (path: string) => kept.delete(path);

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type Read<T> = (file: Blob) => Promise<T>;

/** Gets and reads a file, and keeps it. What fails, in either, is tried again. */
export async function loadFile<T>(path: string, read: Read<T>): Promise<T> {
  let failure: unknown;
  let stalls = 0;
  for (let attempt = 1; attempt <= ATTEMPTS && stalls < STALLED_ATTEMPTS; attempt++) {
    if (attempt > 1) await wait(RETRY_MS * (attempt - 1));
    try {
      // The browser can have kept a bad copy.
      return await tryFile(path, read, { cache: attempt > 1 ? "reload" : "default" });
    } catch (error) {
      failure = error;
      if (error instanceof StallError) stalls++;
    }
  }
  throw new Error(`${path} did not load: ${failure}`);
}

/** One attempt of `loadFile`. */
export async function tryFile<T>(path: string, read: Read<T>, options: RequestInit): Promise<T> {
  const file = kept.get(path) ?? (await fetchFile(path, options));
  kept.set(path, file);
  try {
    return await read(file);
  } catch (error) {
    kept.delete(path);
    throw error;
  }
}

async function fetchFile(path: string, options: RequestInit): Promise<Blob> {
  const stalled = new AbortController();
  const stop = () => stalled.abort(new StallError(`nothing arrived for ${STALL_MS / 1000} s`));
  let timer = setTimeout(stop, STALL_MS);
  // Not AbortSignal.any: tablets from before 2024 lack it.
  options.signal?.addEventListener("abort", () => stalled.abort(), { signal: stalled.signal });
  try {
    const response = await fetch(path, { ...options, signal: stalled.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const reader = response.body!.getReader();
    const parts: Uint8Array<ArrayBuffer>[] = [];
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      parts.push(part.value);
      clearTimeout(timer);
      timer = setTimeout(stop, STALL_MS);
    }
    return new Blob(parts);
  } finally {
    clearTimeout(timer);
  }
}
