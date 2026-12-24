const SPEED_KEY = 'jsr_user_playback_speed';
const BG_VOLUME_KEY = 'jsr_user_bg_volume';
const CACHED_SONGS_KEY = 'jsr_played_songs_v1';

export const PLAYBACK_SPEEDS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0] as const;

export function getPlaybackSpeed(): number {
  try {
    const raw = localStorage.getItem(SPEED_KEY);
    if (!raw) return 1.0;
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1.0;
  } catch {
    return 1.0;
  }
}

export function setPlaybackSpeed(speed: number): void {
  try {
    localStorage.setItem(SPEED_KEY, String(speed));
  } catch {
    // ignore storage quota / privacy errors
  }
}

export function getBgVolume(): number {
  try {
    const raw = localStorage.getItem(BG_VOLUME_KEY);
    if (!raw) return 1.0;
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 1.0;
  } catch {
    return 1.0;
  }
}

export function setBgVolume(volume: number): void {
  try {
    localStorage.setItem(BG_VOLUME_KEY, String(volume));
  } catch {
    // ignore storage quota / privacy errors
  }
}

export function nextBgVolume(current: number): number {
  if (current >= 1.9) return 0.0;
  if (current <= 0.05) return 0.4;
  if (current >= 0.35 && current <= 0.55) return 0.7;
  if (current >= 0.65 && current <= 0.85) return 1.0;
  if (current >= 0.95 && current <= 1.2) return 1.5;
  if (current >= 1.4 && current <= 1.7) return 2.0;
  return 1.0;
}

export function markSongCached(songId: string): void {
  try {
    const list = getCachedSongIds();
    if (!list.includes(songId)) {
      list.push(songId);
      localStorage.setItem(CACHED_SONGS_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore
  }
}

export function getCachedSongIds(): string[] {
  try {
    const raw = localStorage.getItem(CACHED_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function getBrowserStorageEstimate(): Promise<string> {
  try {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const est = await navigator.storage.estimate();
      const mb = (est.usage ?? 0) / (1024 * 1024);
      return `${mb.toFixed(1)} MB`;
    }
  } catch {
    // ignore
  }
  return 'Browser managed';
}
