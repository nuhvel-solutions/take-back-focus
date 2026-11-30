/* ===== Take Back Focus on X =====
 *
 * X's markup has no stable names left (no data-testid, utility classes), so
 * this leans on paths, link addresses and X's own saved setting.
 */

(function () {
  "use strict";

  let settings = DEFAULTS;

  // X opens Home on the tab saved in localStorage as
  // "home.selectedTimeline.<user id>" ("for-you" or "following"), read once
  // when its app starts. Saving "following" first opens Home on Following;
  // picking For you by hand still works until the next page load, like "Show
  // feed anyway" on Facebook. The user id is in the twid cookie. It is saved
  // right away, before the switches are read, so X can't start first; with
  // the switch off, the old value goes back.
  const replaced = new Map();

  function openOnFollowing() {
    const id = document.cookie.match(/(?:^|;\s*)twid="?u(?:%3D|=)(\d+)/)?.[1];
    const keys = Object.keys(localStorage).filter((k) => /^home\.selectedTimeline\.\d+$/.test(k));
    if (id) keys.push("home.selectedTimeline." + id);
    for (const key of keys) {
      const old = localStorage.getItem(key);
      if (old === "following") continue;
      if (!replaced.has(key)) replaced.set(key, old);
      localStorage.setItem(key, "following");
    }
  }

  function putBackForYou() {
    for (const [key, old] of replaced) {
      if (localStorage.getItem(key) !== "following") continue;
      if (old === null) localStorage.removeItem(key);
      else localStorage.setItem(key, old);
    }
    replaced.clear();
  }

  function followSwitch() {
    try {
      if (settings.xForYou) openOnFollowing();
      else putBackForYou();
    } catch (e) {
      /* storage blocked: X opens wherever it would */
    }
  }

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function isExplore() {
    return /^\/explore(\/|$)/.test(location.pathname);
  }

  // The card must be a direct child of <main>: x.css hides every other one.
  function ensureCard() {
    const main = document.querySelector("main");
    if (!main) return;
    let card = document.querySelector(".tbf-placeholder");
    if (card) {
      if (card.parentElement !== main) main.prepend(card);
      return;
    }
    // Explore is also where X keeps search in a narrow window, so the card
    // brings its own.
    card = element("div", "tbf-placeholder tbf-card");
    const form = element("form", "tbf-search");
    const input = element("input");
    input.type = "search";
    input.placeholder = "Search X";
    input.setAttribute("aria-label", "Search X");
    form.append(input, element("button", null, "Search"));
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (input.value.trim()) location.assign("/search?q=" + encodeURIComponent(input.value.trim()) + "&src=typed_query");
    });
    card.append(
      element("h2", null, "Explore hidden"),
      element("p", null, "Take Back Focus is keeping Explore and its trends out of the way. Search still works. To browse Explore, turn it on in its menu in the toolbar."),
      form
    );
    main.prepend(card);
  }

  function apply() {
    const root = document.documentElement;
    const cover = settings.xExplore && isExplore();
    root.classList.toggle("tbf-x-cover", cover);
    if (cover) ensureCard();
    else document.querySelector(".tbf-placeholder")?.remove();
    root.classList.toggle("tbf-x-explore", settings.xExplore);
    root.classList.toggle("tbf-x-follow", settings.xWhoToFollow);
  }

  const observer = new MutationObserver(apply);

  function startObserving() {
    observer.observe(document.body, { childList: true, subtree: true });
    apply();
  }

  window.addEventListener("popstate", apply);

  followSwitch();
  watchSettings(function (current) {
    settings = current;
    followSwitch();
    apply();
  });

  if (document.body) startObserving();
  else document.addEventListener("DOMContentLoaded", startObserving);

  apply();
})();
