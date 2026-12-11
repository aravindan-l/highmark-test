/*
 * Header block
 * Reads the nav fragment (content/nav.plain.html) and renders it as:
 * - desktop (>= 992px): utility links, brand + tool links, hover megamenu navigation,
 *   site search and a dismissible announcement (five rows, laid out by a CSS grid);
 * - mobile: a top bar (hamburger + logo) whose full-screen menu holds the navigation,
 *   utility links, tool links and region picker, with slide-in sub-panels.
 * All copy, links and images come from the fragment; this file only adds structure,
 * controls and behaviour. Content nodes are never duplicated for the two layouts:
 * desktop dissolves the mobile wrappers with `display: contents`.
 */

// desktop layout starts at the source site's large breakpoint
const DESKTOP_QUERY = '(width >= 992px)';
const isDesktop = window.matchMedia(DESKTOP_QUERY);
const ANNOUNCEMENT_KEY = 'header-announcement-dismissed';
const MAIN_MENU_LABEL = 'Main Menu';

/**
 * Fetches the nav fragment: /content/nav.plain.html locally (aem up),
 * /nav.plain.html on DA / Edge Delivery.
 * @returns {Promise<{html: string, url: string}|null>}
 */
async function fetchNav() {
  // a page may name its own nav fragment (metadata "nav", e.g. /engen/nav); either way try
  // /content/<path>.plain.html first (local preview), then /<path>.plain.html (DA / EDS)
  const meta = document.head.querySelector('meta[name="nav"]')?.content;
  const custom = meta ? new URL(meta, window.location).pathname.replace(/^\/content(?=\/)/, '').replace(/\.plain\.html$/, '') : '';
  const candidates = custom
    ? [`/content${custom}.plain.html`, `${custom}.plain.html`, '/content/nav.plain.html', '/nav.plain.html']
    : ['/content/nav.plain.html', '/nav.plain.html'];
  // eslint-disable-next-line no-restricted-syntax
  for (const path of candidates) {
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(path);
    // eslint-disable-next-line no-await-in-loop
    if (resp.ok) return { html: await resp.text(), url: resp.url };
  }
  return null;
}

/**
 * Resolves relative image paths against the fragment URL so they work on any page depth.
 * @param {Element} root fragment root
 * @param {string} baseUrl URL the fragment was fetched from
 */
function resolveImages(root, baseUrl) {
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (!/^(https?:|data:|\/)/.test(src)) img.src = new URL(src, baseUrl).href;
    img.loading = 'eager';
  });
}

/**
 * Published nav markup wraps a list item's text in a paragraph when the item also holds a
 * nested list (`<li><p><a>…</a></p><ul>…</ul></li>`). Unwrap those paragraphs so every
 * list item reads the same whether the nav comes from the workspace or from Edge Delivery.
 * @param {Element} root fragment root
 */
function unwrapListParagraphs(root) {
  root.querySelectorAll('li > p').forEach((p) => p.replaceWith(...p.childNodes));
}

/**
 * Classifies a fragment section by its content.
 * @param {Element} section top-level section div
 * @returns {string} role name
 */
function sectionRole(section) {
  const list = section.querySelector(':scope > ul');
  const plainP = [...section.querySelectorAll(':scope > p')].find((p) => !p.querySelector('a, img'));
  if (list && plainP && !list.querySelector('li ul')) return 'region';
  if (list) {
    if (list.querySelector('li ul')) return 'sections';
    if (list.querySelector('a img')) return 'tools';
    return 'utility';
  }
  const links = section.querySelectorAll('a');
  if (links.length === 1 && links[0].querySelector('img') && !section.textContent.trim()) return 'brand';
  // a lone bold link: header call-to-action button
  if (links.length === 1 && links[0].closest('strong') && section.textContent.trim() === links[0].textContent.trim()) return 'cta';
  if (links.length === 1 && section.querySelectorAll('p').length >= 2 && !section.querySelector('img')) return 'search';
  if (section.querySelector('p') && !links.length) return 'announcement';
  return 'misc';
}

function isExternal(a) {
  try {
    const { host } = new URL(a.href, window.location.href);
    return host !== window.location.host && !/(^|\.)highmark\.com$/.test(host);
  } catch {
    return false;
  }
}

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

