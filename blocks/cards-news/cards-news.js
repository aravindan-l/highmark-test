import { createOptimizedPicture } from '../../scripts/aem.js';

const CLS = 'cards-news';
const DATE_RE = /\b(\d{4}|\d{1,2}\/\d{1,2}\/\d{2,4})\b/;

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-news-list';

  [...block.querySelectorAll(':scope > div')].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture, img')) return;
    const li = document.createElement('li');
    li.className = `${CLS}-card`;

    const cells = [...row.querySelectorAll(':scope > div')];
    if (!cells.length) cells.push(row);

    const body = document.createElement('div');
    body.className = `${CLS}-card-body`;

    cells.forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) {
        cell.className = `${CLS}-card-image`;
        li.append(cell);
        return;
      }
      body.append(...cell.childNodes);
    });

    // wrap stray text nodes
    [...body.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.textContent.trim()) node.remove();
        else {
          const p = document.createElement('p');
          node.replaceWith(p);
          p.append(node);
        }
      }
    });

    // title: first heading, else first element containing a link
    let title = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (!title) title = [...body.children].find((el) => el.querySelector('a'));
    if (title) title.classList.add(`${CLS}-card-title`);

    // date: last element without a link that looks like a date (or simply the last plain text)
    const candidates = [...body.children].filter((el) => el !== title && !el.querySelector('a'));
    const date = candidates.reverse().find((el) => DATE_RE.test(el.textContent)) || null;
    if (date) {
      date.classList.add(`${CLS}-card-date`);
      body.append(date);
    }

    if (body.childElementCount) li.append(body);
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });

  block.replaceChildren(ul);
}
