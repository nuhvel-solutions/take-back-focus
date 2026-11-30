/* ===== Take Back Focus on Instagram =====
 *
 * Instagram's class names are obfuscated, so this leans on <main>, paths and
 * link addresses. Instagram changes pages without loading them and fires no
 * event for it, so a MutationObserver re-applies everything, as on Facebook.
 */

(function () {
  "use strict";

  const BYPASS_KEY = "tbf_ig_feed_bypass";
  let settings = DEFAULTS;
  let settingsRead = false;
  let bypassedThisPage = false;

  function feedBypassed() {
    try {
      return bypassedThisPage || sessionStorage.getItem(BYPASS_KEY) === "1";
    } catch (e) {
      return bypassedThisPage;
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

  // The page whose content is replaced by a card, if any. The sign-in page
  // also lives at "/", and has a password field.
  function coveredPage() {
    const p = location.pathname;
    if (settings.instagramFeed && p === "/" && !feedBypassed() && !document.querySelector('input[type="password"]')) return "Feed";
    if (settings.instagramReels && /^\/reels(\/|$)/.test(p)) return "Reels";
    if (settings.instagramExplore && /^\/explore\/?$/.test(p)) return "Explore";
    if (settings.instagramStories && /^\/stories(\/|$)/.test(p)) return "Stories";
    return null;
  }

  // A link to a reel in the swipe feed opens it as a single post, so a reel
  // someone sends still plays without the swipe to the next one. Only for the
  // address the tab opened with: the swipe feed shows each reel's address as
  // it plays. Only once the switches are read: leaving can't be undone.
  const openedAt = location.pathname;
  function leaveReels() {
    const match = openedAt.match(/^\/reels\/([\w-]+)\/?$/);
    if (settingsRead && settings.instagramReels && match && location.pathname === openedAt) location.replace("/reel/" + match[1] + "/");
  }

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  const MESSAGES = {
    Feed: ["Feed hidden", "Take Back Focus is keeping your home feed out of the way."],
    Reels: ["Reels hidden", "Take Back Focus is keeping Reels out of the way. To watch them, turn Reels on in its menu in the toolbar."],
    Stories: ["Stories hidden", "Take Back Focus is keeping Stories out of the way. To watch them, turn Stories on in its menu in the toolbar."],
    Explore: ["Explore hidden", "Take Back Focus is keeping Explore out of the way. Search still works. To browse Explore, turn it on in its menu in the toolbar."],
  };

  // The card must be a direct child of <main>: instagram.css hides every
  // other one. The Stories viewer has no <main>, so it is covered whole.
  function ensureCard(page) {
    let card = document.querySelector(".tbf-placeholder");
    if (card && card.dataset.page !== page) {
      removeCard();
      card = null;
    }
    let parent = document.querySelector("main");
    if (page === "Stories") {
      parent = document.querySelector(".tbf-overlay");
      if (!parent && document.body) {
        parent = element("div", "tbf-overlay");
        document.body.append(parent);
      }
    }
    if (!parent) return;
    if (card) {
      if (card.parentElement !== parent) parent.prepend(card);
      return;
    }
    card = element("div", "tbf-placeholder tbf-card");
    card.dataset.page = page;
    card.append(element("h2", null, MESSAGES[page][0]), element("p", null, MESSAGES[page][1]));
    if (page === "Feed") {
      const button = element("button", "tbf-bypass", "Show feed anyway");
      button.type = "button";
      button.addEventListener("click", function () {
        setFeedBypassed();
        apply();
      });
      card.append(button);
    }
    parent.prepend(card);
    pauseMedia();
  }

  function removeCard() {
    document.querySelector(".tbf-placeholder")?.remove();
    document.querySelector(".tbf-overlay")?.remove();
  }

  function pauseMedia() {
    for (const media of document.querySelectorAll("video, audio")) media.pause();
  }

  document.addEventListener(
    "play",
    function (event) {
      if (coveredPage()) event.target.pause();
    },
    true
  );

  // The Stories tray has no name of its own: it is the largest box around a
  // Stories link on home that links nowhere else and holds no post.
  function markStoriesTray() {
    for (const tray of document.querySelectorAll(".tbf-ig-tray")) tray.classList.remove("tbf-ig-tray");
    const main = document.querySelector("main");
    if (!settings.instagramStories || location.pathname !== "/" || !main) return;
    const onlyStories = (box) =>
      !box.querySelector("article") && [...box.querySelectorAll("a")].every((a) => a.getAttribute("href")?.startsWith("/stories/"));
    for (const link of main.querySelectorAll('a[href^="/stories/"]')) {
      if (link.closest("article, .tbf-ig-tray")) continue;
      let tray = null;
      for (let box = link.parentElement; box !== main && onlyStories(box); box = box.parentElement) tray = box;
      tray?.classList.add("tbf-ig-tray");
    }
  }

  function apply() {
    const root = document.documentElement;
    const page = coveredPage();
    root.classList.toggle("tbf-ig-cover", !!page);
    if (page) ensureCard(page);
    else removeCard();
    root.classList.toggle("tbf-ig-home", location.pathname === "/");
    root.classList.toggle("tbf-ig-reels", settings.instagramReels);
    root.classList.toggle("tbf-ig-explore", settings.instagramExplore);
    if (document.body) markStoriesTray();
    leaveReels();
  }

  const observer = new MutationObserver(apply);

  function startObserving() {
    observer.observe(document.body, { childList: true, subtree: true });
    apply();
  }

  window.addEventListener("popstate", apply);
  watchSettings(function (current) {
    settings = current;
    settingsRead = true;
    apply();
  });

  if (document.body) startObserving();
  else document.addEventListener("DOMContentLoaded", startObserving);

  apply();
})();
