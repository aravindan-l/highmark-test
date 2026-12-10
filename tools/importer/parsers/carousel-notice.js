/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-notice (Highmark Wholecare notification band).
 * Source: .notification-block-component / #notificationBlockContent
 * Model: one row per slide; cell 1 optional icon (decorative bell omitted, left empty),
 * cell 2 linked heading + description paragraph(s) with inline links.
 * Region chips, arrows and dots are not authored content.
 */
export default function parse(element, { document }) {
  const cells = [];

  const slides = element.querySelectorAll('.notification-slides > .notification-region');

  slides.forEach((slide) => {
    const content = [];

    const titleLink = slide.querySelector('a.notification-title');
    if (titleLink) {
      const heading = document.createElement('h2');
      const a = document.createElement('a');
      a.href = titleLink.getAttribute('href');
      a.textContent = titleLink.textContent.replace(/\s+/g, ' ').trim();
      heading.append(a);
      content.push(heading);
    }

    const desc = slide.querySelector('.notification-desc');
    if (desc) {
      const paras = [...desc.querySelectorAll(':scope > p')];
      if (paras.length) {
        paras.forEach((p) => {
          if (p.textContent.trim()) content.push(p);
        });
      } else if (desc.textContent.trim()) {
        const p = document.createElement('p');
        p.append(...desc.childNodes);
        content.push(p);
      }
    }

    if (!content.length) return;
    // Decorative default bell icon (data: SVG) is omitted; icon cell stays empty.
    cells.push(['', content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-notice', cells });
  element.replaceWith(block);
}
