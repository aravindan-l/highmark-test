import { decorateIconTokens } from '../../scripts/scripts.js';

/**
 * Cards (features): one row per card — cell 1 = :icon: paragraph (optional),
 * cell 2 = h3 + checklist. Renders a list of cards.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    [...row.children].forEach((cell) => {
      decorateIconTokens(cell);
      const icon = cell.querySelector('.icon');
      if (icon && !cell.textContent.trim()) {
        icon.setAttribute('aria-hidden', 'true');
        icon.classList.add('cards-feature-icon');
        // paint the icon in the theme colour through a mask (the SVG itself is black)
        const name = [...icon.classList].find((c) => c.startsWith('icon-'))?.slice(5);
        if (name) icon.style.setProperty('--icon-mask', `url('${window.hlx.codeBasePath}/icons/${name}.svg')`);
        li.append(icon);
      } else {
        while (cell.firstChild) li.append(cell.firstChild);
      }
    });
    ul.append(li);
  });
  block.replaceChildren(ul);
}
