/* eslint-disable */
/* global WebImporter */

/**
 * Highmark Wholecare sections transformer.
 * beforeTransform: insert <hr> section breaks (and temporary markers for
 * styled sections) while the parser target elements still exist.
 * afterTransform: add Section Metadata blocks for styled sections.
 */
const MARKER = 'data-excat-section-id';
const FIRST_MARKER = 'data-excat-first-section';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector in this DOM implementation; try the next one
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const sections = (payload && payload.template && payload.template.sections) || [];
  if (sections.length < 2) return;
  const document = element.ownerDocument || payload.document;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(element, section);
      if (!el) continue;
      if (i > 0) {
        const hr = document.createElement('hr');
        if (section.style) hr.setAttribute(MARKER, section.id);
        el.before(hr);
      } else if (section.style) {
        // Temporary marker only; removed in afterTransform so no empty section opens.
        const hr = document.createElement('hr');
        hr.setAttribute(MARKER, section.id);
        hr.setAttribute(FIRST_MARKER, 'true');
        el.before(hr);
      }
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;

      const metadata = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });

      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      const sectionEl = findSectionElement(element, section);

      if (sectionEl) {
        sectionEl.after(metadata);
      } else if (marker) {
        // Section element was replaced by a parser: place metadata at the end
        // of the content following the marker (before the next section break).
        let node = marker.nextElementSibling;
        let last = marker;
        while (node && node.tagName !== 'HR') {
          last = node;
          node = node.nextElementSibling;
        }
        last.after(metadata);
      }

      if (marker) {
        if (marker.hasAttribute(FIRST_MARKER)) {
          marker.remove();
        } else {
          marker.removeAttribute(MARKER);
        }
      }
    }
  }
}
