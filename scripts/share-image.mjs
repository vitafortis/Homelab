// Renders the architecture diagram (templates/lab.html) as PNGs for posting elsewhere.
// Writes assets/share/architecture-light.png and architecture-dark.png at 2400x1256.
//
// Needs the renderer and fonts, kept out of the repo:
//   npm i --prefix .share-deps @resvg/resvg-js@2.6.2 geist@1.3.1
//   node scripts/share-image.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const DEPS = process.env.SHARE_DEPS || '.share-deps';
const require = createRequire(join(process.cwd(), DEPS, 'node_modules', 'x.js'));
const { Resvg } = require('@resvg/resvg-js');
const fonts = join(DEPS, 'node_modules/geist/dist/fonts');
const fontFiles = ['Regular', 'Medium', 'SemiBold', 'Bold'].map(w => join(fonts, `geist-sans/Geist-${w}.ttf`))
	.concat(join(fonts, 'geist-mono/GeistMono-Regular.ttf'));

// Same tokens as assets/site.css, as hex because resvg can't read oklch.
const THEMES = {
	light: { bg: '#fbfcfe', surface: '#f4f6f8', card: '#ffffff', fg: '#0d1014', muted: '#5f636a', border: '#dde0e4', line: '#b4b8be' },
	dark: { bg: '#06070a', surface: '#0a0c10', card: '#0d1014', fg: '#f0f2f4', muted: '#9499a0', border: '#1f2227', line: '#494d54' },
};

const W = 1200, H = 628;

function dataUri(path, dark) {
	let body = readFileSync(path);
	if (path.endsWith('.png')) return `data:image/png;base64,${body.toString('base64')}`;
	let svg = body.toString();
	// resvg ignores media queries, so for the dark image unwrap each logo's dark-mode rules.
	if (dark) svg = svg.replace(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{([\s\S]*?\})\s*\}/g, '$1');
	return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

function render(name) {
	const t = THEMES[name];
	const lab = readFileSync('templates/lab.html', 'utf8');
	let svg = lab.slice(lab.indexOf('<svg'), lab.indexOf('</svg>') + 6)
		.replace(/<title[\s\S]*?<\/desc>/, '')
		.replace(/href="\{\{root\}\}([^"]+)"/g, (_, p) => `href="${dataUri(p, name === 'dark')}"`)
		.replace(/var\(--fg\)/g, t.fg)
		.replace(/^<svg[^>]*>/, '<svg x="60" y="196" width="1080" height="324" viewBox="0 0 1000 300">');

	const css = `
		text { font-family: Geist; fill: ${t.fg}; }
		.lbl { font-family: 'Geist Mono'; font-size: 11px; fill: ${t.muted}; letter-spacing: 0.06em; text-transform: uppercase; }
		.small { font-size: 12px; fill: ${t.muted}; }
		.tt { font-size: 15px; font-weight: 600; }
		.app-t { font-size: 13px; font-weight: 500; }
		.box { fill: ${t.card}; stroke: ${t.line}; stroke-width: 1.2; }
		.zone { fill: ${t.surface}; stroke: ${t.line}; stroke-width: 1.2; stroke-dasharray: 6 5; }
		.wire { fill: none; stroke: ${t.fg}; stroke-width: 1.6; opacity: 0.7; }
		.wl { font-family: 'Geist Mono'; font-size: 10.5px; fill: ${t.muted}; }`;

	const page = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<style>${css}</style>
	<rect width="${W}" height="${H}" fill="${t.bg}"/>
	<text x="60" y="72" style="font-family:'Geist Mono';font-size:13px;letter-spacing:0.08em;fill:${t.muted}">HOMELAB · ARCHITECTURE</text>
	<text x="60" y="118" style="font-size:36px;font-weight:600;letter-spacing:-0.02em">The lab in one picture</text>
	<text x="60" y="154" style="font-size:18px;fill:${t.muted}">Two machines at home and a tunnel. Every connection across the edge of the home network is opened from the inside.</text>
	<rect x="40" y="180" width="1120" height="356" rx="18" fill="${t.card}" stroke="${t.border}"/>
	${svg}
	<text x="60" y="582" style="font-size:14px;fill:${t.muted}">Monitoring runs on a different machine from the apps it watches. Pangolin Cloud, Authentik and AWS sit outside the home network.</text>
</svg>`;

	const png = new Resvg(page, {
		fitTo: { mode: 'width', value: W * 2 },
		font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Geist' },
	}).render().asPng();
	mkdirSync('assets/share', { recursive: true });
	writeFileSync(`assets/share/architecture-${name}.png`, png);
	console.log(`assets/share/architecture-${name}.png`);
}

for (const name of Object.keys(THEMES)) render(name);