/**
 * Creates a mobile "back" control for a sub-panel.
 * @param {string} label text shown after the chevron
 * @param {Function} onBack handler
 */
function backButton(label, onBack) {
  const button = el('button', 'nav-back', { type: 'button' });
  button.append(el('span', 'nav-back-icon', { 'aria-hidden': 'true' }), document.createTextNode(label));
  button.addEventListener('click', onBack);
  return button;
}

/**
 * Creates a mobile chevron that opens a sub-panel.
 */
function chevronButton(className, label, controls) {
  return el('button', className, {
    type: 'button', 'aria-label': `Show ${label}`, 'aria-controls': controls, 'aria-expanded': 'false',
  });
}

/* ---------- megamenu (desktop hover) + sub-panels (mobile) ---------- */

function setOpen(item, open) {
  item.classList.toggle('is-open', open);
  item.querySelectorAll(':scope > a, :scope > .nav-drop-toggle, :scope > .nav-column-toggle, :scope > .nav-region-toggle')
    .forEach((c) => c.setAttribute('aria-expanded', String(open)));
}

function closeAllPanels(scope, except) {
  scope.querySelectorAll('.is-open').forEach((item) => {
    if (item !== except) setOpen(item, false);
  });
}

/**
 * Builds the main navigation: each top-level li with a nested list becomes a hover
 * trigger (desktop) / tap target (mobile) with a panel of link columns.
 * @param {Element} section fragment section with the nested list
 * @returns {Element}
 */
function buildSections(section) {
  const navSections = el('div', 'nav-sections');
  const list = section.querySelector(':scope > ul');
  list.classList.add('nav-sections-list', 'nav-list');
  navSections.append(list);

  [...list.children].forEach((item, index) => {
    const trigger = item.querySelector(':scope > a');
    const sub = item.querySelector(':scope > ul');
    const triggerLabel = trigger ? trigger.textContent.trim() : '';
    if (trigger) {
      trigger.classList.add('nav-trigger');
      const label = document.createElement('span');
      label.append(...trigger.childNodes);
      trigger.append(label);
    }
    if (!sub) return;

    item.classList.add('nav-drop');
    const panel = el('div', 'nav-panel', { id: `nav-panel-${index}` });
    panel.append(backButton(MAIN_MENU_LABEL, () => setOpen(item, false)));
    if (trigger) {
      const title = trigger.cloneNode(false);
      title.className = 'nav-panel-title';
      title.removeAttribute('aria-expanded');
      title.textContent = triggerLabel;
      panel.append(title);
    }

    sub.classList.add('nav-panel-columns');
    [...sub.children].forEach((col, colIndex) => {
      col.classList.add('nav-panel-column');
      const heading = col.querySelector(':scope > a');
      heading?.classList.add('nav-panel-heading');
      const links = col.querySelector(':scope > ul');
      if (!links) return;
      links.classList.add('nav-panel-links');
      links.querySelectorAll('a').forEach((a) => {
        if (isExternal(a)) {
          a.classList.add('is-external');
          a.target = '_blank';
          a.rel = 'noopener';
        }
      });
      // mobile level-3 sub-panel: back (to the section), title, links
      col.classList.add('has-links');
      const subId = `nav-panel-${index}-${colIndex}`;
      const subpanel = el('div', 'nav-subpanel', { id: subId });
      subpanel.append(backButton(triggerLabel || MAIN_MENU_LABEL, () => setOpen(col, false)));
      if (heading) {
        const title = heading.cloneNode(true);
        title.className = 'nav-panel-title';
        subpanel.append(title);
      }
      subpanel.append(links);
      const toggle = chevronButton('nav-column-toggle', heading ? heading.textContent.trim() : 'links', subId);
      toggle.addEventListener('click', () => setOpen(col, true));
      heading?.addEventListener('click', (e) => {
        if (isDesktop.matches) return;
        e.preventDefault();
        setOpen(col, true);
      });
      col.append(toggle, subpanel);
    });
    panel.append(sub);
    item.append(panel);

    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', panel.id);
      // mobile: tapping the label opens the sub-panel, like the chevron (source behaviour)
      trigger.addEventListener('click', (e) => {
        if (isDesktop.matches) return;
        e.preventDefault();
        setOpen(item, true);
      });
    }
    const toggle = chevronButton('nav-drop-toggle', triggerLabel || 'submenu', panel.id);
    toggle.addEventListener('click', () => setOpen(item, true));
    trigger?.after(toggle);

    // desktop: hover / keyboard focus opens the megamenu
    item.addEventListener('mouseenter', () => {
      if (!isDesktop.matches) return;
      closeAllPanels(navSections, item);
      setOpen(item, true);
    });
    item.addEventListener('mouseleave', () => { if (isDesktop.matches) setOpen(item, false); });
    item.addEventListener('focusin', () => {
      if (!isDesktop.matches) return;
      closeAllPanels(navSections, item);
      setOpen(item, true);
    });
    item.addEventListener('focusout', (e) => {
      if (isDesktop.matches && !item.contains(e.relatedTarget)) setOpen(item, false);
    });
  });

  navSections.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isDesktop.matches) {
      const open = navSections.querySelector('.nav-drop.is-open > a');
      closeAllPanels(navSections);
      open?.focus();
    }
  });
  return navSections;
}

