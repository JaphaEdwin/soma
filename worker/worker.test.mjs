import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './brainy-worker.js';

test('rejects non-POST requests and malformed bodies', async () => {
  const env = { ALLOW_ORIGIN: 'https://example.github.io' };
  const get = await worker.fetch(new Request('https://worker.example/'), env);
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('Access-Control-Allow-Origin'), env.ALLOW_ORIGIN);

  const bad = await worker.fetch(new Request('https://worker.example/', {
    method: 'POST', body: 'null', headers: { 'Content-Type': 'application/json' }
  }), env);
  assert.equal(bad.status, 400);
});

test('filters blocked topics without calling the provider', async () => {
  const oldFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('provider should not be called'); };
  try {
    const response = await worker.fetch(new Request('https://worker.example/', {
      method: 'POST',
      body: JSON.stringify({ user: 'Tell me about a weapon' }),
      headers: { 'Content-Type': 'application/json' }
    }), {});
    assert.equal(response.status, 200);
    assert.match((await response.json()).text, /learning challenge/);
  } finally {
    globalThis.fetch = oldFetch;
  }
});

test('passes a normal request to Gemini and returns its text', async () => {
  const oldFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async (url, options) => {
    called = true;
    assert.match(url, /generativelanguage\.googleapis\.com/);
    assert.equal(options.headers['x-goog-api-key'], 'test-key');
    const payload = JSON.parse(options.body);
    assert.equal(payload.contents[0].parts[0].text, 'What is 2 + 2?');
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Four.' }] } }] }), {
      status: 200, headers: { 'Content-Type': 'application/json' }
    });
  };
  try {
    const response = await worker.fetch(new Request('https://worker.example/', {
      method: 'POST',
      body: JSON.stringify({ system: 'Teach maths.', user: 'What is 2 + 2?', max: 100 }),
      headers: { 'Content-Type': 'application/json' }
    }), { GEMINI_KEY: 'test-key' });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).text, 'Four.');
    assert.equal(called, true);
  } finally {
    globalThis.fetch = oldFetch;
  }
});
