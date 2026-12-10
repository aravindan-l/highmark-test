/* eslint-disable */
/* global WebImporter */

/*
 * Import script for the "engen-enroll" template: the enGen enRoll page and its enGen nav /
 * footer fragments, transcribed from the user's design screenshot and served locally for
 * import. Every block uses the generic engen-block parser (source blocks are already in
 * block-table shape); engen-sections adds section breaks, section metadata and page metadata.
 */

import engenBlockParser from './parsers/engen-block.js';
import sectionsTransformer from './transformers/engen-sections.js';

const PAGE_TEMPLATE = {
  "name": "engen-enroll",
  "urls": [
    "http://localhost:4567/engen/enroll",
    "http://localhost:4567/engen/nav",
    "http://localhost:4567/engen/footer"
  ],
  "description": "enGen enRoll product page (transcribed from the user's design screenshot) plus its enGen nav and footer fragments",
  "blocks": [
    {
      "name": "breadcrumb",
      "instances": [
        "[data-block=\"breadcrumb\"]"
      ]
    },
    {
      "name": "hero-feature",
      "instances": [
        "[data-block=\"hero-feature\"]"
      ]
    },
    {
      "name": "section-nav",
      "instances": [
        "[data-block=\"section-nav\"]"
      ]
    },
    {
      "name": "stats",
      "instances": [
        "[data-block=\"stats\"]"
      ]
    },
    {
      "name": "tabs-service",
      "instances": [
        "[data-block=\"tabs-service\"]"
      ]
    },
    {
      "name": "cards-feature",
      "instances": [
        "[data-block=\"cards-feature\"]"
      ]
    },
    {
      "name": "cards-steps",
      "instances": [
        "[data-block=\"cards-steps\"]"
      ]
    },
    {
      "name": "accordion-faq",
      "instances": [
        "[data-block=\"accordion-faq\"]"
      ]
    }
  ],
  "sections": []
};

const parsers = Object.fromEntries(PAGE_TEMPLATE.blocks.map((b) => [b.name, engenBlockParser]));
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
const correctionTransformers = [];
const transformers = [...lateTransformers, ...correctionTransformers];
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

/**
 * The transcription is served from a temporary local origin. Point its images at the copies
 * stored next to the content (content/engen/images) with site-relative paths, so they load
 * on any preview host. When the page moves to Document Authoring these images are uploaded
 * with it.
 */
function mapLocalImages(root, pageUrl) {
  const page = new URL(pageUrl);
  root.querySelectorAll('img[src]').forEach((img) => {
    try {
      const src = new URL(img.getAttribute('src'), page);
      if (src.origin === page.origin) img.setAttribute('src', `/content${src.pathname}`);
    } catch { /* keep as is */ }
  });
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
    mapLocalImages(main, params.originalURL);

    const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }];
  },
};
