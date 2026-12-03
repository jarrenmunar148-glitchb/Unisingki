import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLOUD_ARCHIVE_CACHE_TTL_MS,
  isFirestoreQuotaError,
  shouldFetchCloudArchive,
} from './archiveCache';

test('shouldFetchCloudArchive fetches when cache is empty or stale and skips when fresh', () => {
  const now = 1_700_000_000_000;

  assert.equal(shouldFetchCloudArchive(null, false, now), true);
  assert.equal(shouldFetchCloudArchive(now - 1000, false, now), true);
  assert.equal(shouldFetchCloudArchive(null, true, now), true);
  assert.equal(
    shouldFetchCloudArchive(now - 60_000, true, now),
    false
  );
  assert.equal(
    shouldFetchCloudArchive(now - CLOUD_ARCHIVE_CACHE_TTL_MS + 1000, true, now),
    false
  );
  assert.equal(
    shouldFetchCloudArchive(now - CLOUD_ARCHIVE_CACHE_TTL_MS, true, now),
    true
  );
});

test('isFirestoreQuotaError identifies resource-exhausted and daily quota messages', () => {
  assert.equal(
    isFirestoreQuotaError(
      new Error("Quota exceeded for quota metric 'Free daily read units per project'")
    ),
    true
  );
  assert.equal(
    isFirestoreQuotaError({ code: 'resource-exhausted', message: 'Limit' }),
    true
  );
  assert.equal(
    isFirestoreQuotaError(new Error('Missing or insufficient permissions')),
    false
  );
});
