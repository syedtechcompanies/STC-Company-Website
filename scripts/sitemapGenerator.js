import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.SITE_URL || 'https://www.syedtechcompanies.com';
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const OUTPUT_FILE = path.join(ROOT_DIR, 'public', 'sitemap.xml');

const escapeXml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

async function discoverStaticPaths() {
  const pathsFound = new Set(['/']);
  const routesFile = path.join(SRC_DIR, 'routes', 'AppRoutes.jsx');
  const source = await readFile(routesFile, 'utf8');

  for (const match of source.matchAll(/<Route\b[^>]*\bpath=["']([^"']+)["']/g)) {
    const routePath = match[1];
    if (
      routePath !== '*' &&
      routePath !== '/projectlayout' &&
      !routePath.includes('*') &&
      !routePath.includes(':')
    ) {
      pathsFound.add(routePath);
    }
  }

  return [...pathsFound].sort((a, b) => a.localeCompare(b));
}

const staticPaths = await discoverStaticPaths();
const today = new Date().toISOString().split('T')[0];

const getPriority = (routePath) => {
  if (routePath === '/') return '1.0';
  if (routePath === '/services' || routePath.startsWith('/services/')) return '0.9';
  if (routePath === '/about') return '0.8';
  return '0.7';
};

const urls = staticPaths.map((routePath) => `  <url>
    <loc>${escapeXml(`${BASE_URL.replace(/\/$/, '')}${routePath}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${routePath === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${getPriority(routePath)}</priority>
  </url>`).join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

await mkdir(path.join(ROOT_DIR, 'public'), { recursive: true });
await writeFile(OUTPUT_FILE, sitemap, 'utf8');

console.log(`Sitemap generated at public/sitemap.xml with ${staticPaths.length} discovered paths.`);
