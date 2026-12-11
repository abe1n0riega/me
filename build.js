// Dependency-free static generator: data/profile.json + src/ -> dist/
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const out = path.join(root, 'dist');
const p = JSON.parse(fs.readFileSync(path.join(root, 'data/profile.json'), 'utf8'));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = (arr, fn) => (arr || []).map(fn).join('\n');
const hash = f => crypto.createHash('md5').update(fs.readFileSync(path.join(root, 'src', f))).digest('hex').slice(0, 8);
const awardIcon = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5 4.5 2.5L15 13.5"/></svg>';

const l = p.links;
const projects = (p.projects || []).length;

const sections = {
  CSS_V: hash('styles.css'), PRINT_V: hash('print.css'), JS_V: hash('main.js'),
  NAME: esc(p.name), INITIALS: esc(p.initials), HANDLE: esc(p.handle), LANG: esc(p.lang),
  TITLE: esc(p.title), TAGLINE: esc(p.tagline), LOCATION: esc(p.location),
  LINKEDIN: esc(l.linkedin), BLOG: esc(l.blog), SITE_URL: esc(p.siteUrl),
  YEAR: String(new Date().getFullYear()),
  TERMINAL: list(p.terminal, ([k, v]) => `<div class="line"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`),
  STATS: list(p.stats, s => `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`),
  ABOUT: list(p.about, t => `<p>${esc(t)}</p>`),
  BRING: list(p.bring, b => `<li><h3>${esc(b.title)}</h3><p>${esc(b.desc)}</p></li>`),
  SKILLS: list(p.skills, g => `<div class="card reveal"><h3>${esc(g.group)}</h3><ul class="chips">${list(g.items, i => `<li>${esc(i)}</li>`)}</ul></div>`),
  EDUCATION: list(p.education, e => `<div class="card reveal"><p class="when">${esc(e.period)}</p><h3>${esc(e.title)}</h3><p>${esc(e.org)}</p></div>`),
  CERTS: list(p.certifications, c => `<div class="cert reveal"><div class="ico">${awardIcon}</div><div><h3>${esc(c.title)}</h3>${c.issuer ? `<p>${esc(c.issuer)}</p>` : ''}${c.meta ? `<p class="meta">${esc(c.meta)}</p>` : ''}</div></div>`),
  PROJECTS_NAV: projects ? '<a href="#projects">Projects</a>' : '',
  PROJECTS_SECTION: projects ? `<section id="projects"><h2 class="title">Projects</h2><div class="grid">${list(p.projects, pr => `
    <div class="card reveal"><h3>${pr.url ? `<a href="${esc(pr.url)}" rel="noopener">${esc(pr.name)}</a>` : esc(pr.name)}</h3><p>${esc(pr.desc)}</p>
    <ul class="chips">${list(pr.tags, t => `<li>${esc(t)}</li>`)}</ul></div>`)}</div></section>` : '',
  CONTACT_BUTTONS: [
    l.email && `<a class="btn primary" href="mailto:${esc(l.email)}">${esc(l.email)}</a>`,
    l.linkedin && `<a class="btn primary" href="${esc(l.linkedin)}" rel="noopener">Message me on LinkedIn</a>`,
    l.github && `<a class="btn" href="${esc(l.github)}" rel="noopener">GitHub</a>`,
    l.blog && `<a class="btn" href="${esc(l.blog)}" rel="noopener">Read my blog</a>`,
  ].filter(Boolean).join('\n'),
};

let html = fs.readFileSync(path.join(root, 'src/index.template.html'), 'utf8');
html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in sections)) throw new Error(`Unknown placeholder: ${k}`);
  return sections[k];
});

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
if (fs.existsSync(path.join(root, 'assets'))) fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
for (const f of ['styles.css', 'print.css', 'main.js']) fs.copyFileSync(path.join(root, 'src', f), path.join(out, f));
console.log('Site generated in dist/');
