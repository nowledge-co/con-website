// The 1.0.0 and 1.0.2 disk images can lose their resource seal in Finder.
export function macDownloads(release) {
  if (release?.draft !== false || release.prerelease !== false || !Array.isArray(release.assets)) return null;
  const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(release.tag_name);
  if (!match) return null;
  const [major, minor, patch] = match.slice(1).map(Number);
  if (major < 1 || (major === 1 && minor === 0 && patch < 4)) return null;
  const version = match[0].slice(1);
  const links = {};
  for (const arch of ['arm64', 'x86_64']) {
    const name = `con-${version}-macos-${arch}.dmg`;
    if (!release.assets.some(a => a.name === name && a.state === 'uploaded' && a.size > 0)) return null;
    links[arch] = `https://github.com/nowledge-co/con-terminal/releases/download/v${version}/${name}`;
  }
  return links;
}

export async function macChip(hints) {
  // Safari reports MacIntel on both architectures.
  if (hints?.platform !== 'macOS') return null;
  try {
    const { architecture } = await hints.getHighEntropyValues(['architecture']);
    return ({ arm: 'arm64', x86: 'x86_64' })[architecture] || null;
  } catch {
    return null;
  }
}
