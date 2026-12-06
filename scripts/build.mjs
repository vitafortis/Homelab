// Builds the site from templates/, content/apps/*.json and content/stats.json into the top-level pages and apps/<slug>.html.
// Run from the repo root: node scripts/build.mjs. No dependencies; the output is committed.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const ORDER = ['lanthorn', 'atrium', 'debrief', 'orbital', 'traffic', 'helm', 'saga', 'wharf', 'coffer', 'vigil'];
const apps = ORDER.filter((s) => existsSync(`content/apps/${s}.json`)).map((s) => JSON.parse(readFileSync(`content/apps/${s}.json`, 'utf8')));
const missing = ORDER.filter((s) => !apps.some((a) => a.slug === s));
if (missing.length) console.warn('missing content:', missing.join(', '));
const withPage = apps.filter((a) => a.page !== false);
const read = (f) => readFileSync(f, 'utf8');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (a) => String(ORDER.indexOf(a.slug) + 1).padStart(2, '0');

/** Width and height of a WebP file, from its header (VP8, VP8L or VP8X). */
function webpSize(file) {
	const b = readFileSync(file);
	const kind = b.toString('ascii', 12, 16);
	if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
	if (kind === 'VP8L') {
		const n = b.readUInt32LE(21);
		return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1];
	}
	if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
	throw new Error(`${file}: not a WebP I can read`);
}

/** An <img> with a 1x and a 2x source; `sizes` says how wide it shows. */
function img(app, shot, root, sizes) {
	const base = `assets/shots/${app.slug}/${shot.file}`;
	const small = shot.phone ? 600 : 1200;
	const [w, h] = webpSize(`${base}.webp`);
	const [sw] = webpSize(`${base}-${small}.webp`);
	return `<img src="${root}${base}-${small}.webp" srcset="${root}${base}-${small}.webp ${sw}w, ${root}${base}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(shot.alt)}" loading="lazy" decoding="async">`;
}
const shotButton = (app, shot, root, sizes, extra = '') =>
	`<button class="shot${shot.phone ? ' tall' : ''}${extra}" type="button" data-full="${root}assets/shots/${app.slug}/${shot.file}.webp">${img(app, shot, root, sizes)}<span class="cap">${esc(shot.caption)}</span></button>`;

/** Other projects' own marks (assets/logos/brands), shown next to their names. First match wins. */
const BRANDS = [
	[/pangolin/i, 'pangolin'], [/arcane/i, 'arcane'], [/authentik/i, 'authentik'], [/\b(aws|ecr|iam identity)/i, 'amazonwebservices'],
	[/github actions/i, 'githubactions'], [/github|ghcr/i, 'github'], [/linear/i, 'linear'], [/slack/i, 'slack'], [/discord/i, 'discord'],
	[/telegram/i, 'telegram'], [/matrix/i, 'matrix'], [/ntfy/i, 'ntfy'], [/notion/i, 'notion'], [/akiflow/i, 'akiflow'],
	[/anthropic|claude/i, 'anthropic'], [/openai|codex/i, 'openai'], [/gemini/i, 'googlegemini'], [/docker/i, 'docker'],
	[/postgres/i, 'postgresql'], [/mariadb/i, 'mariadb'], [/mysql/i, 'mysql'], [/sqlite/i, 'sqlite'], [/home assistant/i, 'homeassistant'],
	[/\bs3\b|minio/i, 'minio'], [/oidc|openid/i, 'openid'], [/unraid|nas\b/i, 'unraid']
];
const brandIcon = (name, root) => {
	const b = BRANDS.find(([re]) => re.test(name))?.[1];
	return b ? `<img class="brand-ico" src="${root}assets/logos/brands/${b}.svg" alt="">` : '';
};

const logo = (app, root, cls = '') =>
	app.logo ? `<img class="${cls}" src="${root}assets/logos/${app.logo}" alt="">` : `<span class="ph ${cls}">${esc(app.name[0])}</span>`;