/* ---------- region picker (mobile menu) ---------- */

function buildRegion(section) {
  const title = [...section.querySelectorAll(':scope > p')].find((p) => !p.querySelector('a, img'));
  const options = section.querySelector(':scope > ul');
  const first = options?.querySelector('a');
  if (!options || !first) return null;

  const region = el('div', 'nav-region');
  const list = el('ul');
  const item = el('li', 'nav-region-item');
  const toggle = chevronButton('nav-region-toggle', title ? title.textContent.trim() : 'options', 'nav-region-panel');
  const current = el('span', 'nav-region-current');
  current.textContent = first.textContent.trim();
  toggle.append(current);
  toggle.addEventListener('click', () => setOpen(item, true));

  const subpanel = el('div', 'nav-subpanel', { id: 'nav-region-panel' });
  subpanel.append(backButton(MAIN_MENU_LABEL, () => setOpen(item, false)));
  if (title) {
    title.className = 'nav-panel-title';
    subpanel.append(title);
  }
  options.classList.add('nav-panel-links', 'nav-region-options');
  options.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (a.getAttribute('href') === '#') e.preventDefault();
      current.textContent = a.textContent.trim();
      setOpen(item, false);
    });
  });
  subpanel.append(options);
  item.append(toggle, subpanel);
  list.append(item);
  region.append(list);
  return region;
}

/* ---------- search ---------- */

/**
 * Builds the site search form from a section holding the placeholder text and a
 * link whose href is the results page and whose text is the button label.
 * @param {Element} section
 * @returns {Element}
 */
function buildSearch(section) {
  const link = section.querySelector('a');
  const placeholder = [...section.querySelectorAll('p')].find((p) => !p.querySelector('a'))?.textContent.trim() || '';
  const buttonLabel = link ? link.textContent.trim() : 'Search';
  const wrapper = el('div', 'nav-search');
  const form = el('form', 'nav-search-form', { role: 'search', method: 'get' });
  form.action = link ? link.getAttribute('href') : '/search';

  const label = el('label', 'nav-search-label', { for: 'nav-search-input' });
  label.textContent = placeholder || buttonLabel;

  const input = el('input', '', {
    type: 'search', id: 'nav-search-input', name: 'q', placeholder, autocomplete: 'off', maxlength: '256',
  });

  // the source results page expects a filter (All | CPT Codes); default to All
  const filter = el('input', '', { type: 'hidden', name: 'filter', value: 'All' });

  const button = el('button', 'nav-search-button', { type: 'submit', 'aria-label': buttonLabel });
  const text = el('span', 'nav-search-button-text');
  text.textContent = buttonLabel;
  button.append(el('span', 'nav-search-icon', { 'aria-hidden': 'true' }), text);

  form.append(label, input, filter, button);
  wrapper.append(form);
  return wrapper;
}

/* ---------- announcement ---------- */

