/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-split-photo (Highmark Wholecare secondary banner).
 * Source: .secondary-banner .secondaryBannerContent / .secondary-banner
 * Model (1 column): row 1 background photo; then H1 title, optional H2 subheading,
 * CTA link (bold = button). The block JS merges all text rows into one content
 * area, so the CTA is emitted as its own row.
 *
 * Note: the "Authentication Required" .tooltipHide span inside the CTA is removed
 * by the highmark-cleanup transformer (beforeTransform) before this parser runs.
 */
export default function parse(element, { document }) {
  const cells = [];

  // Background photo: desktop image inside the banner picture.
  const img = element.querySelector('picture img.desktopImage')
    || element.querySelector('img.desktopImage')
    || element.querySelector('picture img');
  if (img) {
    const image = document.createElement('img');
    image.src = img.getAttribute('src');
    image.alt = img.getAttribute('alt') || '';
    const media = [image];
    // Art-directed crops: the source <picture> also carries tablet and mobile images
    // (sources for max-width 1024px and 425px). Emit them after the desktop image so the
    // block can serve each at its breakpoint and keep the original proportions.
    const picture = img.closest('picture');
    const desktopSrc = image.src;
    if (picture) {
      const extra = [...picture.querySelectorAll('source[srcset]')]
        .map((source) => ({ media: source.getAttribute('media') || '', src: source.getAttribute('srcset').split(',')[0].trim().split(/\s+/)[0] }))
        .filter((s) => s.src && s.src !== desktopSrc && !/min-width:\s*1025px/.test(s.media));
      // tablet first, then mobile
      extra.sort((a, b) => (/max-width:\s*425px/.test(a.media) ? 1 : 0) - (/max-width:\s*425px/.test(b.media) ? 1 : 0));
      extra.forEach((s) => {
        const crop = document.createElement('img');
        crop.src = s.src;
        crop.alt = image.alt;
        media.push(crop);
      });
    }
    cells.push([media]);
  }

  const headings = [];
  const title = element.querySelector('h1.bannerHeadingText') || element.querySelector('h1');
  if (title) {
    const h1 = document.createElement('h1');
    h1.textContent = title.textContent.replace(/\s+/g, ' ').trim();
    headings.push(h1);
  }

  const subtitle = element.querySelector('h2.bannerSubHeadingText') || element.querySelector('h2');
  if (subtitle && subtitle.textContent.trim()) {
    const h2 = document.createElement('h2');
    h2.textContent = subtitle.textContent.replace(/\s+/g, ' ').trim();
    headings.push(h2);
  }
  if (headings.length) cells.push([headings]);

  const ctas = [];
  element.querySelectorAll('.buttonGroup a.buttonComponent[href]').forEach((cta) => {
    if (!cta.textContent.trim()) return;
    const a = document.createElement('a');
    a.href = cta.getAttribute('href');
    a.append(...cta.childNodes);
    const p = document.createElement('p');
    if (cta.classList.contains('solidButton')) {
      const strong = document.createElement('strong');
      strong.append(a);
      p.append(strong);
    } else {
      p.append(a);
    }
    ctas.push(p);
  });
  if (ctas.length) cells.push([ctas]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-split-photo', cells });
  element.replaceWith(block);
}
