// Generador estático sin dependencias: data/profile.json + src/ -> dist/
const fs = require('fs');
const path = require('path');

const root = __dirname;
const out = path.join(root, 'dist');
const p = JSON.parse(fs.readFileSync(path.join(root, 'data/profile.json'), 'utf8'));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = (arr, fn) => (arr || []).map(fn).join('\n');

function sections_projects() {
  return list(p.projects, pr => `
    <div class="card"><h3>${pr.url ? `<a href="${esc(pr.url)}" rel="noopener">${esc(pr.name)}</a>` : esc(pr.name)}</h3>
    <p>${esc(pr.desc)}</p><ul class="chips">${list(pr.tags, t => `<li>${esc(t)}</li>`)}</ul></div>`);
}

const sections = {
  ABOUT: list(p.about, t => `<p>${esc(t)}</p>`),
  SKILLS: list(p.skills, g => `
    <div class="card"><h3>${esc(g.group)}</h3>
    <ul class="chips">${list(g.items, i => `<li>${esc(i)}</li>`)}</ul></div>`),
  EXPERIENCE: list(p.experience, e => `
    <article class="item"><div class="when">${esc(e.period)}</div>
    <div><h3>${esc(e.role)} <span>· ${esc(e.org)}</span></h3><p>${esc(e.desc)}</p></div></article>`),
  EDUCATION: list(p.education, e => `
    <article class="item"><div class="when">${esc(e.period)}</div>
    <div><h3>${esc(e.title)}</h3><p>${esc(e.org)}</p></div></article>`),
  CERTS: list(p.certifications, c => `
    <div class="card cert"><h3>${esc(c.title)}</h3><p>${esc(c.org)}</p></div>`),
  LINKEDIN: esc(p.links.linkedin),
  LOCATION: esc(p.location),
  PROJECTS_NAV: (p.projects || []).length ? '<a href="#proyectos">Proyectos</a>' : '',
  PROJECTS_SECTION: (p.projects || []).length ? `<section id="proyectos"><h2 class="title"><b>04</b> Proyectos</h2>
      <div class="grid">${sections_projects()}</div></section>` : '',
  CONTACT_BUTTONS: [
    p.links.email && `<a class="btn primary" href="mailto:${esc(p.links.email)}">${esc(p.links.email)}</a>`,
    p.links.linkedin && `<a class="btn primary" href="${esc(p.links.linkedin)}" rel="noopener">LinkedIn</a>`,
    p.links.github && `<a class="btn" href="${esc(p.links.github)}" rel="noopener">GitHub</a>`,
    p.links.blog && `<a class="btn" href="${esc(p.links.blog)}" rel="noopener">Blog</a>`,
  ].filter(Boolean).join('\n'),
  NAME: esc(p.name),
  HANDLE: esc(p.handle),
  TITLE: esc(p.title),
  TAGLINE: esc(p.tagline),
  LANG: esc(p.lang),
  YEAR: String(new Date().getFullYear()),
};

let html = fs.readFileSync(path.join(root, 'src/index.template.html'), 'utf8');
html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in sections)) throw new Error(`Marcador desconocido: ${k}`);
  return sections[k];
});

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
for (const f of ['styles.css', 'main.js']) fs.copyFileSync(path.join(root, 'src', f), path.join(out, f));
console.log('Sitio generado en dist/');
