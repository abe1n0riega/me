const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const printButton = document.querySelector('#print');
const language = document.querySelector('.langs a');
const links = [...nav.querySelectorAll('a')];
const targets = links.map(link=>document.querySelector(link.hash));
const narrow = matchMedia('(max-width: 55rem)');
const setMenu = open => {
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
};
menu.hidden = false;
nav.classList.add('collapsible');
menu.addEventListener('click',()=>{
  const open = !nav.classList.contains('open');
  setMenu(open);
  if(open) links[0].focus();
});
narrow.addEventListener('change',()=>setMenu(false));
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){
    setMenu(false);
    menu.focus();
  }
});
nav.addEventListener('focusout',event=>{
  if(event.relatedTarget && !nav.contains(event.relatedTarget) && !menu.contains(event.relatedTarget)) setMenu(false);
});
printButton.hidden=false;
printButton.addEventListener('click',()=>window.print());

// Match the current section even when the last one is shorter than the viewport.
function updateSection(){
  const bottom = window.scrollY+innerHeight >= document.documentElement.scrollHeight-3;
  const active = bottom ? links.length-1 : Math.max(0,targets.findLastIndex(section=>section.getBoundingClientRect().top<=innerHeight*.31));
  links.forEach((link,i)=>{
    if(i===active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  language.hash = active===0 ? '' : links[active].hash;
}
let queued=false;
function scheduleUpdate(){
  if(queued) return;
  queued=true;
  requestAnimationFrame(()=>{queued=false;updateSection()});
}
addEventListener('scroll',scheduleUpdate,{passive:true});
addEventListener('resize',scheduleUpdate);
document.addEventListener('toggle',scheduleUpdate,true);
updateSection();