const links = (app, root, more) =>
	[
		more && app.page !== false ? `<a class="more" href="${root}apps/${app.slug}.html">More about ${esc(app.name)} →</a>` : '',
		app.docs ? `<a href="${esc(app.docs)}">Docs</a>` : '',
		app.repo ? `<a href="${esc(app.repo)}">${esc(app.repo.replace('https://', ''))}</a>` : '',
		!app.repo ? '<span>Not public yet</span>' : ''
	].filter(Boolean).join('');

function header(root) {
	return `<header class="top">
	<div class="wrap">
		<a class="brand" href="${root || './'}"><span class="dots" aria-hidden="true"><i style="--h:75"></i><i style="--h:165"></i><i style="--h:255"></i><i style="--h:335"></i></span>homelab</a>
		<nav aria-label="Sections">
			<a href="${root}case-study.html">Case study</a>
			<a href="${root}journey.html">Journey</a>
			<a href="${root}architecture.html">Architecture</a>
			<a href="${root}pipeline.html">Pipeline</a>
			<a href="${root}analysis.html">Security</a>
		</nav>
	</div>
</header>`;
}

function footer(root) {
	return `<footer>
	<div class="wrap">
		<span>Built and run at home. The apps are open source at <a href="https://github.com/vitafortis">github.com/vitafortis</a>. Pangolin and Arcane logos belong to their projects.</span>
		<span>December 2026</span>
	</div>
</footer>

<dialog class="lightbox" id="lightbox" aria-label="Screenshot">
	<form method="dialog"><button aria-label="Close">×</button></form>
	<img alt="">
	<p></p>
</dialog>
<script src="${root}assets/site.js" defer></script>`;
}

