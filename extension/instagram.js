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

  // A link to a reel opens it as a single post (/p/<id>/), so a reel
  // someone sends still plays without the swipe to the next one. Signed in,
  // Instagram turns /reel/<id>/ into the swipe feed, so both addresses go.
  // A reel's address that follows another swipe feed address is the user
  // swiping, which stays covered. Only once the switches are read: leaving the
  // page can't be undone. At most twice for one reel within 10 seconds, in
  // case Instagram ever sends /p/ back.
  const REEL_KEY = "tbf_ig_reel_opened";
  let lastPath = null;
  function leaveReels() {
    if (!settingsRead) return;
    const p = location.pathname;
    const match = p.match(/^\/reels?\/([\w-]+)\/?$/);
    const swiping = lastPath !== null && /^\/reels(\/|$)/.test(lastPath);
    lastPath = p;
    if (!settings.instagramReels || !match || swiping) return;
    try {
      const [id, at, count] = (sessionStorage.getItem(REEL_KEY) ?? "").split(" ");
      const recent = id === match[1] && Date.now() - Number(at) < 10000;
      const times = Number(count) || 1;
      if (recent && times >= 2) return;
      sessionStorage.setItem(REEL_KEY, [match[1], recent ? at : Date.now(), recent ? times + 1 : 1].join(" "));
    } catch (e) {
      /* storage disabled: redirect anyway */
    }
    location.replace("/p/" + match[1] + "/");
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

  // Instagram's Search entry opens Explore, with the search box above the
  // grid. The box that holds both gets the card in place of everything but
  // the search box. Null until the search box is there.
  function exploreSearch() {
    const main = document.querySelector("main");
    let box = main?.querySelector('input:not([type="hidden"], [type="file"], [type="checkbox"], [type="radio"], [type="password"])');
    if (!box) return null;
    while (box.parentElement !== main && !box.parentElement.querySelector('a[href*="/p/"], a[href*="/reel/"]')) box = box.parentElement;
    return box;
  }

  // The card must be a direct child of <main> (or of the Explore box):
  // instagram.css hides every other one. The Stories viewer has no <main>, so
  // it is covered whole.
  function ensureCard(page) {
    let card = document.querySelector(".tbf-placeholder");
    if (card && card.dataset.page !== page) {
      removeCard();
      card = null;
    }
    let parent = document.querySelector("main");
    const search = page === "Explore" ? exploreSearch() : null;
    for (const el of document.querySelectorAll(".tbf-ig-search")) if (el !== search) el.classList.remove("tbf-ig-search");
    if (search) {
      search.classList.add("tbf-ig-search");
      parent = search.parentElement;
    }
    document.documentElement.classList.toggle("tbf-ig-search-kept", !!search);
    if (page === "Stories") {
      parent = document.querySelector(".tbf-overlay");
      if (!parent && document.body) {
        parent = element("div", "tbf-overlay");
        document.body.append(parent);
      }
    }
    if (!parent) return;
    const place = (card) => (search ? search.after(card) : parent.prepend(card));
    if (card) {
      if (card.parentElement !== parent || (search && card.previousElementSibling !== search)) place(card);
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
    place(card);
    pauseMedia();
  }

  function removeCard() {
    document.documentElement.classList.remove("tbf-ig-search-kept");
    for (const el of document.querySelectorAll(".tbf-ig-search")) el.classList.remove("tbf-ig-search");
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

  function apply() {
    const root = document.documentElement;
    const page = coveredPage();
    root.classList.toggle("tbf-ig-cover", !!page);
    if (page) ensureCard(page);
    else removeCard();
    root.classList.toggle("tbf-ig-home", location.pathname === "/");
    root.classList.toggle("tbf-ig-reels", settings.instagramReels);
    root.classList.toggle("tbf-ig-stories", settings.instagramStories);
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
