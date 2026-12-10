/* eslint-disable */
/* global WebImporter */

/**
 * enGen design transcriptions: sections and page metadata.
 * - beforeTransform: a section break (<hr>) before every <section> after the first.
 * - afterTransform: a Section Metadata block (style / id) at the end of each section that
 *   declares data-style / data-id, and one page Metadata block built from the source
 *   <title> and <meta name="description|theme|nav|footer"> tags.
 */
export default function transform(hookName, element, payload) {
  const { document } = payload;
  const sections = [...element.querySelectorAll('main > section, :scope > section')];

  if (hookName === 'beforeTransform') {
    sections.forEach((section, i) => {
      if (i > 0) section.before(document.createElement('hr'));
    });
  }

  if (hookName === 'afterTransform') {
    sections.forEach((section) => {
      const rows = [];
      const style = section.getAttribute('data-style');
      const id = section.getAttribute('data-id');
      if (style) rows.push(['style', style]);
      if (id) rows.push(['id', id]);
      if (rows.length) {
        section.append(WebImporter.Blocks.createBlock(document, { name: 'Section Metadata', cells: rows }));
      }
    });

    const meta = {};
    const title = document.querySelector('head title')?.textContent.trim();
    if (title) meta.Title = title;
    ['description', 'theme', 'nav', 'footer'].forEach((key) => {
      const value = document.querySelector(`head meta[name="${key}"]`)?.getAttribute('content');
      if (value) meta[key === 'description' ? 'Description' : key.charAt(0).toUpperCase() + key.slice(1)] = value;
    });
    // fragments (nav, footer) carry no theme/description: they get no metadata block
    if (meta.Theme || meta.Description) {
      const block = WebImporter.Blocks.createBlock(document, { name: 'Metadata', cells: meta });
      const target = element.querySelector('main') || element;
      target.append(document.createElement('hr'), block);
    }
    // keep createMetadata from emitting a second metadata table
    document.querySelectorAll('head title, head meta[name="description"]').forEach((el) => el.remove());
  }
}
