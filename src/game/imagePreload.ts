// Shared image preloader: fetches (and optionally decodes) pictures ahead of time so a map
// switch or a room switch shows them at once instead of stalling on download + decode.
// One idle queue serves the whole game, so background and furniture preloads never pile up
// on each other and never compete with what is on screen right now.

// Loaded = in the browser's cache. Decoded = pixels ready to paint at once.
const loadedSrcs = new Set<string>();
const decodedSrcs = new Set<string>();
const pendingLoads = new Map<string, Promise<void>>();
const pendingKey = (src: string, decode: boolean) => (decode ? `d:${src}` : `l:${src}`);
const isDone = (src: string, decode: boolean) => (decode ? decodedSrcs.has(src) : loadedSrcs.has(src));
// Decoded pictures kept alive so the browser can reuse their pixels. Capped, oldest first out.
const MAX_HELD = 48;
const heldImages = new Map<string, HTMLImageElement>();

function hold(src: string, img: HTMLImageElement) {
  heldImages.delete(src);
  heldImages.set(src, img);
  while (heldImages.size > MAX_HELD) {
    const oldest = heldImages.keys().next().value as string | undefined;
    if (oldest === undefined) break;
    heldImages.delete(oldest);
  }
}

/** True once the picture is downloaded and decoded, so it can be shown without a stall. */
export function isImageReady(src: string): boolean {
  return decodedSrcs.has(src);
}

/** Loads one picture; with decode it is also decoded off the main thread. Never rejects. */
export function preloadImage(src: string, decode = true): Promise<void> {
  if (!src || isDone(src, decode)) return Promise.resolve();
  const key = pendingKey(src, decode);
  const existing = pendingLoads.get(key);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    const finish = () => {
      loadedSrcs.add(src);
      if (decode) {
        decodedSrcs.add(src);
        hold(src, img);
      }
      pendingLoads.delete(key);
      resolve();
    };
    img.onload = () => {
      if (decode && typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };
    img.onerror = () => {
      pendingLoads.delete(key);
      resolve();
    };
    img.src = src;
  });

  pendingLoads.set(key, promise);
  return promise;
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
};

interface QueueEntry {
  src: string;
  decode: boolean;
}

// Lower number = sooner. Each caller owns a "lane" so it can replace its own wishes
// (e.g. the backdrop re-prioritises on a map switch) without dropping other lanes.
const lanes = new Map<string, { priority: number; entries: QueueEntry[] }>();
const CONCURRENCY = 2;
let running = 0;
let scheduled = false;

function nextEntry(): QueueEntry | null {
  const ordered = [...lanes.values()].sort((a, b) => a.priority - b.priority);
  for (const lane of ordered) {
    while (lane.entries.length > 0) {
      const entry = lane.entries.shift()!;
      if (!isDone(entry.src, entry.decode) && !pendingLoads.has(pendingKey(entry.src, entry.decode))) {
        return entry;
      }
    }
  }
  return null;
}

function pump() {
  scheduled = false;
  while (running < CONCURRENCY) {
    const entry = nextEntry();
    if (!entry) return;
    running += 1;
    void preloadImage(entry.src, entry.decode).then(() => {
      running -= 1;
      schedulePump();
    });
  }
}

function schedulePump() {
  if (scheduled || typeof window === 'undefined') return;
  scheduled = true;
  const win = window as IdleWindow;
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(pump, { timeout: 600 });
  } else {
    window.setTimeout(pump, 120);
  }
}

/**
 * Replaces a lane's waiting list and lets the idle queue work through it, a couple of
 * pictures at a time. Pictures already loaded are skipped.
 */
export function queueIdlePreload(
  lane: string,
  srcs: string[],
  opts: { priority: number; decode?: boolean },
): void {
  const decode = opts.decode ?? true;
  const seen = new Set<string>();
  const entries: QueueEntry[] = [];
  for (const src of srcs) {
    if (!src || seen.has(src) || isDone(src, decode)) continue;
    seen.add(src);
    entries.push({ src, decode });
  }
  lanes.set(lane, { priority: opts.priority, entries });
  if (entries.length > 0) schedulePump();
}
