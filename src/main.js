// Reveal on scroll (with fallbacks) + active nav link
const items = [...document.querySelectorAll('.reveal')];
const showAll = () => items.forEach(el => el.classList.add('in'));
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { threshold: 0.12 });
  items.forEach(el => reveal.observe(el));
  setTimeout(showAll, 4000); // safety net if the observer never fires
} else {
  showAll();
}

const links = [...document.querySelectorAll('.nav nav a')];
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));
}
