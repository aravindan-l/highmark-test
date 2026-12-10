import { createOptimizedPicture, decorateIcons } from '../../scripts/aem.js';

const CLS = 'cards-icon-links';
const TOKEN = /:([a-z0-9][a-z0-9_-]*):/i;

/**
 * Turns a plain-text :icon-name: token into span.icon.icon-<name> (EDS icon markup).
 * @param {string} name icon name
 * @returns {HTMLSpanElement}
 */
function createIcon(name) {
  const span = document.createElement('span');
  span.className = `icon icon-${name.toLowerCase()}`;
  return span;
}

/**
 * Replaces the first :icon-name: token found in the cell's text nodes with an icon span.
 * @param {Element} cell
 * @returns {HTMLSpanElement|null} the icon span, removed from the cell
 */
function extractTokenIcon(cell) {
  const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const match = node.textContent.match(TOKEN);
    if (match) {
      node.textContent = node.textContent.replace(match[0], '');
      return createIcon(match[1]);
    }
    node = walker.nextNode();
  }
  return null;
}

function hasMedia(el) {
  return !!el.querySelector('picture, img, svg, span.icon');
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = `${CLS}-list`;

  [...block.querySelectorAll(':scope > div')].forEach((row) => {
    const cells = [...row.querySelectorAll(':scope > div')];
    if (!cells.length) cells.push(row);
    if (!row.textContent.trim() && !hasMedia(row)) return;

    const li = document.createElement('li');
    li.className = `${CLS}-item`;

    const icon = document.createElement('span');
    icon.className = `${CLS}-icon`;
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = `${CLS}-label`;

    cells.forEach((cell) => {
      // media icons (picture, img, svg or an already-decorated span.icon)
      const media = cell.querySelector('span.icon, picture, svg') || cell.querySelector('img');
      if (media && !icon.childElementCount) icon.append(media);
      // plain-text :icon-name: tokens
      if (!icon.childElementCount) {
        const tokenIcon = extractTokenIcon(cell);
        if (tokenIcon) icon.append(tokenIcon);
      }
      if (cell.textContent.trim() || cell.querySelector('a[href]')) label.append(...cell.childNodes);
    });

    const link = label.querySelector('a[href]') || icon.querySelector('a[href]');
    const labelText = label.textContent.replace(/\s+/g, ' ').trim();

    let target = li;
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      if (link.target) a.target = link.target;
      if (link.rel) a.rel = link.rel;
      li.append(a);
      target = a;
    }

    // unwrap paragraphs/links/headings so the label is plain text inside the item link
    label.textContent = labelText;
    if (icon.childElementCount) {
      icon.querySelectorAll('a').forEach((a) => a.replaceWith(...a.childNodes));
      target.append(icon);
    }
    if (labelText) target.append(label);
    ul.append(li);
  });

  decorateIcons(ul);

  // icons are recoloured on hover through a CSS mask of the same SVG
  ul.querySelectorAll(`.${CLS}-icon .icon img`).forEach((img) => {
    img.closest(`.${CLS}-icon`).style.setProperty('--icon-mask', `url("${img.src}")`);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '96' }]));
  });

  block.replaceChildren(ul);
}
