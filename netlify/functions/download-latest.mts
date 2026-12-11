// The homepage Download button (src/components/MainTabs.tsx) and /latest (a
// redirect in netlify.toml) both land here. It answers with a 302 to the latest
// vaultcms release zip on GitHub.
//
// A standalone Netlify Function rather than an Astro on-demand route, for the same
// reason as vaultcms-release.mts: the Astro adapter it replaced also ran every 404.

const RELEASES_URL = 'https://github.com/davidvkimball/vaultcms/releases/latest';

// Netlify's CDN keeps the redirect for an hour, so repeat downloads are served
// from the cache instead of running this function and asking GitHub each time
// (60 unauthenticated requests an hour per IP). A failed lookup falls back to the
// releases page and is cached for only five minutes.
function redirect(location: string, ok: boolean) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      'Cache-Control': ok ? 'public, max-age=3600' : 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${ok ? 3600 : 300}, stale-while-revalidate=86400`,
    },
  });
}

export default async () => {
  try {
    const res = await fetch('https://api.github.com/repos/davidvkimball/vaultcms/releases/latest', {
      headers: { 'User-Agent': 'vaultcms-website', Accept: 'application/vnd.github.v3+json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const data = await res.json();
    if (typeof data.tag_name !== 'string' || !data.tag_name) throw new Error('No tag_name');
    const zipAsset = data.assets?.find((a: { name: string }) => a.name === 'vaultcms.zip');
    const url = zipAsset?.browser_download_url || `https://github.com/davidvkimball/vaultcms/archive/refs/tags/${data.tag_name}.zip`;
    return redirect(url, true);
  } catch {
    return redirect(RELEASES_URL, false);
  }
};

export const config = { path: '/api/download-latest' };
