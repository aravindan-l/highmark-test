import { decorateIconTokens } from '../../scripts/scripts.js';

/**
 * Tabs (service levels): one row per tab — cell 1 = optional :icon: paragraph, h3 title,
 * subtitle paragraph; cell 2 = panel content (heading, text, link, checklist).
 * Implements the ARIA tabs pattern (roving tabindex, arrow/Home/End keys).
 * @param {Element} block
 */
let instance = 0;

export default function decorate(block) {
  instance += 1;
  const id = `tabs-service-${instance}`;
  const tablist = document.createElement('div');
  tablist.className = 'tabs-service-list';
  tablist.setAttribute('role', 'tablist');
  const panels = document.createElement('div');
  panels.className = 'tabs-service-panels';

  const rows = [...block.children];
  rows.forEach((row, i) => {
    const [tabCell, panelCell] = row.children;
    if (!tabCell) return;
    decorateIconTokens(tabCell);

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tabs-service-tab';
    tab.id = `${id}-tab-${i}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${id}-panel-${i}`);
    const icon = tabCell.querySelector('.icon');
    if (icon) {
      icon.closest('p')?.remove();
      const badge = document.createElement('span');
      badge.className = 'tabs-service-icon';
      badge.setAttribute('aria-hidden', 'true');
      badge.append(icon);
      // paint the icon in the theme colour through a mask (the SVG itself is black)
      const name = [...icon.classList].find((c) => c.startsWith('icon-'))?.slice(5);
      if (name) icon.style.setProperty('--icon-mask', `url('${window.hlx.codeBasePath}/icons/${name}.svg')`);
      tab.append(badge);
    }
    const text = document.createElement('span');
    text.className = 'tabs-service-text';
    const title = tabCell.querySelector('h1, h2, h3, h4, h5, h6');
    const titleEl = document.createElement('span');
    titleEl.className = 'tabs-service-title';
    titleEl.textContent = (title || tabCell).textContent.trim();
    text.append(titleEl);
    const sub = [...tabCell.querySelectorAll('p')].find((p) => p.textContent.trim());
    if (sub && title) {
      const subEl = document.createElement('span');
      subEl.className = 'tabs-service-subtitle';
      subEl.textContent = sub.textContent.trim();
      text.append(subEl);
    }
    tab.append(text);
    tablist.append(tab);

    const panel = document.createElement('div');
    panel.className = 'tabs-service-panel';
    panel.id = `${id}-panel-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    const body = document.createElement('div');
    body.className = 'tabs-service-panel-body';
    const list = panelCell?.querySelector('ul');
    if (panelCell) {
      [...panelCell.childNodes].forEach((n) => { if (n !== list) body.append(n); });
    }
    body.querySelectorAll('p > a:only-child').forEach((a) => {
      if (a.parentElement.textContent.trim() === a.textContent.trim()) a.classList.add('tabs-service-link');
    });
    panel.append(body);
    if (list) {
      list.classList.add('tabs-service-checklist');
      panel.append(list);
    }
    panels.append(panel);
  });

  const tabs = [...tablist.children];
  const select = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panels.children[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
  };
  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
  tablist.addEventListener('keydown', (e) => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    const keys = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      select(keys[e.key], true);
    }
  });
  select(0);
  block.replaceChildren(tablist, panels);
}
