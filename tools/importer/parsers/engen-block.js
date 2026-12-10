/* eslint-disable */
/* global WebImporter */

/**
 * Generic parser for the enGen design transcriptions.
 * Source blocks are authored as div[data-block="<name>"] > div (row) > div (cell),
 * i.e. already in EDS block-table shape, so the parser maps rows/cells 1:1 and keeps
 * each cell's content (headings, paragraphs, lists, links, images, :icon: tokens).
 */
export default function parse(element, { document }) {
  const name = element.getAttribute('data-block');
  const cells = [...element.children]
    .filter((row) => row.tagName === 'DIV')
    .map((row) => [...row.children]
      .filter((cell) => cell.tagName === 'DIV')
      .map((cell) => {
        const content = [...cell.childNodes];
        return content.length ? content : '';
      }));
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
