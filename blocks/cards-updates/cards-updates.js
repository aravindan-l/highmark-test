/**
 * Cards (updates): one row per notice — title (heading with link) and description.
 * Renders a list of notice cards with a decorative bell badge.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    const badge = document.createElement('span');
    badge.className = 'cards-updates-badge';
    badge.setAttribute('aria-hidden', 'true');
    li.append(badge);
    [...row.children].forEach((cell) => { while (cell.firstChild) li.append(cell.firstChild); });
    if (li.textContent.trim()) ul.append(li);
  });
  block.replaceChildren(ul);
}
