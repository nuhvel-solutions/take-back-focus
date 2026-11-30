/* ===== Take Back Focus on Facebook =====
 *
 * Facebook is a single-page app with obfuscated, ever-changing class names,
 * so we lean on stable ARIA landmarks ([role="main"], [role="banner"]) and
 * re-apply our changes on every DOM mutation. Facebook's client-side route
 * changes always re-render the page, so the observer also catches navigation.
 */

(function () {
  "use strict";

  // Per-tab bypass: sessionStorage clears when the tab closes, so the feed
  // hides itself again the next time you open Facebook.
  const BYPASS_KEY = "tbf_feed_bypass";
  let bypassedThisPage = false;
  let settings = DEFAULTS;

  function feedBypassed() {
    try {
      return sessionStorage.getItem(BYPASS_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setFeedBypassed() {
    try {
      sessionStorage.setItem(BYPASS_KEY, "1");
    } catch (e) {
      /* storage disabled: the bypass lasts until the next page load */
    }
    bypassedThisPage = true;
  }

  function isHomePage() {
    const p = location.pathname;
    return p === "/" || p === "/home.php";
  }

  function isMessagesPage() {
    return location.pathname.startsWith("/messages");
  }

  // The Reels and Stories viewers. Making your own story stays available.
  function blockedPage() {
    const p = location.pathname;
    if (settings.facebookReels && /^\/reels?(\/|$)/.test(p)) return "Reels";
    if (settings.facebookStories && /^\/stories(\/|$)/.test(p) && !p.startsWith("/stories/create")) return "Stories";
    return null;
  }

  // --- Feed placeholder (with the "show anyway" bypass button) ---

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function ensurePlaceholder() {
    // The placeholder must be a DIRECT child of [role="main"]: facebook.css hides
    // every direct child of main except this card. If main isn't there yet
    // (early SPA boot), bail; the MutationObserver will call us again.
    const main = document.querySelector('[role="main"]');
    if (!main) return;

    let card = document.querySelector(".tbf-placeholder");
    if (card) {
      if (card.parentElement !== main) main.insertBefore(card, main.firstChild);
      return;
    }

    card = element("div", "tbf-placeholder tbf-card");
    card.append(
      element("h2", null, "Feed hidden"),
      element("p", null, "Take Back Focus is keeping your home feed out of the way."),
      element("button", "tbf-bypass", "Show feed anyway")
    );
    card.querySelector("button").type = "button";
    card.querySelector("button").addEventListener("click", function () {
      setFeedBypassed();
      apply();
    });

    main.insertBefore(card, main.firstChild);
  }

  function removePlaceholder() {
    const card = document.querySelector(".tbf-placeholder");
    if (card) card.remove();
  }

  // --- Reels and Stories pages: a card over the page, below the top bar ---

  function ensureOverlay(name) {
    if (!document.body) return;
    let overlay = document.querySelector(".tbf-overlay");
    if (overlay && overlay.dataset.name === name) return;
    if (overlay) overlay.remove();

    overlay = element("div", "tbf-overlay");
    overlay.dataset.name = name;
    const card = element("div", "tbf-card");
    card.append(
      element("h2", null, name + " hidden"),
      element("p", null, "Take Back Focus is keeping " + name + " out of the way. To watch them, turn " + name + " on in its menu in the toolbar.")
    );
    overlay.append(card);
    document.body.append(overlay);
    pauseMedia();
  }

  function removeOverlay() {
    const overlay = document.querySelector(".tbf-overlay");
    if (overlay) overlay.remove();
  }

  // Facebook starts the reel or story underneath on its own; keep it silent.
  function pauseMedia() {
    for (const media of document.querySelectorAll("video, audio")) media.pause();
  }

  document.addEventListener(
    "play",
    function (event) {
      if (blockedPage()) event.target.pause();
    },
    true
  );

  // --- Apply the right state for the current page ---

  function apply() {
    const root = document.documentElement;

    // The /messages cleanup is pure CSS keyed off this class.
    root.classList.toggle("tbf-messages", settings.facebookMessagesBar && isMessagesPage());

    const shouldBlockFeed = settings.facebookFeed && isHomePage() && !bypassedThisPage && !feedBypassed();
    root.classList.toggle("tbf-block-feed", shouldBlockFeed);

    if (shouldBlockFeed) {
      ensurePlaceholder();
    } else {
      removePlaceholder();
    }

    // Reels and Stories inside other pages are hidden by CSS keyed off these.
    root.classList.toggle("tbf-block-reels", settings.facebookReels);
    root.classList.toggle("tbf-block-stories", settings.facebookStories);

    const page = blockedPage();
    if (page) {
      ensureOverlay(page);
    } else {
      removeOverlay();
    }
  }

  // --- Wire up: initial run, DOM mutations, back/forward ---

  const observer = new MutationObserver(apply);

  function startObserving() {
    observer.observe(document.body, { childList: true, subtree: true });
    apply();
  }

  window.addEventListener("popstate", apply);
  watchSettings(function (current) {
    settings = current;
    apply();
  });

  if (document.body) {
    startObserving();
  } else {
    document.addEventListener("DOMContentLoaded", startObserving);
  }

  // Hide the feed before <body> exists, so it never flashes on load.
  apply();
})();
