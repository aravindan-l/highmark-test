import { decorateIconTokens } from '../../scripts/scripts.js';

/**
 * Cards (links): one row per tile — :icon: token (optional) | linked label.
 * Renders a list of tiles; the whole tile is clickable through its single link.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    decorateIconTokens(row);
    const icon = row.querySelector('.icon');
    const link = row.querySelector('a[href]');
    if (icon) {
      const badge = document.createElement('span');
      badge.className = 'cards-links-icon';
      badge.setAttribute('aria-hidden', 'true');
      // paint the icon in the theme colour through a mask (the SVG itself is single-colour)
      const name = [...icon.classList].find((c) => c.startsWith('icon-'))?.slice(5);
      if (name) badge.style.setProperty('--icon-mask', `url('${window.hlx.codeBasePath}/icons/${name}.svg')`);
      li.append(badge);
    }
    if (link) {
      link.className = 'cards-links-link';
      li.append(link);
    } else {
      const span = document.createElement('span');
      span.className = 'cards-links-link';
      span.textContent = row.textContent.trim();
      li.append(span);
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
}
