/**
 * Cards (steps): one row per step — cell 1 = step number, cell 2 = h3 + text.
 * Renders an ordered list (the numbers are shown as badges, hidden from assistive tech
 * because the list order already conveys them).
 * @param {Element} block
 */
export default function decorate(block) {
  const ol = document.createElement('ol');
  [...block.children].forEach((row) => {
    const [numCell, bodyCell] = row.children;
    const li = document.createElement('li');
    if (numCell && bodyCell) {
      const badge = document.createElement('span');
      badge.className = 'cards-steps-number';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = numCell.textContent.trim();
      li.append(badge);
      while (bodyCell.firstChild) li.append(bodyCell.firstChild);
    } else if (numCell) {
      while (numCell.firstChild) li.append(numCell.firstChild);
    }
    ol.append(li);
  });
  block.replaceChildren(ol);
}
