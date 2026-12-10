/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-news (Highmark Wholecare newsfeed cards).
 * Source: .cards-container #cards.newscards / .newscards .cards-container
 * Model (1 column, text-only): one row per card; single cell with a linked
 * heading (article title) followed by a date paragraph.
 * The "View All" link and the "Newsfeed" heading are default content outside the block.
 */
export default function parse(element, { document }) {
  const cells = [];

  const stories = element.querySelectorAll('.newsStory');

  stories.forEach((story) => {
    const content = [];

    const titleLink = story.querySelector('a.headerNewsStory[href]');
    if (titleLink) {
      const text = (titleLink.querySelector('.link-text') || titleLink).textContent
        .replace(/\s+/g, ' ').trim();
      if (text) {
        const heading = document.createElement('h3');
        const a = document.createElement('a');
        a.href = titleLink.getAttribute('href');
        a.textContent = text;
        heading.append(a);
        content.push(heading);
      }
    }

    const dateEl = story.querySelector('.date');
    const date = dateEl ? dateEl.textContent.replace(/\s+/g, ' ').trim() : '';
    if (date) {
      const p = document.createElement('p');
      p.textContent = date;
      content.push(p);
    }

    if (content.length) cells.push([content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-news', cells });
  element.replaceWith(block);
}
