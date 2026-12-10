/* eslint-disable */
/* global WebImporter */

/**
 * Highmark Wholecare cleanup transformer.
 * Removes non-authorable chrome and source-only noise. Selectors come from
 * migration-work/cleaned.html (providers.highmark.com/wholecare).
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // Global header / footer experience fragments (migrated separately).
    // Header XF also contains the site search bar and the dismissible CPT-codes toast.
    WebImporter.DOMUtils.remove(element, [
      '.experiencefragment:has(> .cmp-experiencefragment--header)',
      '.cmp-experiencefragment--header',
      '.experiencefragment:has(> .cmp-experiencefragment--footer)',
      '.cmp-experiencefragment--footer',
      '#experiencefragment-895a32b69a',
      '.header-bar',
      '.main-navigation',
      'nav',
      '.toast-message',
      '.footer',
      '.footer-disclaimer',
    ]);

    // Qualtrics feedback snippets and floating feedback button.
    WebImporter.DOMUtils.remove(element, [
      '[id^="ZN_"]',
      '.QSIFeedbackButton',
      '#QSIFeedbackButton-target-container',
    ]);

    // Empty embed, empty featured-articles container, spacer.
    WebImporter.DOMUtils.remove(element, [
      '.embed.aem-GridColumn',
      '.cmp-embed',
      '.featuredarticles',
      '.spacing.responsivegrid',
    ]);

    // Newscards client-side state messages (not authored content).
    WebImporter.DOMUtils.remove(element, [
      '.newscards-loading',
      '.newscards-error',
      '.newscards-empty',
    ]);

    // Notification carousel: hidden region targeting chips.
    WebImporter.DOMUtils.remove(element, ['.notification-block .region-text']);

    // "Authentication Required" tooltip spans injected into buttons/links.
    WebImporter.DOMUtils.remove(element, ['.tooltipHide']);

    // Newsfeed "View All" is an outlined button on the source: author it as an
    // italic link so EDS decorates it as a secondary button.
    element.querySelectorAll('.view-all-container a.view-all-button').forEach((a) => {
      if (a.closest('em')) return;
      const em = element.ownerDocument.createElement('em');
      a.replaceWith(em);
      em.append(a);
    });
  }

  if (hookName === 'afterTransform') {
    // Carousel UI controls (prev/next arrows, dots) - rebuilt by the block JS.
    WebImporter.DOMUtils.remove(element, [
      '.notification-block .nav-prev',
      '.notification-block .nav-next',
      '.notification-block .notification-dots',
    ]);

    // Non-authorable leftovers.
    WebImporter.DOMUtils.remove(element, [
      'title',
      'link',
      'script',
      'style',
      'noscript',
      'iframe',
      'form',
      'input',
    ]);

    // Strip tracking / framework attributes.
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (/^(data-(analytics|track|cmp|tooltip)|onclick|onload)/i.test(attr.name)) {
          el.removeAttribute(attr.name);
        }
      });
    });

    // Files in the source DAM (PDF manuals, forms) are not migrated: link them on the source
    // site. A site-relative /content/dam/... link would point at the EDS site, where the
    // upload rejects it as a missing asset.
    element.querySelectorAll('a[href^="/content/dam/"]').forEach((a) => {
      a.setAttribute('href', `https://providers.highmark.com${a.getAttribute('href')}`);
    });
  }
}
