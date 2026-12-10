const test = require('node:test');
const assert = require('node:assert/strict');
const { splitVoiceMilliseconds } = require('../src/services/tracking');

test('voice accounting carries milliseconds between heartbeat intervals', () => {
  const first = splitVoiceMilliseconds(45000, 0);
  assert.equal(first.minutes, 0);
  assert.equal(first.remainderMs, 45000);
  const second = splitVoiceMilliseconds(45000, first.remainderMs);
  assert.equal(second.minutes, 1);
  assert.equal(second.remainderMs, 30000);
});

test('voice accounting does not credit negative or invalid intervals', () => {
  assert.deepEqual(splitVoiceMilliseconds(-500, 0), { minutes: 0, remainderMs: 0 });
  assert.deepEqual(splitVoiceMilliseconds(NaN, NaN), { minutes: 0, remainderMs: 0 });
});
