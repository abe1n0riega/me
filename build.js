// Generate two independent static pages. No client-side translation or remote assets.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const p = require('./data/profile.json');
const icon = require('./src/icons.js');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const map = (list, render) => list.map(render).join('\n');
const hash = name => createHash('sha256').update(fs.readFileSync('src/'+name)).digest('hex').slice(0,10);
const links = Object.fromEntries(Object.entries(p.links).map(([key,url])=>{
  if (url && !url.startsWith('https://')) throw Error('Expected https link: '+key);
  return [key,esc(url)];
}));
const ids = ['about','projects','skills','education','contact'];
const files = {en:'index.html', es:'es.html'};
const template = fs.readFileSync('src/index.template.html','utf8');

function project(item) {
  let action;
  if (item.link) {
    action = `<a class="action" href="${links[item.link]}">${icon('gitIcon')}${esc(item.action)}</a>`;
  } else {
    const body = item.events ?
      `<h4>${esc(item.question)}</h4>${map(item.events, ([time,desc,reason]) =>
        `<details class="event" name="signins"><summary><time>${esc(time)}</time> ${esc(desc)}</summary><p>${esc(reason)}</p></details>`)}` :
      map(item.notes, ([title,text,command]) =>
        `<h4>${esc(title)}</h4><p>${esc(text)}</p><code>${esc(command)}</code>`);
    action = `<details class="case"><summary class="action">${esc(item.action)}</summary>
      <div class="content"><p>${esc(item.lead)}</p>${body}</div></details>`;
  }
  return `<article class="project">
    <div class="category">${icon(item.icon)}${esc(item.type)}</div>
    <h3>${esc(item.name)}</h3><p>${esc(item.desc)}</p>${action}</article>`;
}

function render(lang){
  const t=p[lang], es=lang==='es';
  const values = Object.fromEntries(Object.entries(t).filter(([,v])=>typeof v==='string').map(([k,v])=>[k,esc(v)]));
  const fields = {
    ...values,lang,language:values.lang,name:esc(p.name),year:new Date().getFullYear(),
    css:hash('styles.css'),js:hash('main.js'),printcss:hash('print.css'),
    site:esc(p.siteUrl),url:esc(p.siteUrl+(es?files.es:'')),github:links.github,linkedin:links.linkedin,blogURL:links.blog,
    menuIcon:icon('menu'),...Object.fromEntries(['inIcon','gitIcon','globe','book','cap','medal','pin','folder','printer','cloud'].map(k=>[k,icon(k)])),
    nav:map(t.nav,(label,i)=>`<a href="#${ids[i]}"${i===0?' aria-current="location"':''}>${esc(label)}</a>`),
    switch:map(Object.keys(files),code=>code===lang?`<span aria-current="page">${code.toUpperCase()}</span>`:
      `<a href="${files[code]}" hreflang="${code}" lang="${code}" aria-label="${code==='en'?'English':'Español'}">${code.toUpperCase()}</a>`),
    projects:map(t.projects,project),
    areas:map(t.areas,([heading,text],i)=>`<div>${icon(['screen','shield','code'][i])}<div><h3>${esc(heading)}</h3><p>${esc(text)}</p></div></div>`),
    schools:map(p.education,e=>`<div class="record"><h4>${esc(es?e.es:e.title)}</h4><p>${esc(e.org)}</p><small>${esc(es?e.period.replaceAll('Jan','Ene').replace('Dec','Dic'):e.period)}</small></div>`),
    training:map(p.certifications, c => {
      const meta = es ? c.es : c.meta;
      return `<div class="record"><h4 lang="en">${esc(c.title)}</h4><p>${esc(c.issuer)}</p>${meta ? `<small>${esc(meta)}</small>` : ''}</div>`;
    })
  };
  return template.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
    if (!Object.hasOwn(fields,key)) throw Error('Unknown field: '+key);
    return fields[key];
  });
}

const pages = Object.keys(files).map(lang=>[files[lang],render(lang)]);
fs.rmSync('dist',{recursive:true,force:true});
fs.mkdirSync('dist');
for (const [file,html] of pages) fs.writeFileSync('dist/'+file, html);
fs.writeFileSync('dist/.nojekyll','');
fs.cpSync('assets','dist/assets',{recursive:true});
for (const f of ['styles.css','print.css','main.js']) fs.copyFileSync('src/'+f,'dist/'+f);
console.log('Built English and Spanish pages in dist/');
