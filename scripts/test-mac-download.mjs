import assert from 'node:assert/strict';
import { macChip, macDownloads } from '../components/mac-download.mjs';

function release(version) {
  return {
    draft: false, prerelease: false, tag_name: 'v' + version,
    assets: ['arm64', 'x86_64'].map(arch => ({
      name: `con-${version}-macos-${arch}.dmg`, state: 'uploaded', size: 123,
    })),
  };
}
for (const version of ['1.0.0', '1.0.2', '1.0.3', '1.0.4-beta.1', '1.0.4/evil']) {
  assert.equal(macDownloads(release(version)), null);
}
for (const version of ['1.0.4', '1.0.10', '1.1.0', '2.0.0']) {
  const valid = release(version);
  for (const arch of ['arm64', 'x86_64']) {
    assert.equal(macDownloads(valid)[arch],
      `https://github.com/nowledge-co/con-terminal/releases/download/v${version}/con-${version}-macos-${arch}.dmg`);
  }
  for (const override of [{draft: true}, {prerelease: true}, {assets: valid.assets.slice(1)}]) {
    assert.equal(macDownloads({...valid, ...override}), null);
  }
  valid.assets[0].state = 'starter';
  assert.equal(macDownloads(valid), null);
}
for (const [architecture, expected] of [['arm','arm64'], ['x86','x86_64'], ['',null]]) {
  assert.equal(await macChip({platform:'macOS', getHighEntropyValues: async () => ({architecture})}), expected);
}
assert.equal(await macChip(), null);
assert.equal(await macChip({platform:'macOS', getHighEntropyValues: async () => {throw Error()}}), null);
console.log('macOS download checks passed');
