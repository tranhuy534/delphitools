import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'https://hack.vn';
const TODAY = new Date().toISOString().split('T')[0];

/**
 * Parse tools.ts to extract tool data without importing TypeScript
 * Uses regex to find all tool objects in the toolCategories array
 */
function parseTools() {
  const toolsPath = path.join(ROOT, 'app/lib/tools.ts');
  const content = fs.readFileSync(toolsPath, 'utf8');

  const tools = [];
  
  // Match href: '/tools/...' patterns in the file
  // This regex finds tool objects with their href property
  const hrefRegex = /href:\s*['"](\/tools\/[^'"]+)['"]/g;
  let match;
  
  while ((match = hrefRegex.exec(content)) !== null) {
    const href = match[1];
    tools.push({ href });
  }
  
  // Also get editor and errata
  const editorMatch = content.match(/href:\s*['"](\/editor)['"]/);
  const errataMatch = content.match(/href:\s*['"](\/errata)['"]/);
  const workflowsMatch = content.match(/href:\s*['"](\/workflows)['"]/);
  const experimentsMatch = content.match(/href:\s*['"](\/experiments)['"]/);
  
  const specialTools = [];
  if (editorMatch) specialTools.push({ href: editorMatch[1], isSpecial: true });
  if (errataMatch) specialTools.push({ href: errataMatch[1], isSpecial: true });
  if (workflowsMatch) specialTools.push({ href: workflowsMatch[1], isSpecial: true, name: 'workflows' });
  if (experimentsMatch) specialTools.push({ href: experimentsMatch[1], isSpecial: true, name: 'experiments' });
  
  return { tools, specialTools };
}

/**
 * Escape XML special characters
 */
function escapeXml(str) {
  return str
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&apos;');
}

/**
 * Parse router.ts to extract static routes
 * Returns array of { path, priority, changefreq }
 */
function parseRouter() {
  const routerPath = path.join(ROOT, 'app/router.ts');
  const content = fs.readFileSync(routerPath, 'utf8');

  const routes = [];

  // Always include home page (not explicitly in router.ts but is the root)
  routes.push({ path: '/', priority: 1.0, changefreq: 'weekly' });

  // Match this.route('name') or this.route('name', { path: '/static' })
  const routeRegex = /this\.route\(['"]([^'"]+)['"](?:,\s*\{[^}]*path:\s*['"]([^'"]+)['"])?/g;
  let match;

  while ((match = routeRegex.exec(content)) !== null) {
    const name = match[1];
    const routePath = match[2] || '/' + name;

    // Skip dynamic routes (containing : or *)
    if (routePath.includes(':') || routePath.includes('*')) continue;

    // Skip not-found and errata (as per requirements)
    if (name === 'not-found' || name === 'errata') continue;

    // Skip /tools parent route (no index page, tools list is on home)
    if (routePath === '/tools') continue;

    let priority = 0.8;
    let changefreq = 'weekly';

    // Major pages get higher priority
    if (['/editor', '/workflows', '/experiments'].includes(routePath)) {
      priority = 0.9;
    }
    // Privacy is less frequent
    else if (routePath === '/privacy') {
      priority = 0.7;
      changefreq = 'monthly';
    }

    routes.push({ path: routePath, priority, changefreq });
  }

  return routes;
}

/**
 * Get all tool URLs from parsed tools data
 */
function getToolUrls() {
  const { tools, specialTools } = parseTools();
  const urls = [];

  for (const tool of tools) {
    const href = tool.href;
    if (!href) continue;

    urls.push({
      path: href,
      priority: 0.8,
      changefreq: 'weekly'
    });
  }

  // Add special entries
  for (const tool of specialTools) {
    const href = tool.href;
    if (!href) continue;

    let priority = 0.8;
    if (tool.name === 'workflows') priority = 0.9;
    // editor and errata are handled by router routes, so we skip them here
    if (tool.name === 'workflows' || tool.name === 'experiments') {
      urls.push({
        path: href,
        priority,
        changefreq: 'weekly'
      });
    }
  }

  return urls;
}

/**
 * Generate sitemap XML
 */
function generateSitemap() {
  const routerRoutes = parseRouter();
  const toolUrls = getToolUrls();

  // Combine and deduplicate by path
  const urlMap = new Map();

  // Add router routes first
  for (const r of routerRoutes) {
    urlMap.set(r.path, r);
  }

  // Add tool URLs (may override router routes for tools)
  for (const t of toolUrls) {
    urlMap.set(t.path, t);
  }

  // Sort by priority desc, then path
  const sortedUrls = Array.from(urlMap.values()).sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return a.path.localeCompare(b.path);
  });

  const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];

  for (const url of sortedUrls) {
    const fullUrl = ORIGIN + url.path;
    xmlLines.push('  <url>');
    xmlLines.push(`    <loc>${escapeXml(fullUrl)}</loc>`);
    xmlLines.push(`    <lastmod>${TODAY}</lastmod>`);
    xmlLines.push(`    <changefreq>${url.changefreq}</changefreq>`);
    xmlLines.push(`    <priority>${url.priority.toFixed(1)}</priority>`);
    xmlLines.push('  </url>');
  }

  xmlLines.push('</urlset>');

  return xmlLines.join('\n');
}

// Generate and write
const sitemap = generateSitemap();

const publicPath = path.join(ROOT, 'public', 'sitemap.xml');
fs.writeFileSync(publicPath, sitemap, 'utf8');
console.log(`Generated ${publicPath}`);

const distPath = path.join(ROOT, 'dist', 'sitemap.xml');
if (fs.existsSync(path.join(ROOT, 'dist'))) {
  fs.writeFileSync(distPath, sitemap, 'utf8');
  console.log(`Generated ${distPath}`);
}

const urlCount = sitemap.match(/<url>/g)?.length || 0;
console.log(`Sitemap generated with ${urlCount} URLs for ${ORIGIN}`);