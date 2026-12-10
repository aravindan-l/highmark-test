/**
 * Section nav: one in-page link per row (#section-id). Renders a sticky tab bar and marks
 * the link of the section currently in view (aria-current="true").
 * @param {Element} block
 */
export default function decorate(block) {
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'On this page');
  const ul = document.createElement('ul');
  [...block.querySelectorAll('a[href]')].forEach((a) => {
    const li = document.createElement('li');
    li.append(a);
    ul.append(li);
  });
  nav.append(ul);
  block.replaceChildren(nav);

  const links = [...ul.querySelectorAll('a[href^="#"]')];
  const setCurrent = (id) => links.forEach((a) => {
    if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  if (links[0]) setCurrent(links[0].getAttribute('href').slice(1));

  // sections are decorated before blocks load, so their ids exist now
  const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  if (!targets.length || !('IntersectionObserver' in window)) return;
  const visible = new Map();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
    const first = targets.find((t) => visible.get(t.id));
    if (first) setCurrent(first.id);
  }, { rootMargin: '-80px 0px -55% 0px' });
  targets.forEach((t) => observer.observe(t));
}