function buildAnnouncement(section) {
  if (sessionStorage.getItem(ANNOUNCEMENT_KEY)) return null;
  const paragraphs = [...section.querySelectorAll('p')];
  const closeP = paragraphs.find((p) => p.querySelector('img') && !p.textContent.trim());
  const message = paragraphs.find((p) => p !== closeP);
  if (!message) return null;

  const wrapper = el('div', 'nav-announcement');
  const inner = el('div', 'nav-announcement-inner');
  const icon = message.querySelector('img');
  if (icon) {
    icon.classList.add('nav-announcement-icon');
    icon.setAttribute('aria-hidden', 'true');
  }
  message.classList.add('nav-announcement-text');
  inner.append(message);

  const close = el('button', 'nav-announcement-close', { type: 'button' });
  const closeImg = closeP?.querySelector('img');
  close.setAttribute('aria-label', closeImg?.alt || 'Close');
  if (closeImg) {
    closeImg.alt = '';
    close.append(closeImg);
  }
  close.addEventListener('click', () => {
    sessionStorage.setItem(ANNOUNCEMENT_KEY, '1');
    wrapper.remove();
  });
  inner.append(close);
  wrapper.append(inner);
  return wrapper;
}

/* ---------- mobile menu ---------- */

function toggleMenu(nav, force) {
  const open = typeof force === 'boolean' ? force : nav.getAttribute('aria-expanded') !== 'true';
  nav.setAttribute('aria-expanded', String(open));
  const button = nav.querySelector('.nav-hamburger button');
  button?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  button?.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('nav-menu-open', open && !isDesktop.matches);
  if (!open) closeAllPanels(nav);
  if (open && !isDesktop.matches) window.scrollTo(0, 0);
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  if (!fragment) return;
  const source = document.createElement('div');
  source.innerHTML = fragment.html;
  resolveImages(source, fragment.url);
  unwrapListParagraphs(source);

  const roles = {};
  [...source.querySelectorAll(':scope > div')].forEach((section) => {
    const role = sectionRole(section);
    if (!roles[role]) roles[role] = section;
  });

  block.textContent = '';
  const nav = el('nav', '', { id: 'nav', 'aria-label': 'Main', 'aria-expanded': 'false' });

  // top bar: hamburger (mobile) + brand
  const mainRow = el('div', 'nav-main-row');
  const hamburger = el('div', 'nav-hamburger');
  const hamburgerButton = el('button', '', {
    type: 'button', 'aria-controls': 'nav-menu', 'aria-expanded': 'false', 'aria-label': 'Open navigation',
  });
  hamburgerButton.append(el('span', 'nav-hamburger-icon', { 'aria-hidden': 'true' }));
  hamburgerButton.addEventListener('click', () => toggleMenu(nav));
  hamburger.append(hamburgerButton);
  mainRow.append(hamburger);
  if (roles.brand) {
    const brand = el('div', 'nav-brand');
    brand.append(...roles.brand.childNodes);
    mainRow.append(brand);
  }
  nav.append(mainRow);

  // menu: navigation, utility links, tool links, region (a full-screen menu on mobile;
  // its children take their own grid rows on desktop)
  const menu = el('div', 'nav-menu', { id: 'nav-menu' });
  let navSections;
  if (roles.sections) {
    navSections = buildSections(roles.sections);
    menu.append(navSections);
  }
  if (roles.utility) {
    const utility = el('div', 'nav-utility');
    utility.append(...roles.utility.childNodes);
    menu.append(utility);
  }
  if (roles.tools) {
    const tools = el('div', 'nav-tools');
    tools.append(...roles.tools.childNodes);
    tools.querySelectorAll('img').forEach((img) => img.setAttribute('aria-hidden', 'true'));
    menu.append(tools);
  }
  if (roles.cta) {
    const cta = el('div', 'nav-cta');
    const link = roles.cta.querySelector('a');
    link.className = 'button primary';
    cta.append(link);
    menu.append(cta);
  }
  if (roles.region) {
    const region = buildRegion(roles.region);
    if (region) menu.append(region);
  }
  nav.append(menu);

  // site search
  if (roles.search) nav.append(buildSearch(roles.search));

  // dismissible announcement
  if (roles.announcement) {
    const announcement = buildAnnouncement(roles.announcement);
    if (announcement) nav.append(announcement);
  }

  nav.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, false);
      hamburgerButton.focus();
    }
  });

  // reset menus when crossing the desktop breakpoint
  isDesktop.addEventListener('change', () => toggleMenu(nav, false));
  toggleMenu(nav, false);

  const navWrapper = el('div', 'nav-wrapper');
  navWrapper.append(nav);
  block.append(navWrapper);
}
