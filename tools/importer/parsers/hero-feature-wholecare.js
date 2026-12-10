/* eslint-disable */
/* global WebImporter */

/**
 * Wholecare secondary banner -> hero-feature (modern design).
 * Source: .secondary-banner .secondaryBannerContent
 * Row 1: photo — the banner's tablet crop (the couple fills the frame; the desktop crop
 *        carries a light wash meant for a light hero). Falls back to the <img>.
 * Row 2: eyebrow (italic paragraph), h1, intro paragraph (the source H2), bold CTA link.
 */
export default function parse(element, { document }) {
  const cells = [];
  const picture = element.querySelector('picture');
  const sources = picture ? [...picture.querySelectorAll('source[srcset]')] : [];
  const pick = (re) => {
    const s = sources.find((x) => re.test(x.getAttribute('media') || ''));
    return s ? s.getAttribute('srcset').split(',')[0].trim().split(/\s+/)[0] : null;
  };
  // desktop photo first, then the source's tablet and mobile crops (art direction)
  const desktop = pick(/min-width:\s*1025px/) || element.querySelector('img')?.getAttribute('src');
  const srcs = [desktop, pick(/min-width:\s*426px/), pick(/max-width:\s*425px/)].filter(Boolean);
  if (srcs.length) {
    cells.push([srcs.map((src) => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'Two smiling people looking at a laptop together';
      return img;
    })]);
  }

  const content = [];
  const eyebrow = document.createElement('p');
  const em = document.createElement('em');
  em.textContent = 'Provider Resource Center';
  eyebrow.append(em);
  content.push(eyebrow);

  const title = element.querySelector('h1');
  if (title) {
    const h1 = document.createElement('h1');
    h1.textContent = title.textContent.replace(/\s+/g, ' ').trim();
    content.push(h1);
  }
  const sub = element.querySelector('h2');
  if (sub) {
    const p = document.createElement('p');
    p.textContent = sub.textContent.replace(/\s+/g, ' ').trim();
    content.push(p);
  }
  const cta = element.querySelector('a.buttonComponent[href]');
  if (cta) {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    const a = document.createElement('a');
    a.href = cta.getAttribute('href');
    const label = [...cta.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    a.textContent = label ? label.charAt(0).toUpperCase() + label.slice(1) : 'Join our network';
    strong.append(a);
    p.append(strong);
    content.push(p);
  }
  cells.push([content]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-feature', cells });
  block.setAttribute('data-modern-role', 'hero');
  element.replaceWith(block);
}