function head(root, title, description) {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta name="theme-color" content="#fbfbfd" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1013" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="${root}assets/site.css">
</head>
<body>`;
}

const fill = (tpl, root) =>
	tpl
		.replace('<!-- @buy -->', read('templates/buy.html'))
		.replace(/\{\{brand:([a-z]+)\}\}/g, (_, b) => `<img class="brand-ico" src="${root}assets/logos/brands/${b}.svg" alt="">`)
		.replaceAll('{{root}}', root)
		.replace('<!-- @header -->', header(root))
		.replace('<!-- @footer -->', footer(root))
		.replace('<!-- @network -->', read('templates/network.html').replaceAll('{{root}}', root))
		.replace('<!-- @sdlc -->', read('templates/sdlc.html').replaceAll('{{root}}', root))
		.replace('<!-- @lab -->', read('templates/lab.html').replaceAll('{{root}}', root));

/* ---------- homepage ---------- */

function gallery(app, root) {
	const shots = app.shots ?? [];
	if (!shots.length) {
		const p = app.poster ?? { title: app.tagline, text: '' };
		return `<div class="poster"><div>${logo(app, root)}<p class="big">${esc(p.title)}</p><p>${esc(p.text)}</p></div></div>`;
	}
	const [hero, ...rest] = shots;
	const phone = rest.find((s) => s.phone);
	const thumbs = [...rest.filter((s) => !s.phone).slice(0, phone ? 2 : 3), ...(phone ? [phone] : [])];
	return `<div class="gallery">
							${shotButton(app, hero, root, '(max-width: 900px) 100vw, 600px')}
							<div class="thumbs">
								${thumbs.map((s) => shotButton(app, s, root, '(max-width: 900px) 33vw, 200px')).join('\n\t\t\t\t\t\t\t\t')}
							</div>
						</div>`;
}

function chapter(app, root) {
	const feats = (app.features ?? []).slice(0, 3).map((f) => `<li><b>${esc(f.title)}.</b> ${f.text}</li>`).join('\n\t\t\t\t\t\t\t\t');
	return `				<article class="chapter hue" style="--h:${app.hue}" id="${app.slug}">
					<div class="rail">${logo(app, root)}<span class="n">${num(app)}</span></div>
					<div class="body">
						<div class="text">
							<span class="when">${esc(app.when)}</span>
							<h3>${app.page !== false ? `<a href="${root}apps/${app.slug}.html">${esc(app.name)}</a>` : esc(app.name)}</h3>
							<p class="tagline">${esc(app.tagline)}</p>
							<div class="pf">
								<div><span class="k">Problem</span><p>${app.problem}</p></div>
								<div><span class="k fix">Fix</span><p>${app.fix}</p></div>
							</div>
							${feats ? `<ul class="feats">\n\t\t\t\t\t\t\t\t${feats}\n\t\t\t\t\t\t\t</ul>` : ''}
							<div class="links">${links(app, root, true)}</div>
						</div>
						${gallery(app, root)}
					</div>
				</article>`;
}

/* ---------- numbers (content/stats.json) ---------- */

const stats = JSON.parse(read('content/stats.json'));
const total = (k) => stats.repos.reduce((n, r) => n + r[k], 0);
const T = { repos: stats.repos.length, commits: total('commits'), claude: total('claude'), prs: total('prs'), merged: total('merged') };
T.share = Math.round((100 * T.claude) / T.commits);
const numbers = (s) =>
	s.replaceAll('{{n:repos}}', T.repos).replaceAll('{{n:commits}}', T.commits).replaceAll('{{n:claude}}', T.claude).replaceAll('{{n:share}}', T.share)
		.replaceAll('{{n:prs}}', T.prs).replaceAll('{{n:merged}}', T.merged).replaceAll('{{n:median}}', stats.medianMergeMinutes).replaceAll('{{n:asof}}', stats.asOf);

/** Commits per repo, split into those with a Claude co-author trailer and the rest. */
function commitChart() {
	const rows = [...stats.repos].sort((a, b) => b.commits - a.commits);
	const max = Math.max(...rows.map((r) => r.commits));
	const L = 118, W = 560, H = 26, top = 8;
	const x = (n) => (n / max) * W;
	const bars = rows.map((r, i) => {
		const y = top + i * H, a = x(r.claude), b = x(r.commits - r.claude);
		return `<g class="row"><title>${esc(r.name)}: ${r.commits} commits, ${r.claude} with a Claude trailer</title><rect class="hit" x="0" y="${y}" width="${L + W + 60}" height="${H}"/>
			<text class="rl" x="${L - 10}" y="${y + 17}" text-anchor="end">${esc(r.name)}</text>
			<rect class="s1" x="${L}" y="${y + 5}" width="${a.toFixed(1)}" height="16" rx="3"/>${b > 0 ? `<rect class="s2" x="${(L + a + 2).toFixed(1)}" y="${y + 5}" width="${Math.max(b - 2, 1).toFixed(1)}" height="16" rx="3"/>` : ''}
			<text class="rv" x="${(L + a + b + 8).toFixed(1)}" y="${y + 17}">${r.commits}</text></g>`;
	}).join('\n\t\t\t');
	const h = top * 2 + rows.length * H;
	return `<figure class="chart">
		<div class="chart-legend"><span><i class="s1"></i>Claude co-author trailer</span><span><i class="s2"></i>other commits</span></div>
		<svg viewBox="0 0 ${L + W + 50} ${h}" role="img" aria-label="Commits per repository">
			${bars}
		</svg>
		<details class="table-view"><summary>Show as a table</summary><table><thead><tr><th>Repo</th><th>First commit</th><th>Commits</th><th>With a Claude trailer</th><th>PRs merged</th></tr></thead><tbody>
			${stats.repos.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.first}</td><td>${r.commits}</td><td>${r.claude}</td><td>${r.merged} of ${r.prs}</td></tr>`).join('\n\t\t\t')}
		</tbody></table></details>
	</figure>`;
}

