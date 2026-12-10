/* eslint-disable */
/* global WebImporter */

/*
 * Import script for the "wholecare-modern" template: the Wholecare homepage content, mapped
 * into the enGen design system (hero-feature, section-nav, cards-updates, cards-links,
 * cards-articles, CTA band) with Wholecare branding. Saved as a new page at /wholecare-modern;
 * the migrated original stays at /wholecare.
 */

import heroParser from './parsers/hero-feature-wholecare.js';
import updatesParser from './parsers/cards-updates.js';
import linksParser from './parsers/cards-links.js';
import articlesParser from './parsers/cards-articles.js';
import cleanupTransformer from './transformers/highmark-cleanup.js';
import sectionsTransformer from './transformers/wholecare-modern-sections.js';

const PAGE_TEMPLATE = {
  "name": "wholecare-modern",
  "urls": [
    "https://providers.highmark.com/wholecare"
  ],
  "description": "Modernized Wholecare homepage: Wholecare content in the enGen design system with Wholecare branding; saved to /wholecare-modern",
  "blocks": [
    {
      "name": "hero-feature",
      "instances": [
        ".secondary-banner .secondaryBannerContent"
      ]
    },
    {
      "name": "cards-updates",
      "instances": [
        ".notification-block-component"
      ]
    },
    {
      "name": "cards-links",
      "instances": [
        "#quickLinksMenuContainer"
      ]
    },
    {
      "name": "cards-articles",
      "instances": [
        ".cards-container #cards.newscards"
      ]
    }
  ],
  "sections": []
};

const parsers = {
  'hero-feature': heroParser,
  'cards-updates': updatesParser,
  'cards-links': linksParser,
  'cards-articles': articlesParser,
};
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  params.targets = { blocks, template: PAGE_TEMPLATE };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // new page next to the migrated original (/wholecare), as requested
    const path = WebImporter.FileUtils.sanitizePath('/wholecare-modern');

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }];
  },
};
