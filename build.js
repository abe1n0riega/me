// Dependency-free static generator: data/profile.json + src/ -> dist/
const fs = require('fs');
const path = require('path');

const root = __dirname;
const out = path.join(root, 'dist');
const p = JSON.parse(fs.readFileSync(path.join(root, 'data/profile.json'), 'utf8'));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = (arr, fn) => (arr || []).map(fn).join('\n');

const icons = {
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  clipboard: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  network: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-6 5M12 12l6 5"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5 4.5 2.5L15 13.5"/>',
  headset: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/><path d="M19 20c0 1-2 2-5 2"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || ''}</svg>`;

const job = e => `
  <article class="item reveal${e.current ? ' current' : ''}">
    <div class="when">${esc(e.period)}<small>${esc(e.place)}</small></div>
    <div><h3>${esc(e.role)}</h3><p class="org">${esc(e.org)}${e.current ? ' <span class="badge">Current</span>' : ''}</p>
    ${e.desc ? `<p>${esc(e.desc)}</p>` : ''}</div>
  </article>`;
const recent = (p.experience || []).filter(e => !e.early);
const early = (p.experience || []).filter(e => e.early);

const projects = (p.projects || []).length;
const l = p.links;

const hash = f => require('crypto').createHash('md5').update(fs.readFileSync(path.join(root, 'src', f))).digest('hex').slice(0, 8);

const sections = {
  CSS_V: hash('styles.css'), JS_V: hash('main.js'),
  NAME: esc(p.name), INITIALS: esc(p.initials), HANDLE: esc(p.handle), LANG: esc(p.lang),
  TITLE: esc(p.title), SUBTITLE: esc(p.subtitle),
  TAGLINE: esc(p.tagline), LOCATION: esc(p.location), LINKEDIN: esc(l.linkedin),
  YEAR: String(new Date().getFullYear()),
  TERMINAL: list(p.terminal, ([k, v]) => `<div class="line"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`),
  STATS: list(p.stats, s => `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`),
  ABOUT: list(p.about, t => `<p>${esc(t)}</p>`),
  FOCUS: list(p.focus, f => `<div class="card reveal"><div class="ico">${icon(f.icon)}</div><h3>${esc(f.title)}</h3><p>${esc(f.desc)}</p></div>`),
  SKILLS: list(p.skills, g => `<div class="card reveal"><h3>${esc(g.group)}</h3><ul class="chips">${list(g.items, i => `<li>${esc(i)}</li>`)}</ul></div>`),
  EXPERIENCE: list(recent, job),
  EARLIER: early.length ? `<details class="more"><summary>Earlier career (${early.length} roles)</summary><div class="timeline">${list(early, job)}</div></details>` : '',
  EDUCATION: list(p.education, e => `<div class="card reveal"><p class="when">${esc(e.period)}</p><h3>${esc(e.title)}</h3><p>${esc(e.org)}</p></div>`),
  CERTS: list(p.certifications, c => {
    const f = c.file ? 'assets/certificates/' + encodeURI(c.file) : '';
    const img = c.image ? 'assets/certificates/' + encodeURI(c.image) : (/\.(png|jpe?g|webp|gif)$/i.test(c.file || '') ? f : '');
    const isImg = !!img;
    const thumb = isImg ? `<img src="${img}" alt="${esc(c.title)} certificate" loading="lazy">`
      : `<div class="doc">${icon('award')}<span>${f ? 'PDF document' : 'Certificate'}</span></div>`;
    if (!f && !img) return `<div class="cert compact reveal"><div class="ico">${icon('award')}</div><div class="cap"><h3>${esc(c.title)}</h3>${c.issuer ? `<p>${esc(c.issuer)}</p>` : ''}${c.meta ? `<p class="meta">${esc(c.meta)}</p>` : ''}</div></div>`;
    const inner = `<div class="thumb">${thumb}</div><div class="cap"><h3>${esc(c.title)}</h3>${c.issuer ? `<p>${esc(c.issuer)}</p>` : ''}${c.meta ? `<p class="meta">${esc(c.meta)}</p>` : ''}${f ? '<span class="view">View certificate →</span>' : ''}</div>`;
    return f ? `<a class="cert reveal" href="${f}" target="_blank" rel="noopener">${inner}</a>` : `<div class="cert reveal">${inner}</div>`;
  }),
  PROJECTS_NAV: projects ? '<a href="#projects">Projects</a>' : '',
  PROJECTS_SECTION: projects ? `<section id="projects"><h2 class="title"><b>06</b> Projects</h2><div class="grid">${list(p.projects, pr => `
    <div class="card reveal"><h3>${pr.url ? `<a href="${esc(pr.url)}" rel="noopener">${esc(pr.name)}</a>` : esc(pr.name)}</h3><p>${esc(pr.desc)}</p>
    <ul class="chips">${list(pr.tags, t => `<li>${esc(t)}</li>`)}</ul></div>`)}</div></section>` : '',
  CONTACT_BUTTONS: [
    l.email && `<a class="btn primary" href="mailto:${esc(l.email)}">${esc(l.email)}</a>`,
    l.linkedin && `<a class="btn primary" href="${esc(l.linkedin)}" rel="noopener">LinkedIn</a>`,
    l.github && `<a class="btn" href="${esc(l.github)}" rel="noopener">GitHub</a>`,
    l.blog && `<a class="btn" href="${esc(l.blog)}" rel="noopener">Blog</a>`,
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
for (const f of ['styles.css', 'main.js']) fs.copyFileSync(path.join(root, 'src', f), path.join(out, f));
console.log('Site generated in dist/');
