const releases = 'https://github.com/nowledge-co/con-terminal/releases';
const feed = 'https://raw.githubusercontent.com/nowledge-co/con-terminal/gh-pages/mobile/android.json';

module.exports = async function androidDownload(req, res) {
  if (req.method !== 'HEAD' && req.method !== 'GET') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  try {
    const response = await fetch(feed, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error('Android feed unavailable');
    const { versionCode } = await response.json();
    if (!Number.isSafeInteger(versionCode) || versionCode < 1 || versionCode > 2100000000) {
      throw new Error('Invalid Android build number');
    }
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return res.redirect(302, releases + '/download/android-build-' + versionCode + '/con-mobile.apk');
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.redirect(302, releases + '?q=android-build-');
  }
};
