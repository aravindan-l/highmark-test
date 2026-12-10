/* eslint-disable */
/* global WebImporter */

/**
 * Wholecare homepage -> modernized page (enGen design system, Wholecare branding).
 * afterTransform (parsers have produced hero-feature, cards-updates, cards-links and
 * cards-articles): rebuild the page in the design's section order and add what the new
 * design needs around the source content:
 *   hero | in-page tabs | Latest updates | Quick links (dark) | Newsfeed | Join CTA (band)
 * plus section metadata (style / id) and page metadata (Title, Description, Theme).
 * Section eyebrows/headings marked NEW below do not exist on the source page.
 */
export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  const { document } = payload;
  const find = (role) => element.querySelector(`[data-modern-role="${role}"]`);
  const hero = find('hero');
  const updates = find('updates');
  const links = find('links');
  const articles = find('articles');
  if (!hero) return; // not the Wholecare homepage shape: leave the page alone

  const text = (sel) => element.querySelector(sel)?.textContent.replace(/\s+/g, ' ').trim() || '';
  const newsHeading = text('h2.newscardsheader') || 'Newsfeed';
  const viewAll = element.querySelector('.view-all-container a[href]');
  const heroCta = hero.querySelector('strong a[href]');
  const heroSub = [...hero.querySelectorAll('p')].map((p) => p.textContent.trim()).find((t) => /join our network/i.test(t)) || '';

  const el = (tag, txt) => { const n = document.createElement(tag); if (txt) n.textContent = txt; return n; };
  const eyebrow = (txt) => { const p = el('p'); p.append(el('em', txt)); return p; };
  const meta = (rows) => WebImporter.Blocks.createBlock(document, { name: 'Section Metadata', cells: rows });
  const link = (href, label) => { const a = el('a', label); a.href = href; return a; };

  const out = [];
  const section = (...nodes) => { if (out.length) out.push(el('hr')); out.push(...nodes.filter(Boolean)); };

  section(hero);
  section(WebImporter.Blocks.createBlock(document, {
    name: 'section-nav',
    cells: [[link('#updates', 'Latest updates')], [link('#quick-links', 'Quick links')], [link('#newsfeed', 'Newsfeed')]],
  }));
  if (updates) {
    section(eyebrow('Provider notices') /* NEW */, el('h2', 'Latest updates') /* NEW */, updates,
      meta([['style', 'light'], ['id', 'updates']]));
  }
  if (links) {
    section(eyebrow('Quick links') /* NEW */, el('h2', 'Tools and resources for providers') /* NEW */, links,
      meta([['style', 'dark'], ['id', 'quick-links']]));
  }
  if (articles) {
    const nodes = [eyebrow('Provider news') /* NEW */, el('h2', newsHeading), articles];
    if (viewAll) {
      const p = el('p');
      const em = el('em');
      em.append(link(viewAll.getAttribute('href'), 'View all news'));
      p.append(em);
      nodes.push(p);
    }
    nodes.push(meta([['id', 'newsfeed']]));
    section(...nodes);
  }
  if (heroCta) {
    const [, rest] = heroSub.split(/\s+-\s+/);
    const p = el('p', rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : '');
    const btn = el('p');
    const strong = el('strong');
    strong.append(link(heroCta.getAttribute('href'), heroCta.textContent.trim()));
    btn.append(strong);
    section(el('h2', 'Join our network'), p.textContent ? p : null, btn, meta([['style', 'band, cta']]));
  }

  // page metadata: source title/description/image (the cleanup transformer has already
  // removed <title>, so read the share tags too) + the theme layers of the new design
  const head = document.head;
  const metaContent = (sel) => head.querySelector(sel)?.getAttribute('content')?.trim() || '';
  const title = metaContent('meta[property="og:title"]') || metaContent('meta[name="twitter:title"]')
    || head.querySelector('title')?.textContent.trim() || 'Highmark Wholecare Provider Resource Center';
  const description = metaContent('meta[name="description"]') || metaContent('meta[property="og:description"]');
  const image = metaContent('meta[property="og:image"]');
  const pageMeta = { Title: title };
  if (description) pageMeta.Description = description;
  if (image) {
    const img = el('img');
    img.src = image;
    pageMeta.Image = img;
  }
  pageMeta.Theme = 'engen, wholecare-modern';
  out.push(el('hr'), WebImporter.Blocks.createBlock(document, { name: 'Metadata', cells: pageMeta }));
  // keep createMetadata from emitting a second metadata table
  head.querySelectorAll('title, meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')
    .forEach((n) => n.remove());

  out.forEach((n) => n.removeAttribute && n.removeAttribute('data-modern-role'));
  element.replaceChildren(...out);
}
