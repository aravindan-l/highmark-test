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

  // tools/importer/import-wholecare-modern.js
  var import_wholecare_modern_exports = {};
  __export(import_wholecare_modern_exports, {
    default: () => import_wholecare_modern_default
  });

  // tools/importer/parsers/hero-feature-wholecare.js
  function parse(element, { document }) {
    var _a;
    const cells = [];
    const picture = element.querySelector("picture");
    const sources = picture ? [...picture.querySelectorAll("source[srcset]")] : [];
    const pick = (re) => {
      const s = sources.find((x) => re.test(x.getAttribute("media") || ""));
      return s ? s.getAttribute("srcset").split(",")[0].trim().split(/\s+/)[0] : null;
    };
    const desktop = pick(/min-width:\s*1025px/) || ((_a = element.querySelector("img")) == null ? void 0 : _a.getAttribute("src"));
    const srcs = [desktop, pick(/min-width:\s*426px/), pick(/max-width:\s*425px/)].filter(Boolean);
    if (srcs.length) {
      cells.push([srcs.map((src) => {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "Two smiling people looking at a laptop together";
        return img;
      })]);
    }
    const content = [];
    const eyebrow = document.createElement("p");
    const em = document.createElement("em");
    em.textContent = "Provider Resource Center";
    eyebrow.append(em);
    content.push(eyebrow);
    const title = element.querySelector("h1");
    if (title) {
      const h1 = document.createElement("h1");
      h1.textContent = title.textContent.replace(/\s+/g, " ").trim();
      content.push(h1);
    }
    const sub = element.querySelector("h2");
    if (sub) {
      const p = document.createElement("p");
      p.textContent = sub.textContent.replace(/\s+/g, " ").trim();
      content.push(p);
    }
    const cta = element.querySelector("a.buttonComponent[href]");
    if (cta) {
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      const a = document.createElement("a");
      a.href = cta.getAttribute("href");
      const label = [...cta.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
      a.textContent = label ? label.charAt(0).toUpperCase() + label.slice(1) : "Join our network";
      strong.append(a);
      p.append(strong);
      content.push(p);
    }
    cells.push([content]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-feature", cells });
    block.setAttribute("data-modern-role", "hero");
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-updates.js
  function parse2(element, { document }) {
    const cells = [];
    element.querySelectorAll(".notification-slides > .notification-region").forEach((slide) => {
      const content = [];
      const titleLink = slide.querySelector("a.notification-title");
      if (titleLink) {
        const h3 = document.createElement("h3");
        const a = document.createElement("a");
        a.href = titleLink.getAttribute("href");
        a.textContent = titleLink.textContent.replace(/\s+/g, " ").trim();
        h3.append(a);
        content.push(h3);
      }
      const desc = slide.querySelector(".notification-desc");
      if (desc) {
        const paras = [...desc.querySelectorAll(":scope > p")].filter((p) => p.textContent.trim());
        if (paras.length) content.push(...paras);
        else if (desc.textContent.trim()) {
          const p = document.createElement("p");
          p.append(...desc.childNodes);
          content.push(p);
        }
      }
      if (content.length) cells.push([content]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-updates", cells });
    block.setAttribute("data-modern-role", "updates");
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-links.js
  function parse3(element, { document }) {
    const cells = [];
    element.querySelectorAll(".quickLinkMenuItem").forEach((item) => {
      var _a;
      const link = item.querySelector("a[href]");
      const name = item.querySelector(".quickLinkMenuItemName");
      const label = (name || link || item).textContent.replace(/\s+/g, " ").trim();
      if (!label) return;
      const glyph = (((_a = item.querySelector(".quickLinkMaterialIcon")) == null ? void 0 : _a.textContent) || "").trim().toLowerCase();
      const icon = document.createElement("p");
      icon.textContent = glyph ? `:${glyph.replace(/[^a-z0-9_-]+/g, "_")}:` : "";
      const p = document.createElement("p");
      if (link) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = label;
        p.append(a);
      } else p.textContent = label;
      cells.push([icon.textContent ? icon : "", p]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-links", cells });
    block.setAttribute("data-modern-role", "links");
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-articles.js
  function parse4(element, { document }) {
    const cells = [];
    element.querySelectorAll(".newsStory").forEach((story) => {
      var _a;
      const content = [];
      const date = (_a = story.querySelector(".date")) == null ? void 0 : _a.textContent.replace(/\s+/g, " ").trim();
      if (date) {
        const p = document.createElement("p");
        p.textContent = date;
        content.push(p);
      }
      const titleLink = story.querySelector("a.headerNewsStory[href]");
      const text = titleLink && (titleLink.querySelector(".link-text") || titleLink).textContent.replace(/\s+/g, " ").trim();
      if (text) {
        const h3 = document.createElement("h3");
        const a = document.createElement("a");
        a.href = titleLink.getAttribute("href");
        a.textContent = text;
        h3.append(a);
        content.push(h3);
      }
      if (content.length) cells.push([content]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-articles", cells });
    block.setAttribute("data-modern-role", "articles");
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

  // tools/importer/transformers/wholecare-modern-sections.js
  function transform2(hookName, element, payload) {
    var _a;
    if (hookName !== "afterTransform") return;
    const { document } = payload;
    const find = (role) => element.querySelector(`[data-modern-role="${role}"]`);
    const hero = find("hero");
    const updates = find("updates");
    const links = find("links");
    const articles = find("articles");
    if (!hero) return;
    const text = (sel) => {
      var _a2;
      return ((_a2 = element.querySelector(sel)) == null ? void 0 : _a2.textContent.replace(/\s+/g, " ").trim()) || "";
    };
    const newsHeading = text("h2.newscardsheader") || "Newsfeed";
    const viewAll = element.querySelector(".view-all-container a[href]");
    const heroCta = hero.querySelector("strong a[href]");
    const heroSub = [...hero.querySelectorAll("p")].map((p) => p.textContent.trim()).find((t) => /join our network/i.test(t)) || "";
    const el = (tag, txt) => {
      const n = document.createElement(tag);
      if (txt) n.textContent = txt;
      return n;
    };
    const eyebrow = (txt) => {
      const p = el("p");
      p.append(el("em", txt));
      return p;
    };
    const meta = (rows) => WebImporter.Blocks.createBlock(document, { name: "Section Metadata", cells: rows });
    const link = (href, label) => {
      const a = el("a", label);
      a.href = href;
      return a;
    };
    const out = [];
    const section = (...nodes) => {
      if (out.length) out.push(el("hr"));
      out.push(...nodes.filter(Boolean));
    };
    section(hero);
    section(WebImporter.Blocks.createBlock(document, {
      name: "section-nav",
      cells: [[link("#updates", "Latest updates")], [link("#quick-links", "Quick links")], [link("#newsfeed", "Newsfeed")]]
    }));
    if (updates) {
      section(
        eyebrow("Provider notices"),
        el("h2", "Latest updates"),
        updates,
        meta([["style", "light"], ["id", "updates"]])
      );
    }
    if (links) {
      section(
        eyebrow("Quick links"),
        el("h2", "Tools and resources for providers"),
        links,
        meta([["style", "dark"], ["id", "quick-links"]])
      );
    }
    if (articles) {
      const nodes = [eyebrow("Provider news"), el("h2", newsHeading), articles];
      if (viewAll) {
        const p = el("p");
        const em = el("em");
        em.append(link(viewAll.getAttribute("href"), "View all news"));
        p.append(em);
        nodes.push(p);
      }
      nodes.push(meta([["id", "newsfeed"]]));
      section(...nodes);
    }
    if (heroCta) {
      const [, rest] = heroSub.split(/\s+-\s+/);
      const p = el("p", rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : "");
      const btn = el("p");
      const strong = el("strong");
      strong.append(link(heroCta.getAttribute("href"), heroCta.textContent.trim()));
      btn.append(strong);
      section(el("h2", "Join our network"), p.textContent ? p : null, btn, meta([["style", "band, cta"]]));
    }
    const head = document.head;
    const metaContent = (sel) => {
      var _a2, _b;
      return ((_b = (_a2 = head.querySelector(sel)) == null ? void 0 : _a2.getAttribute("content")) == null ? void 0 : _b.trim()) || "";
    };
    const title = metaContent('meta[property="og:title"]') || metaContent('meta[name="twitter:title"]') || ((_a = head.querySelector("title")) == null ? void 0 : _a.textContent.trim()) || "Highmark Wholecare Provider Resource Center";
    const description = metaContent('meta[name="description"]') || metaContent('meta[property="og:description"]');
    const image = metaContent('meta[property="og:image"]');
    const pageMeta = { Title: title };
    if (description) pageMeta.Description = description;
    if (image) {
      const img = el("img");
      img.src = image;
      pageMeta.Image = img;
    }
    pageMeta.Theme = "engen, wholecare-modern";
    out.push(el("hr"), WebImporter.Blocks.createBlock(document, { name: "Metadata", cells: pageMeta }));
    head.querySelectorAll('title, meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]').forEach((n) => n.remove());
    out.forEach((n) => n.removeAttribute && n.removeAttribute("data-modern-role"));
    element.replaceChildren(...out);
  }

  // tools/importer/import-wholecare-modern.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-feature": parse,
    "cards-updates": parse2,
    "cards-links": parse3,
    "cards-articles": parse4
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
    params.targets = { blocks, template: PAGE_TEMPLATE };
  }
  var import_wholecare_modern_default = {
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
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = WebImporter.FileUtils.sanitizePath("/wholecare-modern");
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }];
    }
  };
  return __toCommonJS(import_wholecare_modern_exports);
})();
