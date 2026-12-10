/**
 * Stats: one row per figure (value | label). Renders a list of figures.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const [valueCell, labelCell] = row.children;
    if (!valueCell) return;
    const li = document.createElement('li');
    const value = document.createElement('p');
    value.className = 'stats-value';
    value.textContent = valueCell.textContent.trim();
    li.append(value);
    if (labelCell && labelCell.textContent.trim()) {
      const label = document.createElement('p');
      label.className = 'stats-label';
      label.textContent = labelCell.textContent.trim();
      li.append(label);
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
}
