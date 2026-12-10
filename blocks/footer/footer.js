/*
 * Footer block
 * Reads the footer fragment (content/footer.plain.html) and renders a main band
 * (brand logo + link columns) and a disclaimer band. All copy, links and images
 * come from the fragment; this file only adds structure and behaviour.
 */

/**
 * Fetches the footer fragment: /content/footer.plain.html locally (aem up),
 * /footer.plain.html on DA / Edge Delivery.
 * @returns {Promise<{html: string, url: string}|null>}
 */
async function fetchFooter() {
  // a page may name its own footer fragment (metadata "footer", e.g. /engen/footer); either
  // way try /content/<path>.plain.html first (local preview), then /<path>.plain.html (DA / EDS)
  const meta = document.head.querySelector('meta[name="footer"]')?.content;
  const custom = meta ? new URL(meta, window.location).pathname.replace(/^\/content(?=\/)/, '').replace(/\.plain\.html$/, '') : '';
  const candidates = custom
    ? [`/content${custom}.plain.html`, `${custom}.plain.html`, '/content/footer.plain.html', '/footer.plain.html']
    : ['/content/footer.plain.html', '/footer.plain.html'];
  // eslint-disable-next-line no-restricted-syntax
  for (const path of candidates) {
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(path);
    // eslint-disable-next-line no-await-in-loop
    if (resp.ok) return { html: await resp.text(), url: resp.url };
  }
  return null;
}

// the source shows static link columns from 1200px; below that, each column is an accordion
const isDesktop = window.matchMedia('(width >= 1200px)');

/**
 * Keeps the column toggles honest for assistive tech: on desktop the lists are always
 * visible, so the toggles leave the tab order and report expanded.
 * @param {Element} block footer block
 */
function syncToggles(block) {
  block.querySelectorAll('.footer-column-toggle').forEach((toggle) => {
    const column = toggle.closest('.footer-column');
    if (isDesktop.matches) {
      toggle.setAttribute('tabindex', '-1');
      toggle.setAttribute('aria-disabled', 'true');
      toggle.setAttribute('aria-expanded', 'true');
    } else {
      toggle.removeAttribute('tabindex');
      toggle.removeAttribute('aria-disabled');
      toggle.setAttribute('aria-expanded', String(column.classList.contains('is-open')));
    }
  });
}

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function resolveImages(root, baseUrl) {
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (!/^(https?:|data:|\/)/.test(src)) img.src = new URL(src, baseUrl).href;
  });
}

// first path segment of the current site (local previews live under /content)
let fragmentRoot = null;
function siteRoot() {
  if (fragmentRoot) return fragmentRoot;
  const segments = window.location.pathname.replace(/^\/content(?=\/)/, '').split('/').filter(Boolean);
  return segments.length ? `/${segments[0]}` : '/';
}

/**
 * The site section the footer belongs to: first path segment of its own site-relative
 * links (e.g. /wholecare/legal-information -> /wholecare), so pages outside that section
 * (e.g. /wholecare-modern) still recognise sister-host links into it as same-site.
 */
function detectFragmentRoot(root) {
  const local = [...root.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href'))
    .find((href) => !href.startsWith('//'));
  const segment = local && local.replace(/^\/content(?=\/)/, '').split('/').filter(Boolean)[0];
  fragmentRoot = segment ? `/${segment}` : null;
}

/**
 * A link is external when it leaves this host and is not part of this site's
 * section on a sister host (e.g. www.highmark.com/wholecare/...).
 */
function isExternal(a) {
  try {
    const url = new URL(a.href, window.location.href);
    if (url.host === window.location.host) return false;
    const root = siteRoot();
    return root === '/' || !(url.pathname === root || url.pathname.startsWith(`${root}/`));
  } catch {
    return false;
  }
}

/**
 * Groups a section's heading + list pairs into link columns.
 * @param {Element} section fragment section with headings followed by lists
 * @returns {Element}
 */
function buildColumns(section) {
  const columns = el('div', 'footer-columns');
  let column = null;
  [...section.children].forEach((child, index) => {
    if (/^H[1-6]$/.test(child.tagName)) {
      column = el('div', 'footer-column');
      const title = el('p', 'footer-column-title');
      title.append(...child.childNodes);
      const toggle = el('button', 'footer-column-toggle', {
        type: 'button', 'aria-expanded': 'false',
      });
      toggle.append(title);
      toggle.addEventListener('click', () => {
        if (isDesktop.matches) return;
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.closest('.footer-column').classList.toggle('is-open', open);
      });
      column.append(toggle);
      columns.append(column);
    } else if (child.tagName === 'UL') {
      if (!column) {
        column = el('div', 'footer-column');
        columns.append(column);
      }
      child.classList.add('footer-links');
      child.id = `footer-links-${index}`;
      // point the column's toggle at the list it actually controls
      column.querySelector('.footer-column-toggle')?.setAttribute('aria-controls', child.id);
      child.querySelectorAll('a').forEach((a) => {
        if (isExternal(a)) {
          a.classList.add('is-external');
          a.target = '_blank';
          a.rel = 'noopener';
        }
      });
      column.append(child);
      column = null;
    }
  });
  return columns;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooter();
  if (!fragment) return;
  const source = document.createElement('div');
  source.innerHTML = fragment.html;
  resolveImages(source, fragment.url);
  detectFragmentRoot(source);

  const sections = [...source.querySelectorAll(':scope > div')];
  const brandSection = sections.find((s) => s.querySelector('img') && !s.querySelector('ul'));
  const linksSection = sections.find((s) => s.querySelector('ul'));
  const disclaimerSection = sections.find(
    (s) => s !== brandSection && s !== linksSection && s.textContent.trim(),
  );

  block.textContent = '';

  const main = el('div', 'footer-main');
  const inner = el('div', 'footer-main-inner');
  if (brandSection) {
    const brand = el('div', 'footer-brand');
    brand.append(...brandSection.childNodes);
    inner.append(brand);
  }
  if (linksSection) inner.append(buildColumns(linksSection));
  main.append(inner);
  block.append(main);
  syncToggles(block);
  isDesktop.addEventListener('change', () => syncToggles(block));

  if (disclaimerSection) {
    const disclaimer = el('div', 'footer-disclaimer');
    const disclaimerInner = el('div', 'footer-disclaimer-inner');
    disclaimerInner.append(...disclaimerSection.childNodes);
    disclaimer.append(disclaimerInner);
    block.append(disclaimer);
  }
}
