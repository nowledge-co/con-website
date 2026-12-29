import assert from 'node:assert/strict';
import { resolveRevision, verifyRevision } from './docs-source.mjs';

const sha = 'a'.repeat(40);
const reply = value => async () => new Response(value);
assert.equal(await resolveRevision('repo', sha, assert.fail), sha);
assert.equal(await resolveRevision('repo', 'main', reply(sha)), sha);
await assert.rejects(resolveRevision('repo', 'main', reply('main')), /Invalid/);
await assert.rejects(resolveRevision('repo', 'main', async () => new Response('', {status: 403})), /403/);
await assert.rejects(verifyRevision('repo', 'main', sha, reply('b'.repeat(40))), /advanced/);
