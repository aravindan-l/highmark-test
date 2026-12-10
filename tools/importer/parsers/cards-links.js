/* eslint-disable */
/* global WebImporter */

/**
 * Wholecare quick links bar -> cards-links (icon tiles).
 * Source: #quickLinksMenuContainer .quickLinkMenuItem
 * One row per link: :icon: token (Material glyph name) | linked label.
 */
export default function parse(element, { document }) {
  const cells = [];
  element.querySelectorAll('.quickLinkMenuItem').forEach((item) => {
    const link = item.querySelector('a[href]');
    const name = item.querySelector('.quickLinkMenuItemName');
    const label = (name || link || item).textContent.replace(/\s+/g, ' ').trim();
    if (!label) return;
    const glyph = (item.querySelector('.quickLinkMaterialIcon')?.textContent || '').trim().toLowerCase();
    const icon = document.createElement('p');
    icon.textContent = glyph ? `:${glyph.replace(/[^a-z0-9_-]+/g, '_')}:` : '';
    const p = document.createElement('p');
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = label;
      p.append(a);
    } else p.textContent = label;
    cells.push([icon.textContent ? icon : '', p]);
  });
  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-links', cells });
  block.setAttribute('data-modern-role', 'links');
  element.replaceWith(block);
}
