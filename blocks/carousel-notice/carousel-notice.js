const CLS = 'carousel-notice';
const ARROW = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="17" viewBox="0 0 10 17" fill="none" aria-hidden="true" focusable="false"><path d="M10 8.5L1.51943 17L0 15.4771L6.99647 8.5L0.0353351 1.52292L1.55477 0L10 8.5Z" fill="currentcolor"/></svg>';

function isMediaCell(cell) {
  if (!cell) return false;
  const hasMedia = cell.querySelector('picture, img, svg, span.icon');
  const text = cell.textContent.trim();
  return !!hasMedia && text.length === 0;
}

function updateActiveSlide(block, slideIndex) {
  const slides = block.querySelectorAll(`.${CLS}-slide`);
  block.dataset.activeSlide = slideIndex;
  slides.forEach((slide, idx) => {
    const active = idx === slideIndex;
    slide.classList.toggle('active', active);
    slide.setAttribute('aria-hidden', !active);
    slide.querySelectorAll('a').forEach((link) => {
      if (active) link.removeAttribute('tabindex');
      else link.setAttribute('tabindex', '-1');
    });
  });
  block.querySelectorAll(`.${CLS}-slide-indicator button`).forEach((button, idx) => {
    if (idx === slideIndex) {
      button.setAttribute('disabled', true);
      button.setAttribute('aria-current', true);
    } else {
      button.removeAttribute('disabled');
      button.removeAttribute('aria-current');
    }
  });
  // source behaviour: arrows do not wrap; first/last arrow is shown disabled
  const prev = block.querySelector('.slide-prev');
  const next = block.querySelector('.slide-next');
  if (prev) prev.disabled = slideIndex <= 0;
  if (next) next.disabled = slideIndex >= slides.length - 1;
}

function showSlide(block, slideIndex = 0) {
  const slides = block.querySelectorAll(`.${CLS}-slide`);
  if (!slides.length) return;
  const idx = Math.min(Math.max(slideIndex, 0), slides.length - 1);
  updateActiveSlide(block, idx);
}

function bindEvents(block) {
  block.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || !block.contains(button)) return;
    const current = parseInt(block.dataset.activeSlide || '0', 10);
    if (button.classList.contains('slide-prev')) {
      showSlide(block, current - 1);
    } else if (button.classList.contains('slide-next')) {
      showSlide(block, current + 1);
    } else {
      const indicator = button.closest(`.${CLS}-slide-indicator`);
      if (indicator) showSlide(block, parseInt(indicator.dataset.targetSlide, 10));
    }
  });
}

function createSlide(row, slideIndex, carouselId) {
  const slide = document.createElement('li');
  slide.dataset.slideIndex = slideIndex;
  slide.id = `${CLS}-${carouselId}-slide-${slideIndex}`;
  slide.classList.add(`${CLS}-slide`);

  const cells = [...row.querySelectorAll(':scope > div')];
  const iconCell = cells.find((cell) => isMediaCell(cell));
  const contentCells = cells.filter((cell) => cell !== iconCell && cell.innerHTML.trim() !== '');

  if (iconCell) {
    iconCell.className = `${CLS}-slide-icon`;
    iconCell.setAttribute('aria-hidden', 'true');
    slide.append(iconCell);
  }

  const content = document.createElement('div');
  content.className = `${CLS}-slide-content`;
  contentCells.forEach((cell) => {
    while (cell.firstChild) content.append(cell.firstChild);
  });
  // wrap bare text nodes so styling applies consistently
  if (content.childNodes.length && !content.firstElementChild) {
    const p = document.createElement('p');
    p.append(...content.childNodes);
    content.append(p);
  }
  slide.append(content);

  const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    heading.classList.add(`${CLS}-slide-title`);
    if (!heading.id) heading.id = `${slide.id}-title`;
    slide.setAttribute('aria-labelledby', heading.id);
  } else {
    // first paragraph acts as title when no heading was authored
    const first = content.querySelector('p');
    if (first && content.querySelectorAll('p').length > 1) first.classList.add(`${CLS}-slide-title`);
  }

  return slide;
}

let carouselId = 0;
export default function decorate(block) {
  carouselId += 1;
  block.id = `${CLS}-${carouselId}`;
  const rows = [...block.querySelectorAll(':scope > div')]
    .filter((row) => row.textContent.trim() !== '' || row.querySelector('picture, img'));
  const isSingleSlide = rows.length < 2;

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');
  block.setAttribute('aria-label', 'Notifications');

  const container = document.createElement('div');
  container.className = `${CLS}-slides-container`;

  const slidesWrapper = document.createElement('ul');
  slidesWrapper.className = `${CLS}-slides`;

  let indicators;
  let indicatorsNav;
  if (!isSingleSlide) {
    const nav = document.createElement('div');
    nav.className = `${CLS}-navigation-buttons`;
    nav.innerHTML = `
      <button type="button" class="slide-prev" aria-label="Previous Slide">${ARROW}</button>
      <button type="button" class="slide-next" aria-label="Next Slide">${ARROW}</button>
    `;
    container.append(nav);

    indicatorsNav = document.createElement('nav');
    indicatorsNav.setAttribute('aria-label', 'Carousel Slide Controls');
    indicators = document.createElement('ol');
    indicators.className = `${CLS}-slide-indicators`;
    indicatorsNav.append(indicators);
  }

  rows.forEach((row, idx) => {
    slidesWrapper.append(createSlide(row, idx, carouselId));
    if (indicators) {
      const li = document.createElement('li');
      li.className = `${CLS}-slide-indicator`;
      li.dataset.targetSlide = idx;
      li.innerHTML = `<button type="button" aria-label="Show Slide ${idx + 1} of ${rows.length}"></button>`;
      indicators.append(li);
    }
  });

  container.append(slidesWrapper);
  block.replaceChildren(container);
  if (indicatorsNav) block.append(indicatorsNav);
  if (isSingleSlide) block.classList.add('single-slide');

  updateActiveSlide(block, 0);
  if (!isSingleSlide) bindEvents(block);
}
