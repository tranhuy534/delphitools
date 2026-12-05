import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';
import { renderPng, toolCard, siteCard } from './og.mjs';

const CHROME =
	process.env.CHROME_PATH ??
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ORIGIN = 'https://hack.vn/';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = process.argv[2] ?? join(root, 'dist');

// node strips typescript
const { allTools } = await import('../app/lib/tools.ts');

const toolRoutes = allTools.filter(
	(t) => !t.external && t.href.startsWith('/tools/'),
);

const esc = (s) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function softwareApplicationSchema(tool) {
	return {
		'@context': 'https://schema.org',
		'@type': 'SoftwareApplication',
		'name': tool.name,
		'applicationCategory': 'UtilitiesApplication',
		'operatingSystem': 'Web Browser',
		'offers': {
			'@type': 'Offer',
			'price': '0',
			'priceCurrency': 'VND'
		},
		'description': tool.description,
		'url': `${ORIGIN}tools/${tool.id}`,
		'featureList': [tool.description]
	};
}

function headFor({ title, description, url, image, imageAlt, schema }) {
	const baseHead = [
		`<title>${esc(title)}</title>`,
		`<meta name="description" content="${esc(description)}">`,
		`<meta property="og:type" content="website">`,
		`<meta property="og:site_name" content="HACK.vn">`,
		`<meta property="og:title" content="${esc(title)}">`,
		`<meta property="og:description" content="${esc(description)}">`,
		`<meta property="og:url" content="${ORIGIN}${url.startsWith('/') ? url.slice(1) : url}">`,
		`<meta property="og:image" content="${ORIGIN}${image.startsWith('/') ? image.slice(1) : image}">`,
		`<meta property="og:image:width" content="1200">`,
		`<meta property="og:image:height" content="630">`,
		`<meta property="og:image:alt" content="${esc(imageAlt)}">`,
		`<meta name="twitter:card" content="summary_large_image">`,
		`<meta name="twitter:title" content="${esc(title)}">`,
		`<meta name="twitter:description" content="${esc(description)}">`,
		`<meta name="twitter:image" content="${ORIGIN}${image.startsWith('/') ? image.slice(1) : image}">`,
		`<meta name="twitter:image:alt" content="${esc(imageAlt)}">`,
		`<meta name="twitter:image:width" content="1200">`,
		`<meta name="twitter:image:height" content="630">`,
	];
	if (schema) {
		baseHead.push(`<script type="application/ld+json">${JSON.stringify(schema, null, 2)}</script>`);
	}
	return baseHead.join('\n    ');
}

function withHead(shell, head) {
	return shell
		.replace(/<title>[\s\S]*?<\/title>/, '@@HEAD@@')
		.replace(
			/\n\s*<meta (?:name="description"|property="og:|name="twitter:)[^>]*>/g,
			'',
		)
		.replace('@@HEAD@@', head);
}

console.log(`registry: ${toolRoutes.length} tool routes`);

const shell = readFileSync(join(dist, 'index.html'), 'utf8');
const port = 4321;
const server = await serve(dist, port);
// the deploy image has no chrome
const browser = existsSync(CHROME)
	? await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
	: null;
if (!browser) console.warn('chrome not found, skipping boot checks');

// evaluate runs in browser context
async function boot(url, evaluate) {
	if (!browser) return null;
	const page = await browser.newPage();
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto(`http://localhost:${port}${url}`, {
		waitUntil: 'networkidle2',
	});
	const result = await page.evaluate(evaluate);
	await page.close();
	if (errors.length) {
		console.error(`  ${url}: ${errors[0]}`);
		process.exitCode = 1;
	}
	return result;
}

const routes = [
	{
		url: '/',
		title: 'HACK.vn — 80+ công cụ trực tuyến miễn phí trên trình duyệt',
		description:
			'Hơn 80 công cụ xử lý ảnh, video, PDF, âm thanh và lập trình miễn phí, bảo mật 100% không tải tệp lên máy chủ.',
		image: '/og.png',
		imageAlt: 'HACK.vn — 80+ công cụ trực tuyến miễn phí trên trình duyệt',
		card: siteCard(),
		schema: {
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			'name': 'HACK.vn',
			'url': ORIGIN,
			'description': 'Hơn 80 công cụ xử lý ảnh, video, PDF, âm thanh và lập trình miễn phí, bảo mật 100% không tải tệp lên máy chủ.',
			'potentialAction': {
				'@type': 'SearchAction',
				'target': {
					'@type': 'EntryPoint',
					'urlTemplate': 'https://hack.vn/tools/{search_term_string}'
				},
				'query-input': 'required name=search_term_string'
			}
		}
	},
	...toolRoutes.map((t) => ({
		url: `/tools/${t.id}`,
		title: `${t.name} miễn phí trực tuyến - HACK.vn`,
		description: t.description,
		image: `/tools/${t.id}/og.png`,
		imageAlt: 'A share card for a free tool on HACK.vn',
		card: toolCard(t.name),
		schema: softwareApplicationSchema(t),
	})),
	{
		url: '/editor',
		title: 'Substrata - HACK.vn',
		description:
			allTools.find((t) => t.id === 'substrata')
				?.description ?? '',
		image: '/editor/og.png',
		imageAlt: 'A share card for Substrata, the HACK.vn image editor',
		card: toolCard('Substrata'),
		schema: softwareApplicationSchema(allTools.find((t) => t.id === 'substrata')),
	},
	{
		url: '/errata',
		title: 'Errata - HACK.vn',
		description:
			allTools.find((t) => t.id === 'errata')?.description ??
			'',
		image: '/errata/og.png',
		imageAlt: 'A share card for Errata, the HACK.vn document editor',
		card: toolCard('Errata'),
		schema: softwareApplicationSchema(allTools.find((t) => t.id === 'errata')),
	},
];

let written = 0;
for (const route of routes) {
	const dir = route.url === '/' ? dist : join(dist, route.url);
	mkdirSync(dir, { recursive: true });

	writeFileSync(join(dir, 'og.png'), await renderPng(route.card));

	const rendered = await boot(
		route.url,
		() =>
			document
				.querySelector('.dt-bar-title')
				?.textContent?.trim() ?? '',
	);

	writeFileSync(join(dir, 'index.html'), withHead(shell, headFor(route)));
	written += 1;
	if (written % 10 === 0 || written === routes.length) {
		console.log(
			`  ${written}/${routes.length} (last: ${route.url} -> "${rendered ?? ''}")`,
		);
	}
}

// cloudflare serves root 404
{
	const sceneRendered = await boot(
		'/no-such-page',
		() => document.querySelector('.dt-404-page') !== null,
	);
	if (browser && !sceneRendered) {
		console.error(
			'  /no-such-page: 404 scene missing (.dt-404-page)',
		);
		process.exitCode = 1;
	}
	writeFileSync(
		join(dist, '404.html'),
		withHead(
			shell,
			headFor({
				title: '404 - HACK.vn',
				description: 'File not found',
				url: '/404',
				image: '/og.png',
				imageAlt: 'HACK.vn hero image',
			}),
		),
	);
	console.log('  404.html written');
}

// Copy llms.txt and robots.txt to dist
copyFileSync(join(root, 'public', 'llms.txt'), join(dist, 'llms.txt'));
copyFileSync(join(root, 'public', 'robots.txt'), join(dist, 'robots.txt'));
console.log('  llms.txt and robots.txt copied to dist');

await browser?.close();
server.close();
console.log(`wrote ${written} routes with per-route head tags and og.png`);
