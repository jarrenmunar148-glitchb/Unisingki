export const CLOUD_ARCHIVE_SYNC_TS_KEY = 'dolls_house_cloud_sync_at_v1';
export const CLOUD_ARCHIVE_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

export function shouldFetchCloudArchive(
  lastSyncedAtMs: number | null,
  hasCachedPhotos: boolean,
  nowMs = Date.now()
): boolean {
  if (!hasCachedPhotos || lastSyncedAtMs === null || !Number.isFinite(lastSyncedAtMs)) {
    return true;
  }
  const ageMs = nowMs - lastSyncedAtMs;
  if (ageMs < 0) return false;
  return ageMs >= CLOUD_ARCHIVE_CACHE_TTL_MS;
}

export function isFirestoreQuotaError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  const message =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error ?? '').toLowerCase();

  return (
    code.includes('resource-exhausted') ||
    message.includes('quota exceeded') ||
    message.includes('quota limit exceeded') ||
    message.includes('resource-exhausted')
  );
}

export function readCloudSyncTimestamp(): number | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CLOUD_ARCHIVE_SYNC_TS_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function writeCloudSyncTimestamp(nowMs = Date.now()): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CLOUD_ARCHIVE_SYNC_TS_KEY, String(nowMs));
  } catch {
    // Ignore storage quota errors
  }
}
