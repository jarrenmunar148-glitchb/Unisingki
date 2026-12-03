import { parseShareStateFromUrl } from './shareArchive';

export type EntrancePhase = 'idle' | 'spinning' | 'entered';

export const ENTRANCE_SPIN_DURATION_MS = 6000;
export const ENTRANCE_REDUCED_DURATION_MS = 120;
export const DOLL_ENTRANCE_AUDIO_URL = '/assets/doll-musicbox.mp3';
export const MAIN_AMBIENT_AUDIO_URL = '/assets/main-ambient.mp3';
export const MAIN_AMBIENT_VOLUME = 0.22;

export function shouldSkipEntrance(href: string): boolean {
  try {
    const url = new URL(href);
    if (url.searchParams.get('autostart') === '1') {
      return true;
    }
    const shareState = parseShareStateFromUrl(href);
    if (
      shareState.stage !== 'home' ||
      Boolean(shareState.characterId) ||
      (shareState.category && shareState.category !== 'all') ||
      Boolean(shareState.searchQuery) ||
      shareState.rosterView === 'table'
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function getInitialEntrancePhase(href: string): EntrancePhase {
  return shouldSkipEntrance(href) ? 'entered' : 'idle';
}

export function getEntranceSpinDuration(prefersReducedMotion: boolean): number {
  return prefersReducedMotion
    ? ENTRANCE_REDUCED_DURATION_MS
    : ENTRANCE_SPIN_DURATION_MS;
}
