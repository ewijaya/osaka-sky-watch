import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/flights.js';

async function request(t, primary, backup) {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async url => {
    const host = new URL(url).hostname;
    if (host === 'suite.skywayz.id') return Response.json([]);
    requests.push(host);
    const data = host === 'opendata.adsb.fi' ? primary : backup;
    if (typeof data === 'number') return new Response(null, { status: data });
    return Response.json(data);
  });
  const response = {
    requests,
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; }
  };
  await handler({ method: 'GET' }, response);
  return response;
}

test('returns observed positions and preserves zero speed, heading and vertical rate', async t => {
  const now = Math.floor(Date.now() / 1000);
  const { code, body, requests } = await request(t, {
    now: now * 1000,
    ac: [
      { hex: 'ABC123', lat: 34.4, lon: 135.2, alt_baro: 'ground', gs: 0, track: 0,
        baro_rate: 0, seen_pos: 12, seen: 4 },
      { hex: 'missing', lat: null, lon: null }
    ]
  });
  assert.equal(code, 200);
  assert.deepEqual(requests, ['opendata.adsb.fi']);
  assert.equal(body.source, 'adsb.fi');
  assert.equal(body.states.length, 1);
  assert.deepEqual(body.states[0].slice(3, 12), [now - 12, now - 4, 135.2, 34.4, 0, true, 0, 0, 0]);
});

test('empty skies are a valid live result', async t => {
  const { body, requests } = await request(t, { now: Date.now(), ac: [] });
  assert.deepEqual(body.states, []);
  assert.equal(requests.length, 1);
});

test('falls back to the other feed on an HTTP failure', async t => {
  const { body, requests } = await request(t, 403, { now: Date.now(), ac: [
    { hex: '123abc', lat: 34.6, lon: 135.33, true_heading: 170 }
  ] });
  assert.deepEqual(requests, ['opendata.adsb.fi', 'api.adsb.lol']);
  assert.equal(body.source, 'adsb.lol');
  assert.equal(body.states[0][10], 170);
});

test('old or broken feeds return an outage without simulated aircraft', async t => {
  const { code, body, headers } = await request(t, { now: Date.now() - 90000, ac: [] }, 429);
  assert.equal(code, 503);
  assert.equal(headers['Cache-Control'], 'no-store');
  assert.equal(body.states, undefined);
});
