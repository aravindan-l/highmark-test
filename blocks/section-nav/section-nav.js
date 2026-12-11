import { toClassName } from '../../scripts/aem.js';

/**
 * Finds the section a tab points to. Uses the link's #id when it has one; otherwise (a link
 * whose #id was lost on the way to publishing, e.g. rewritten to "/") falls back to the
 * section whose id matches the tab label, then to the section headed by the tab label.
 * @param {HTMLAnchorElement} a tab link
 * @returns {string} target id, or '' when nothing on the page matches
 */
function targetId(a) {
  let url;
  try { url = new URL(a.getAttribute('href') || '', window.location.href); } catch { return ''; }
  const samePage = url.pathname === window.location.pathname;
  if (samePage && url.hash.length > 1) return decodeURIComponent(url.hash.slice(1));
  // only repair links that go nowhere useful: the site root or this same page
  if (url.origin !== window.location.origin || !(samePage || url.pathname === '/')) return '';

  const label = a.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
  if (!label) return '';
  const slug = toClassName(label);
  const sections = [...document.querySelectorAll('main .section[id]')];
  const section = sections.find((s) => s.id === slug)
    || sections.find((s) => [...s.querySelectorAll('h2')]
      .some((h) => h.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === label));
  if (section) return section.id;
  return document.getElementById(slug) ? slug : '';
}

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
    const id = targetId(a);
    if (id) a.setAttribute('href', `#${id}`);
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