/** First commit in each repo on a timeline from the first to the last. */
function timeline() {
	const day = (d) => Date.parse(d) / 864e5;
	const t0 = day(stats.repos[0].first), t1 = day(stats.repos.at(-1).first);
	const L = 30, W = 940;
	const px = (d) => L + ((day(d) - t0) / (t1 - t0)) * W;
	const months = [['2026-10-08', 'Oct'], ['2026-11-01', 'Nov'], ['2026-12-01', 'Dec']];
	const dots = stats.repos.map((r, i) => {
		const cx = px(r.first).toFixed(1), up = i % 2 === 0;
		const a = apps.find((x) => x.slug === r.slug);
		const icon = a?.logo ? `<image href="assets/logos/${a.logo}" x="${cx - 13}" y="${up ? 14 : 92}" width="26" height="26"/>` : `<circle cx="${cx}" cy="${up ? 27 : 105}" r="6" class="dot"/>`;
		return `<g><title>${esc(r.name)}: first commit ${r.first}</title><line class="tick" x1="${cx}" x2="${cx}" y1="${up ? 44 : 66}" y2="${up ? 62 : 88}"/>${icon}<text class="tl" x="${cx}" y="${up ? 8 : 134}" text-anchor="middle">${esc(r.name)}</text><circle class="dot" cx="${cx}" cy="64" r="4"/></g>`;
	}).join('\n\t\t\t');
	const ms = months.map(([d, m]) => `<text class="lbl" x="${px(d).toFixed(1)}" y="80" text-anchor="middle">${m}</text>`).join('');
	return `<figure class="diagram timeline" style="margin:0"><svg viewBox="0 0 1000 142" role="img" aria-label="When each repository started, from ${stats.repos[0].first} to ${stats.repos.at(-1).first}">
			<line class="axis" x1="${L}" x2="${L + W}" y1="64" y2="64"/>
			${dots}
			${ms}
		</svg></figure>`;
}

const appGrid = (root) =>
	`<div class="app-grid">
${apps.map((a) => `\t\t\t\t<a class="app-card hue" style="--h:${a.hue}" href="${root}apps/${a.slug}.html">${logo(a, root)}<span><b>${esc(a.name)}</b><span class="tagline">${esc(a.tagline)}</span></span><span class="when">${esc(a.when)}</span></a>`).join('\n')}
			</div>`;

const problemList = (root) =>
	`<ol class="problems">
${apps.map((a) => `\t\t\t\t<li class="hue" style="--h:${a.hue}"><a href="${root}apps/${a.slug}.html">${logo(a, root)}<span><b>${esc(a.name)}</b><span class="tagline">${esc(a.tagline)}</span></span></a><p><span class="k">Needed</span>${a.need}</p></li>`).join("\n")}
			</ol>`;

const renderPage = (name) =>
	numbers(fill(read(`templates/${name}.html`), ''))
		.replace('<!-- @apps -->', appGrid(''))
		.replace('<!-- @problems -->', problemList(''))
		.replace('<!-- @commits -->', commitChart())
		.replace('<!-- @timeline -->', timeline())
		.replace('<!-- @journey -->', apps.map((a) => chapter(a, '')).join('\n\n'));

writeFileSync('index.html', renderPage('index'));

/* ---------- app pages ---------- */

