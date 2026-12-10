/* eslint-disable */
/* global WebImporter */

/**
 * Wholecare newsfeed cards -> cards-articles.
 * Source: .cards-container #cards.newscards .newsStory
 * One row per article: date paragraph, then h3 with the title link.
 */
export default function parse(element, { document }) {
  const cells = [];
  element.querySelectorAll('.newsStory').forEach((story) => {
    const content = [];
    const date = story.querySelector('.date')?.textContent.replace(/\s+/g, ' ').trim();
    if (date) {
      const p = document.createElement('p');
      p.textContent = date;
      content.push(p);
    }
    const titleLink = story.querySelector('a.headerNewsStory[href]');
    const text = titleLink && (titleLink.querySelector('.link-text') || titleLink).textContent.replace(/\s+/g, ' ').trim();
    if (text) {
      const h3 = document.createElement('h3');
      const a = document.createElement('a');
      a.href = titleLink.getAttribute('href');
      a.textContent = text;
      h3.append(a);
      content.push(h3);
    }
    if (content.length) cells.push([content]);
  });
  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-articles', cells });
  block.setAttribute('data-modern-role', 'articles');
  element.replaceWith(block);
}
