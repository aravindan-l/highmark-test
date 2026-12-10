/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-wholecare.js
  var import_wholecare_exports = {};
  __export(import_wholecare_exports, {
    default: () => import_wholecare_default
  });

  // tools/importer/parsers/carousel-notice.js
  function parse(element, { document }) {
    const cells = [];
    const slides = element.querySelectorAll(".notification-slides > .notification-region");
    slides.forEach((slide) => {
      const content = [];
      const titleLink = slide.querySelector("a.notification-title");
      if (titleLink) {
        const heading = document.createElement("h2");
        const a = document.createElement("a");
        a.href = titleLink.getAttribute("href");
        a.textContent = titleLink.textContent.replace(/\s+/g, " ").trim();
        heading.append(a);
        content.push(heading);
      }
      const desc = slide.querySelector(".notification-desc");
      if (desc) {
        const paras = [...desc.querySelectorAll(":scope > p")];
        if (paras.length) {
          paras.forEach((p) => {
            if (p.textContent.trim()) content.push(p);
          });
        } else if (desc.textContent.trim()) {
          const p = document.createElement("p");
          p.append(...desc.childNodes);
          content.push(p);
        }
      }
      if (!content.length) return;
      cells.push(["", content]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-notice", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-split-photo.js
  function parse2(element, { document }) {
    const cells = [];
    const img = element.querySelector("picture img.desktopImage") || element.querySelector("img.desktopImage") || element.querySelector("picture img");
    if (img) {
      const image = document.createElement("img");
      image.src = img.getAttribute("src");
      image.alt = img.getAttribute("alt") || "";
      const media = [image];
      const picture = img.closest("picture");
      const desktopSrc = image.src;
      if (picture) {
        const extra = [...picture.querySelectorAll("source[srcset]")].map((source) => ({ media: source.getAttribute("media") || "", src: source.getAttribute("srcset").split(",")[0].trim().split(/\s+/)[0] })).filter((s) => s.src && s.src !== desktopSrc && !/min-width:\s*1025px/.test(s.media));
        extra.sort((a, b) => (/max-width:\s*425px/.test(a.media) ? 1 : 0) - (/max-width:\s*425px/.test(b.media) ? 1 : 0));
        extra.forEach((s) => {
          const crop = document.createElement("img");
          crop.src = s.src;
          crop.alt = image.alt;
          media.push(crop);
        });
      }
      cells.push([media]);
    }
    const headings = [];
    const title = element.querySelector("h1.bannerHeadingText") || element.querySelector("h1");
    if (title) {
      const h1 = document.createElement("h1");
      h1.textContent = title.textContent.replace(/\s+/g, " ").trim();
      headings.push(h1);
    }
    const subtitle = element.querySelector("h2.bannerSubHeadingText") || element.querySelector("h2");
    if (subtitle && subtitle.textContent.trim()) {
      const h2 = document.createElement("h2");
      h2.textContent = subtitle.textContent.replace(/\s+/g, " ").trim();
      headings.push(h2);
    }
    if (headings.length) cells.push([headings]);
    const ctas = [];
    element.querySelectorAll(".buttonGroup a.buttonComponent[href]").forEach((cta) => {
      if (!cta.textContent.trim()) return;
      const a = document.createElement("a");
      a.href = cta.getAttribute("href");
      a.append(...cta.childNodes);
      const p = document.createElement("p");
      if (cta.classList.contains("solidButton")) {
        const strong = document.createElement("strong");
        strong.append(a);
        p.append(strong);
      } else {
        p.append(a);
      }
      ctas.push(p);
    });
    if (ctas.length) cells.push([ctas]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-split-photo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon-links.js
  function parse3(element, { document }) {
    const cells = [];
    const items = element.querySelectorAll(".quickLinkMenuItem");
    items.forEach((item) => {
      const link = item.querySelector("a[href]");
      const iconEl = item.querySelector(".quickLinkMaterialIcon");
      const nameEl = item.querySelector(".quickLinkMenuItemName");
      const label = (nameEl ? nameEl.textContent : link ? link.textContent : "").replace(/\s+/g, " ").trim();
      if (!label) return;
      let iconCell = "";
      const glyph = iconEl ? iconEl.textContent.trim().toLowerCase() : "";
      if (glyph) {
        const p2 = document.createElement("p");
        p2.textContent = `:${glyph.replace(/[^a-z0-9_-]+/g, "_")}:`;
        iconCell = p2;
      } else {
        const img = item.querySelector("img");
        if (img) iconCell = img;
      }
      const p = document.createElement("p");
      if (link) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = label;
        p.append(a);
      } else {
        p.textContent = label;
      }
      cells.push([iconCell, p]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-icon-links", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-news.js
  function parse4(element, { document }) {
    const cells = [];
    const stories = element.querySelectorAll(".newsStory");
    stories.forEach((story) => {
      const content = [];
      const titleLink = story.querySelector("a.headerNewsStory[href]");
      if (titleLink) {
        const text = (titleLink.querySelector(".link-text") || titleLink).textContent.replace(/\s+/g, " ").trim();
        if (text) {
          const heading = document.createElement("h3");
          const a = document.createElement("a");
          a.href = titleLink.getAttribute("href");
          a.textContent = text;
          heading.append(a);
          content.push(heading);
        }
      }
      const dateEl = story.querySelector(".date");
      const date = dateEl ? dateEl.textContent.replace(/\s+/g, " ").trim() : "";
      if (date) {
        const p = document.createElement("p");
        p.textContent = date;
        content.push(p);
      }
      if (content.length) cells.push([content]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-news", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/highmark-cleanup.js
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        ".experiencefragment:has(> .cmp-experiencefragment--header)",
        ".cmp-experiencefragment--header",
        ".experiencefragment:has(> .cmp-experiencefragment--footer)",
        ".cmp-experiencefragment--footer",
        "#experiencefragment-895a32b69a",
        ".header-bar",
        ".main-navigation",
        "nav",
        ".toast-message",
        ".footer",
        ".footer-disclaimer"
      ]);
      WebImporter.DOMUtils.remove(element, [
        '[id^="ZN_"]',
        ".QSIFeedbackButton",
        "#QSIFeedbackButton-target-container"
      ]);
      WebImporter.DOMUtils.remove(element, [
        ".embed.aem-GridColumn",
        ".cmp-embed",
        ".featuredarticles",
        ".spacing.responsivegrid"
      ]);
      WebImporter.DOMUtils.remove(element, [
        ".newscards-loading",
        ".newscards-error",
        ".newscards-empty"
      ]);
      WebImporter.DOMUtils.remove(element, [".notification-block .region-text"]);
      WebImporter.DOMUtils.remove(element, [".tooltipHide"]);
      element.querySelectorAll(".view-all-container a.view-all-button").forEach((a) => {
        if (a.closest("em")) return;
        const em = element.ownerDocument.createElement("em");
        a.replaceWith(em);
        em.append(a);
      });
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        ".notification-block .nav-prev",
        ".notification-block .nav-next",
        ".notification-block .notification-dots"
      ]);
      WebImporter.DOMUtils.remove(element, [
        "title",
        "link",
        "script",
        "style",
        "noscript",
        "iframe",
        "form",
        "input"
      ]);
      element.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          if (/^(data-(analytics|track|cmp|tooltip)|onclick|onload)/i.test(attr.name)) {
            el.removeAttribute(attr.name);
          }
        });
      });
      element.querySelectorAll('a[href^="/content/dam/"]').forEach((a) => {
        a.setAttribute("href", `https://providers.highmark.com${a.getAttribute("href")}`);
      });
    }
  }

  // tools/importer/transformers/highmark-sections.js
  var MARKER = "data-excat-section-id";
  var FIRST_MARKER = "data-excat-first-section";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const sections = payload && payload.template && payload.template.sections || [];
    if (sections.length < 2) return;
    const document = element.ownerDocument || payload.document;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el) continue;
        if (i > 0) {
          const hr = document.createElement("hr");
          if (section.style) hr.setAttribute(MARKER, section.id);
          el.before(hr);
        } else if (section.style) {
          const hr = document.createElement("hr");
          hr.setAttribute(MARKER, section.id);
          hr.setAttribute(FIRST_MARKER, "true");
          el.before(hr);
        }
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const metadata = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const sectionEl = findSectionElement(element, section);
        if (sectionEl) {
          sectionEl.after(metadata);
        } else if (marker) {
          let node = marker.nextElementSibling;
          let last = marker;
          while (node && node.tagName !== "HR") {
            last = node;
            node = node.nextElementSibling;
          }
          last.after(metadata);
        }
        if (marker) {
          if (marker.hasAttribute(FIRST_MARKER)) {
            marker.remove();
          } else {
            marker.removeAttribute(MARKER);
          }
        }
      }
    }
  }

  // tools/importer/import-wholecare.js
  var PAGE_TEMPLATE = {
    "name": "wholecare",
    "urls": [
      "https://providers.highmark.com/wholecare"
    ],
    "representativeUrl": "https://providers.highmark.com/wholecare",
    "description": "Highmark Wholecare provider resource center homepage",
    "blocks": [
      {
        "name": "carousel-notice",
        "instances": [
          ".notification-block-component",
          "#notificationBlockContent"
        ]
      },
      {
        "name": "hero-split-photo",
        "instances": [
          ".secondary-banner .secondaryBannerContent",
          ".secondary-banner"
        ]
      },
      {
        "name": "cards-icon-links",
        "instances": [
          "#quickLinksMenuContainer",
          ".quick-links-menu .quickLinkMenuItems"
        ]
      },
      {
        "name": "cards-news",
        "instances": [
          ".cards-container #cards.newscards",
          ".newscards .cards-container"
        ]
      }
    ],
    "urlPattern": "/*",
    "sections": [
      {
        "id": "section-1",
        "name": "Notification carousel",
        "selector": [
          ".notification-block",
          "section.container-fluid-fullwidth:has(.notification-block)"
        ],
        "style": "light-yellow",
        "blocks": [
          "carousel-notice"
        ],
        "defaultContent": []
      },
      {
        "id": "section-2",
        "name": "Hero banner",
        "selector": [
          ".secondary-banner"
        ],
        "style": null,
        "blocks": [
          "hero-split-photo"
        ],
        "defaultContent": []
      },
      {
        "id": "section-3",
        "name": "Quick links bar",
        "selector": [
          ".quick-links-menu"
        ],
        "style": "dark-blue",
        "blocks": [
          "cards-icon-links"
        ],
        "defaultContent": []
      },
      {
        "id": "section-4",
        "name": "Newsfeed",
        "selector": [
          "div.newscards.aem-GridColumn",
          ".newscards-section"
        ],
        "style": null,
        "blocks": [
          "cards-news"
        ],
        "defaultContent": [
          ".newscards-container > h2.newscardsheader",
          ".newscards-container .view-all-container"
        ]
      }
    ]
  };
  var parsers = {
    "carousel-notice": parse,
    "hero-split-photo": parse2,
    "cards-icon-links": parse3,
    "cards-news": parse4
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_wholecare_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_wholecare_exports);
})();
