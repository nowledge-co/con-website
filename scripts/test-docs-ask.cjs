const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/docs-ask.js');

test('Ask AI uses one free request and retains sources on provider failures', async t => {
  process.env.OPENROUTER_API_KEY = 'test';
  process.env.OPENROUTER_MODEL = 'paid/legacy';
  const calls = [];
  let response;
  t.mock.method(global, 'fetch', async (url, options) => {
    calls.push(JSON.parse(options.body));
    return response;
  });
  async function ask(stream) {
    let content = '';
    await handler({ method: 'POST', headers: {}, body: { question: 'How do I install con on macOS?', stream } },
      { setHeader() {}, write(text) { content += text; }, end(text) { content += text || ''; } });
    return content;
  }
  response = Response.json({ choices: [{ message: { content: 'Use Homebrew.' } }] });
  assert.equal(JSON.parse(await ask(false)).answer, 'Use Homebrew.');
  assert.match(JSON.stringify(calls[0].messages), /brew install/);
  response = Response.json({ error: { message: 'provider details' } }, { status: 429 });
  const fallback = JSON.parse(await ask(false));
  assert.match(fallback.answer, /unavailable/);
  assert.match(fallback.sources[0].url, /docs\/install/);
  response = new Response('data: {"error":{"message":"provider details"}}\n\n');
  const events = await ask(true);
  assert.match(events, /event: replace/);
  assert.match(events, /event: done/);
  assert.doesNotMatch(events, /provider details/);
  assert.deepEqual(calls.map(call => call.model), Array(3).fill('openrouter/free'));
});
