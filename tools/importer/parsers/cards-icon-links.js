/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-icon-links (Highmark Wholecare quick-links bar).
 * Source: #quickLinksMenuContainer / .quick-links-menu .quickLinkMenuItems
 * Model: one row per quick link; cell 1 icon as :icon-name: token
 * (Material icon glyph name as-is, e.g. :find_in_page: -> /icons/find_in_page.svg), cell 2 the linked label.
 */
export default function parse(element, { document }) {
  const cells = [];

  const items = element.querySelectorAll('.quickLinkMenuItem');

  items.forEach((item) => {
    const link = item.querySelector('a[href]');
    const iconEl = item.querySelector('.quickLinkMaterialIcon');
    const nameEl = item.querySelector('.quickLinkMenuItemName');

    const label = (nameEl ? nameEl.textContent : (link ? link.textContent : ''))
      .replace(/\s+/g, ' ').trim();
    if (!label) return;

    // Icon cell: :icon_name: token from the Material icon glyph ligature.
    let iconCell = '';
    const glyph = iconEl ? iconEl.textContent.trim().toLowerCase() : '';
    if (glyph) {
      const p = document.createElement('p');
      p.textContent = `:${glyph.replace(/[^a-z0-9_-]+/g, '_')}:`;
      iconCell = p;
    } else {
      const img = item.querySelector('img');
      if (img) iconCell = img;
    }

    // Label cell: linked label text.
    const p = document.createElement('p');
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = label;
      p.append(a);
    } else {
      p.textContent = label;
    }

    cells.push([iconCell, p]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon-links', cells });
  element.replaceWith(block);
}
