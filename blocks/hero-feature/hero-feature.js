/**
 * Hero feature: row 1 = photo, row 2 = eyebrow (italic paragraph), h1, intro and CTAs
 * (bold link = primary, italic link = secondary). Dark band with the photo on the right.
 * @param {Element} block
 */
export default function decorate(block) {
  const picture = block.querySelector('picture') || block.querySelector('img');
  const media = document.createElement('div');
  media.className = 'hero-feature-media';
  const content = document.createElement('div');
  content.className = 'hero-feature-content';

  if (picture) {
    const parent = picture.parentElement;
    const cell = picture.closest('.hero-feature > div > div') || parent;
    const crops = [...cell.querySelectorAll('picture, img')]
      .filter((el) => el !== picture && !picture.contains(el) && !(el.tagName === 'IMG' && el.closest('picture')));
    media.append(picture);
    if (parent?.tagName === 'P' && !parent.textContent.trim()) parent.remove();
    // further images are art-directed crops: 2nd for screens up to 899px, 3rd up to 425px
    if (picture.tagName === 'PICTURE' && crops.length) {
      const queries = ['(width < 900px)', '(width <= 425px)'];
      crops.slice(0, 2).forEach((crop, i) => {
        const img = crop.tagName === 'IMG' ? crop : crop.querySelector('img');
        if (img?.src) {
          const source = document.createElement('source');
          source.media = queries[i];
          source.srcset = img.getAttribute('src');
          // narrower queries first: the first matching <source> wins
          picture.prepend(source);
        }
        const wrapper = crop.parentElement;
        crop.remove();
        if (wrapper?.tagName === 'P' && !wrapper.textContent.trim()) wrapper.remove();
      });
      block.classList.add('has-crops');
    }
    const img = picture.tagName === 'IMG' ? picture : picture.querySelector('img');
    if (img) {
      // LCP candidate: never lazy, highest priority
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
  }

  [...block.querySelectorAll(':scope > div > div')].forEach((cell) => {
    while (cell.firstChild) content.append(cell.firstChild);
  });

  // eyebrow: a paragraph holding only italic text
  [...content.querySelectorAll('p')].forEach((p) => {
    const em = p.querySelector('em');
    if (em && !p.querySelector('a') && p.textContent.trim() === em.textContent.trim()) {
      p.classList.add('hero-feature-eyebrow');
    }
  });

  // CTA links: strong > a = primary, em > a = secondary, grouped in one row
  const ctas = [...content.querySelectorAll('strong > a[href], em > a[href]')];
  if (ctas.length) {
    const group = document.createElement('p');
    group.className = 'button-wrapper hero-feature-ctas';
    const firstParent = ctas[0].closest('p');
    ctas.forEach((a) => {
      const wrapper = a.parentElement;
      a.className = `button ${wrapper.tagName === 'STRONG' ? 'primary' : 'secondary'}`;
      group.append(a);
      if (!wrapper.textContent.trim()) wrapper.remove();
    });
    if (firstParent) firstParent.replaceWith(group);
    else content.append(group);
    content.querySelectorAll('p').forEach((p) => { if (!p.textContent.trim() && !p.children.length) p.remove(); });
  }

  block.replaceChildren(...(media.childElementCount ? [media] : []), content);
}
