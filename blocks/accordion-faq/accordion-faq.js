/**
 * Accordion (FAQ): one row per item — cell 1 = question, cell 2 = answer.
 * Uses native <details>/<summary> (keyboard + screen reader support built in; the
 * answers stay findable with in-page search).
 * @param {Element} block
 */
export default function decorate(block) {
  const items = [...block.children].map((row) => {
    const [q, a] = row.children;
    const details = document.createElement('details');
    details.className = 'accordion-faq-item';
    const summary = document.createElement('summary');
    summary.textContent = (q || row).textContent.trim();
    details.append(summary);
    if (a) {
      const body = document.createElement('div');
      body.className = 'accordion-faq-body';
      while (a.firstChild) body.append(a.firstChild);
      details.append(body);
    }
    return details;
  });
  block.replaceChildren(...items);
}
