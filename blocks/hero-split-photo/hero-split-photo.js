const CLS = 'hero-split-photo';

/**
 * Turns bold / italic links into global buttons (strong > a: primary, em > a: secondary,
 * both: accent) inside a p.button-wrapper. Covers CTAs authored directly in a cell (no <p>),
 * which the global decorateButtons skips. Already-decorated buttons are left alone.
 * @param {Element} content the block content container
 */
function decorateCtas(content) {
  content.querySelectorAll('strong a[href], em a[href]').forEach((a) => {
    if (a.classList.contains('button') || a.querySelector('img, picture')) return;
    const strong = a.closest('strong');
    const em = a.closest('em');
    let outer = a;
    [strong, em].forEach((el) => {
      if (el && content.contains(el) && el.contains(outer)) outer = el;
    });
    // only buttonize links that stand alone (inline links inside running text stay links)
    const text = a.textContent.trim();
    const p = a.closest('p');
    if (outer.textContent.trim() !== text || (p && p.textContent.trim() !== text)) return;

    a.title = a.title || text;
    a.className = 'button';
    if (strong && em) a.classList.add('accent');
    else if (strong) a.classList.add('primary');
    else a.classList.add('secondary');
    outer.replaceWith(a);

    if (p) {
      p.classList.add('button-wrapper');
    } else {
      const wrapper = document.createElement('p');
      wrapper.className = 'button-wrapper';
      a.replaceWith(wrapper);
      wrapper.append(a);
    }
  });
}

export default function decorate(block) {
  const media = document.createElement('div');
  media.className = `${CLS}-media`;
  const content = document.createElement('div');
  content.className = `${CLS}-content`;

  // first picture anywhere in the block becomes the background photo; further images in
  // the same cell are art-directed crops: 2nd = tablet (<= 1024px), 3rd = mobile (<= 425px)
  const picture = block.querySelector('picture') || block.querySelector('img');
  if (picture) {
    const cell = picture.closest(`.${CLS} > div > div`) || picture.parentElement;
    const crops = [...cell.querySelectorAll('picture, img')]
      .filter((el) => el !== picture && !picture.contains(el) && !(el.tagName === 'IMG' && el.closest('picture')));
    const pictureParent = picture.parentElement;
    media.append(picture);
    if (picture.tagName === 'PICTURE') {
      const desktopImg = picture.querySelector('img');
      const queries = ['(width <= 1024px)', '(width <= 425px)'];
      crops.slice(0, 2).forEach((crop, i) => {
        const img = crop.tagName === 'IMG' ? crop : crop.querySelector('img');
        if (img?.src) {
          const source = document.createElement('source');
          source.media = queries[i];
          source.srcset = img.currentSrc || img.src;
          // narrower queries must come first: the first matching <source> wins
          picture.insertBefore(source, i === 0 ? desktopImg : picture.querySelector('source'));
        }
        const wrapper = crop.parentElement;
        crop.remove();
        if (wrapper && wrapper.tagName === 'P' && !wrapper.textContent.trim()) wrapper.remove();
      });
    }
    // drop paragraphs left empty after moving the picture out
    if (pictureParent && pictureParent.tagName === 'P' && !pictureParent.textContent.trim()) {
      pictureParent.remove();
    }
    // the hero photo is the page's LCP candidate: never lazy, highest fetch priority
    const lcpImg = picture.tagName === 'IMG' ? picture : picture.querySelector('img');
    if (lcpImg) {
      lcpImg.loading = 'eager';
      lcpImg.fetchPriority = 'high';
      // record the intrinsic size of the served crop (reserves space, keeps its ratio)
      const setSize = () => {
        if (!lcpImg.naturalWidth) return;
        lcpImg.width = lcpImg.naturalWidth;
        lcpImg.height = lcpImg.naturalHeight;
      };
      if (lcpImg.complete) setSize();
      else lcpImg.addEventListener('load', setSize, { once: true });
    }
  }

  [...block.querySelectorAll(':scope > div')].forEach((row) => {
    [...row.querySelectorAll(':scope > div')].forEach((cell) => {
      while (cell.firstChild) content.append(cell.firstChild);
    });
    // rows authored without cells
    while (row.firstChild) content.append(row.firstChild);
  });

  // strip whitespace-only text nodes and wrappers emptied by moving the picture
  [...content.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) node.remove();
    else if (node.nodeType === Node.ELEMENT_NODE && ['DIV', 'P'].includes(node.tagName)
      && !node.textContent.trim() && !node.querySelector('picture, img, svg, span.icon')) node.remove();
  });

  decorateCtas(content);

  block.replaceChildren();
  if (media.childElementCount) {
    block.append(media);
    block.classList.add('has-media');
  }
  if (content.childElementCount || content.textContent.trim()) block.append(content);
}
