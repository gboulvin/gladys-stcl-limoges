import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDepartures, fetchDepartures } from '../src/stcl.js';

import { DOCUMENT, NOW } from './fixtures.js';

test('parseDepartures sorts soonest first, flags realtime and skips timeless visits', () => {
  const result = parseDepartures(DOCUMENT, NOW);
  assert.deepEqual(
    result.map((d) => [d.line, d.destination, d.minutes, d.realtime]),
    [
      ['2', 'Centre', 3, true],
      ['4', 'Gare', 12, true],
      ['7', 'Zoo', 30, false],
    ],
  );
});

test('parseDepartures tolerates an empty or unknown document', () => {
  assert.deepEqual(parseDepartures({}, NOW), []);
  assert.deepEqual(parseDepartures(undefined, NOW), []);
});

test('fetchDepartures asks for the stop and parses the answer, without the network', async () => {
  let requested;
  const fetchImpl = async (url) => {
    requested = url;
    return { ok: true, json: async () => DOCUMENT };
  };
  const result = await fetchDepartures(
    { feed_url: 'https://example.test/sm', stop_ref: 'STOP:1' },
    { fetchImpl, now: NOW },
  );
  assert.equal(requested.searchParams.get('MonitoringRef'), 'STOP:1');
  assert.equal(result.length, 3);
});

test('fetchDepartures refuses http and HTTP errors', async () => {
  await assert.rejects(
    fetchDepartures({ feed_url: 'http://example.test', stop_ref: 'x' }),
    /https/,
  );
  await assert.rejects(
    fetchDepartures(
      { feed_url: 'https://example.test', stop_ref: 'x' },
      { fetchImpl: async () => ({ ok: false, status: 503 }) },
    ),
    /503/,
  );
});