mkdirSync('apps', { recursive: true });
for (const [i, app] of withPage.entries()) {
	const root = '../';
	const [hero, ...rest] = app.shots;
	const desk = rest.filter((s) => !s.phone);
	const phones = rest.filter((s) => s.phone);
	const prev = withPage[i - 1], next = withPage[i + 1];
	const page = `${head(root, `${app.name} · homelab`, `${app.name}: ${app.tagline}`)}
${header(root)}

<main class="app-page hue" style="--h:${app.hue}">
	<section class="app-hero">
		<div class="wrap">
			<a class="back" href="../journey.html#${app.slug}">← The journey</a>
			<div class="app-id">
				${logo(app, root, 'big')}
				<div>
					<p class="eyebrow">${num(app)} · ${esc(app.when)}</p>
					<h1>${esc(app.name)}</h1>
					<p class="tagline">${esc(app.tagline)}</p>
				</div>
			</div>
			<div class="pf wide">
				<div><span class="k">Problem</span><p>${app.problem}</p></div>
				<div><span class="k fix">Fix</span><p>${app.fix}</p></div>
			</div>
			<div class="links">${links(app, root, false)}</div>
		</div>
	</section>

	<section class="wrap hero-shot">
		${shotButton(app, hero, root, '(max-width: 1120px) 100vw, 1088px')}
	</section>

	<section class="band">
		<div class="wrap">
			<div class="lede">
				<p class="eyebrow">What it is</p>
				<h2>${esc(app.tagline.replace(/\.$/, ''))}</h2>
				<p>${app.summary}</p>
			</div>
			<div class="feat-grid">
				${app.features.map((f) => `<article><h3>${esc(f.title)}</h3><p>${f.text}</p></article>`).join('\n\t\t\t\t')}
			</div>
		</div>
	</section>

	${desk.length || phones.length ? `<section class="band alt">
		<div class="wrap">
			<div class="lede"><p class="eyebrow">Screens</p><h2>A closer look</h2><p>Demo data throughout. Click any screen to see it full size.</p></div>
			<div class="screens${phones.length ? ' with-phone' : ''}">
				<div class="desk">
					${desk.map((s) => `<figure>${shotButton(app, s, root, '(max-width: 900px) 100vw, 520px')}<figcaption>${esc(s.alt)}</figcaption></figure>`).join('\n\t\t\t\t\t')}
				</div>
				${phones.length ? `<div class="phones">${phones.map((s) => `<figure>${shotButton(app, s, root, '300px')}<figcaption>${esc(s.alt)}</figcaption></figure>`).join('')}</div>` : ''}
			</div>
		</div>
	</section>` : ''}

	<section class="band">
		<div class="wrap two">
			<div>
				<p class="eyebrow">How it fits</p>
				<h2>What it talks to</h2>
				<ul class="conn">
					${(app.connects ?? []).map((c) => `<li><b>${brandIcon(c.to, root)}${esc(c.to)}</b><span>${esc(c.why)}</span></li>`).join('\n\t\t\t\t\t')}
				</ul>
				<p class="muted small-note"><a href="../architecture.html">See it on the network diagram →</a></p>
			</div>
			<div>
				<p class="eyebrow">Security</p>
				<h2>How it keeps things safe</h2>
				<ul class="ticks">
					${(app.security ?? []).map((s) => `<li>${s}</li>`).join('\n\t\t\t\t\t')}
				</ul>
			</div>
		</div>
	</section>

	<section class="band alt">
		<div class="wrap two">
			<div>
				<p class="eyebrow">Run it</p>
				<h2>One container</h2>
				<dl class="facts">
					${app.run?.port ? `<div><dt>Port</dt><dd><code>${app.run.port}</code></dd></div>` : ''}
					${app.run?.image ? `<div><dt>Image</dt><dd><code>${esc(app.run.image)}</code></dd></div>` : ''}
					${app.repo ? `<div><dt>Source</dt><dd><a href="${esc(app.repo)}">${esc(app.repo.replace('https://', ''))}</a></dd></div>` : ''}
				</dl>
				${app.run?.notes ? `<p class="run-notes">${app.run.notes}</p>` : ''}
			</div>
			<div>
				<p class="eyebrow">Gaps</p>
				<h2>What it doesn't do yet</h2>
				<ul class="ticks gaps-list">
					${(app.limits ?? []).map((s) => `<li>${s}</li>`).join('\n\t\t\t\t\t')}
				</ul>
			</div>
		</div>
	</section>

	<nav class="pager wrap" aria-label="Other apps">
		${prev ? `<a class="hue" style="--h:${prev.hue}" href="${prev.slug}.html"><span>← Previous</span>${logo(prev, root)}<b>${esc(prev.name)}</b></a>` : '<span></span>'}
		${next ? `<a class="hue next" style="--h:${next.hue}" href="${next.slug}.html"><span>Next →</span>${logo(next, root)}<b>${esc(next.name)}</b></a>` : '<span></span>'}
	</nav>
</main>

${footer(root)}
</body>
</html>
`;
	writeFileSync(`apps/${app.slug}.html`, page);
}

/* ---------- architecture ---------- */

const PAGES = ['case-study', 'journey', 'architecture', 'pipeline', 'analysis'];
for (const name of PAGES) writeFileSync(`${name}.html`, renderPage(name));

console.log(`built index.html, ${PAGES.map((p) => `${p}.html`).join(', ')} and ${withPage.length} app pages`);
