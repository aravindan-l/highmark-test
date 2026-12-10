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

  // tools/importer/import-engen-enroll.js
  var import_engen_enroll_exports = {};
  __export(import_engen_enroll_exports, {
    default: () => import_engen_enroll_default
  });

  // tools/importer/parsers/engen-block.js
  function parse(element, { document }) {
    const name = element.getAttribute("data-block");
    const cells = [...element.children].filter((row) => row.tagName === "DIV").map((row) => [...row.children].filter((cell) => cell.tagName === "DIV").map((cell) => {
      const content = [...cell.childNodes];
      return content.length ? content : "";
    }));
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/engen-sections.js
  function transform(hookName, element, payload) {
    var _a;
    const { document } = payload;
    const sections = [...element.querySelectorAll("main > section, :scope > section")];
    if (hookName === "beforeTransform") {
      sections.forEach((section, i) => {
        if (i > 0) section.before(document.createElement("hr"));
      });
    }
    if (hookName === "afterTransform") {
      sections.forEach((section) => {
        const rows = [];
        const style = section.getAttribute("data-style");
        const id = section.getAttribute("data-id");
        if (style) rows.push(["style", style]);
        if (id) rows.push(["id", id]);
        if (rows.length) {
          section.append(WebImporter.Blocks.createBlock(document, { name: "Section Metadata", cells: rows }));
        }
      });
      const meta = {};
      const title = (_a = document.querySelector("head title")) == null ? void 0 : _a.textContent.trim();
      if (title) meta.Title = title;
      ["description", "theme", "nav", "footer"].forEach((key) => {
        var _a2;
        const value = (_a2 = document.querySelector(`head meta[name="${key}"]`)) == null ? void 0 : _a2.getAttribute("content");
        if (value) meta[key === "description" ? "Description" : key.charAt(0).toUpperCase() + key.slice(1)] = value;
      });
      if (meta.Theme || meta.Description) {
        const block = WebImporter.Blocks.createBlock(document, { name: "Metadata", cells: meta });
        const target = element.querySelector("main") || element;
        target.append(document.createElement("hr"), block);
      }
      document.querySelectorAll('head title, head meta[name="description"]').forEach((el) => el.remove());
    }
  }

  // tools/importer/import-engen-enroll.js
  var PAGE_TEMPLATE = {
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
          '[data-block="breadcrumb"]'
        ]
      },
      {
        "name": "hero-feature",
        "instances": [
          '[data-block="hero-feature"]'
        ]
      },
      {
        "name": "section-nav",
        "instances": [
          '[data-block="section-nav"]'
        ]
      },
      {
        "name": "stats",
        "instances": [
          '[data-block="stats"]'
        ]
      },
      {
        "name": "tabs-service",
        "instances": [
          '[data-block="tabs-service"]'
        ]
      },
      {
        "name": "cards-feature",
        "instances": [
          '[data-block="cards-feature"]'
        ]
      },
      {
        "name": "cards-steps",
        "instances": [
          '[data-block="cards-steps"]'
        ]
      },
      {
        "name": "accordion-faq",
        "instances": [
          '[data-block="accordion-faq"]'
        ]
      }
    ],
    "sections": []
  };
  var parsers = Object.fromEntries(PAGE_TEMPLATE.blocks.map((b) => [b.name, parse]));
  var sectionTransformers = [transform];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [...lateTransformers, ...correctionTransformers];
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
  function mapLocalImages(root, pageUrl) {
    const page = new URL(pageUrl);
    root.querySelectorAll("img[src]").forEach((img) => {
      try {
        const src = new URL(img.getAttribute("src"), page);
        if (src.origin === page.origin) img.setAttribute("src", `/content${src.pathname}`);
      } catch (e) {
      }
    });
  }
  var import_engen_enroll_default = {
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
      mapLocalImages(main, params.originalURL);
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }];
    }
  };
  return __toCommonJS(import_engen_enroll_exports);
})();
