/**
 * Breadcrumb: one row per crumb (a link, or plain text for the current page).
 * Renders nav[aria-label=Breadcrumb] > ol > li; the last crumb is the current page.
 * @param {Element} block
 */
export default function decorate(block) {
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Breadcrumb');
  const ol = document.createElement('ol');
  const rows = [...block.children].filter((row) => row.textContent.trim());
  rows.forEach((row, i) => {
    const li = document.createElement('li');
    const link = row.querySelector('a');
    const last = i === rows.length - 1;
    if (link && !last) {
      li.append(link);
    } else {
      const span = document.createElement('span');
      span.textContent = (link || row).textContent.trim();
      span.setAttribute('aria-current', 'page');
      li.append(span);
    }
    ol.append(li);
  });
  nav.append(ol);
  block.replaceChildren(nav);
}
