import { createHash } from 'node:crypto';

export const digest = text => createHash('sha256').update(text).digest('hex');

export async function resolveRevision(repo, ref, request = fetch) {
  const immutable = /^[0-9a-f]{40}$/;
  if (immutable.test(ref)) return ref;
  const url = `https://api.github.com/repos/${repo}/commits/${encodeURIComponent(ref)}`;
  const response = await request(url, {
    signal: AbortSignal.timeout(15000),
    headers: { Accept: 'application/vnd.github.sha', 'Cache-Control': 'no-cache', 'User-Agent': 'con-website-docs-build' },
  });
  if (!response.ok) throw new Error(`Cannot resolve docs revision (${response.status})`);
  const sha = (await response.text()).trim();
  if (!immutable.test(sha)) throw new Error('Invalid docs revision');
  return sha;
}

export async function verifyRevision(repo, ref, initial, request) {
  if (initial !== await resolveRevision(repo, ref, request)) {
    throw new Error('Docs source advanced during build. Rebuild from the newer revision.');
  }
}
