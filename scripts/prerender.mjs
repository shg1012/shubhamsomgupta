import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectRoot, 'dist');
const serverBuildDir = path.join(projectRoot, '.prerender');
const { render, seoRoutes } = await import(path.join(serverBuildDir, 'entry-server.js'));
const template = await readFile(path.join(distDir, 'index.html'), 'utf8');

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function absoluteUrl(value) {
  return value.startsWith('http')
    ? value
    : `https://www.shubhamxdesign.in${value.startsWith('/') ? value : `/${value}`}`;
}

function seoHead(route) {
  const canonical = absoluteUrl(route.path);
  const image = absoluteUrl(route.image);
  const structuredData = JSON.stringify(route.structuredData).replaceAll('<', '\\u003c');

  return `<!-- SEO_HEAD_START -->
    <meta name="description" content="${escapeHtml(route.description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:site_name" content="Shubham X Design" />
    <meta property="og:type" content="${route.ogType}" />
    <meta property="og:title" content="${escapeHtml(route.title)}" />
    <meta property="og:description" content="${escapeHtml(route.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="${escapeHtml(`${route.title} preview`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(route.title)}" />
    <meta name="twitter:description" content="${escapeHtml(route.description)}" />
    <meta name="twitter:image" content="${image}" />
    <script type="application/ld+json" data-site-structured-data>${structuredData}</script>
    <!-- SEO_HEAD_END -->`;
}

function routeOutputPath(routePath) {
  if (routePath === '/') return path.join(distDir, 'index.html');
  return path.join(distDir, routePath.replace(/^\//, ''), 'index.html');
}

const sitemapEntries = [];

for (const route of seoRoutes) {
  const appHtml = await render(route.path);
  const html = template
    .replace(/<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/, seoHead(route))
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  const outputPath = routeOutputPath(route.path);

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html);
  sitemapEntries.push(`  <url><loc>${absoluteUrl(route.path)}</loc></url>`);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.join('\n')}
</urlset>
`;

await writeFile(path.join(distDir, 'sitemap.xml'), sitemap);
await writeFile(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: https://www.shubhamxdesign.in/sitemap.xml\n`,
);
await writeFile(path.join(distDir, 'CNAME'), 'www.shubhamxdesign.in\n');
await rm(serverBuildDir, { recursive: true, force: true });

console.log(`Prerendered ${seoRoutes.length} crawlable routes.`);
