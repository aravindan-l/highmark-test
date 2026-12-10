/* eslint-disable */
/* global WebImporter */

/**
 * Wholecare notification carousel -> cards-updates (all notices shown as cards).
 * Source: .notification-block-component, one .notification-region per notice.
 * One row per notice: h3 with the title link, then the description paragraph(s).
 */
export default function parse(element, { document }) {
  const cells = [];
  element.querySelectorAll('.notification-slides > .notification-region').forEach((slide) => {
    const content = [];
    const titleLink = slide.querySelector('a.notification-title');
    if (titleLink) {
      const h3 = document.createElement('h3');
      const a = document.createElement('a');
      a.href = titleLink.getAttribute('href');
      a.textContent = titleLink.textContent.replace(/\s+/g, ' ').trim();
      h3.append(a);
      content.push(h3);
    }
    const desc = slide.querySelector('.notification-desc');
    if (desc) {
      const paras = [...desc.querySelectorAll(':scope > p')].filter((p) => p.textContent.trim());
      if (paras.length) content.push(...paras);
      else if (desc.textContent.trim()) {
        const p = document.createElement('p');
        p.append(...desc.childNodes);
        content.push(p);
      }
    }
    if (content.length) cells.push([content]);
  });
  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-updates', cells });
  block.setAttribute('data-modern-role', 'updates');
  element.replaceWith(block);
}
