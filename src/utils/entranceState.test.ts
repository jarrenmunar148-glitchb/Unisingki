import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENTRANCE_REDUCED_DURATION_MS,
  ENTRANCE_SPIN_DURATION_MS,
  MAIN_AMBIENT_AUDIO_URL,
  MAIN_AMBIENT_VOLUME,
  getEntranceSpinDuration,
  getInitialEntrancePhase,
  shouldSkipEntrance,
} from './entranceState';

test('shows entrance screen on clean root URL', () => {
  assert.equal(shouldSkipEntrance('http://localhost:3000/'), false);
  assert.equal(getInitialEntrancePhase('https://example.vercel.app/'), 'idle');
});

test('skips entrance when autostart=1 query parameter is present', () => {
  assert.equal(shouldSkipEntrance('http://localhost:3000/?autostart=1'), true);
  assert.equal(
    getInitialEntrancePhase('http://localhost:3000/?autostart=1'),
    'entered'
  );
});

test('skips entrance for shared deep links targeting a stage or character', () => {
  assert.equal(
    shouldSkipEntrance('http://localhost:3000/?stage=characters#characters'),
    true
  );
  assert.equal(
    shouldSkipEntrance('http://localhost:3000/?character=nora-helmer'),
    true
  );
  assert.equal(
    shouldSkipEntrance('http://localhost:3000/?category=household'),
    true
  );
});

test('returns standard spin duration (6000ms) or reduced duration for prefers-reduced-motion', () => {
  assert.equal(ENTRANCE_SPIN_DURATION_MS, 6000);
  assert.equal(getEntranceSpinDuration(false), 6000);
  assert.equal(getEntranceSpinDuration(true), ENTRANCE_REDUCED_DURATION_MS);
});

test('configures infinite main ambient track at a gentle audible volume', () => {
  assert.equal(MAIN_AMBIENT_AUDIO_URL, '/assets/main-ambient.mp3');
  assert.ok(MAIN_AMBIENT_VOLUME > 0 && MAIN_AMBIENT_VOLUME <= 0.3);
});
