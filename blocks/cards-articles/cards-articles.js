/**
 * Cards (articles): one row per article — date paragraph and a heading with the link.
 * Renders a list of article cards; the whole card is clickable through its title link.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    [...row.children].forEach((cell) => { while (cell.firstChild) li.append(cell.firstChild); });
    const heading = li.querySelector('h1, h2, h3, h4, h5, h6');
    [...li.querySelectorAll('p')].forEach((p) => {
      if (!p.querySelector('a') && p.textContent.trim().length < 40) {
        const time = document.createElement('p');
        time.className = 'cards-articles-date';
        time.textContent = p.textContent.trim();
        p.replaceWith(time);
      }
    });
    // date reads after the title for screen readers, but shows above it
    if (heading) li.prepend(heading);
    if (li.textContent.trim()) ul.append(li);
  });
  block.replaceChildren(ul);
}
