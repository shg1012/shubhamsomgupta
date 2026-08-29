import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectRoot, 'dist');
const sitemap = await readFile(path.join(distDir, 'sitemap.xml'), 'utf8');
const robots = await readFile(path.join(distDir, 'robots.txt'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>(https:\/\/www\.shubhamxdesign\.in[^<]+)<\/loc>/g)].map(
  (match) => match[1],
);

if (!robots.includes('Sitemap: https://www.shubhamxdesign.in/sitemap.xml')) {
  throw new Error('robots.txt must reference the canonical sitemap URL.');
}

if (urls.length === 0 || new Set(urls).size !== urls.length) {
  throw new Error('sitemap.xml must contain unique canonical URLs.');
}

for (const url of urls) {
  const pathname = new URL(url).pathname;
  const outputPath =
    pathname === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, pathname.replace(/^\//, ''), 'index.html');
  const html = await readFile(outputPath, 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1];
  const structuredData = html.match(
    /<script type="application\/ld\+json" data-site-structured-data>([\s\S]*?)<\/script>/i,
  )?.[1];

  if (canonical !== url) throw new Error(`${pathname}: canonical URL does not match sitemap.`);
  if (!title) throw new Error(`${pathname}: missing document title.`);
  if (!description) throw new Error(`${pathname}: missing meta description.`);
  if (!structuredData) throw new Error(`${pathname}: missing structured data.`);
  if (html.includes('href="#/')) throw new Error(`${pathname}: contains a legacy hash route.`);

  JSON.parse(structuredData);
}

console.log(`SEO validation passed for ${urls.length} prerendered routes.`);
