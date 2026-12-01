/* ===== Take Back Focus on X =====
 *
 * Signed in, X still marks its columns with data-testid; signed out, it serves
 * a different app without them. This leans on those names, paths, link
 * addresses and the order of the Home tabs.
 */

(function () {
  "use strict";

  let settings = DEFAULTS;

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  // Home's first tab is always For you; Following and any pinned lists come
  // after it. The tab names are translated, so the order is what's left. X
  // keeps Home underneath a dialog such as /compose/post, so the timeline
  // found on /home counts while it is still on the page.
  let homeTimeline = null;
  function forYouTimeline() {
    if (!settings.xForYou) return null;
    const column = document.querySelector('[data-testid="primaryColumn"]');
    const timeline = column?.querySelector('section[role="region"]');
    if (location.pathname === "/home") homeTimeline = timeline;
    else if (!timeline || timeline !== homeTimeline) return null;
    const firstTab = column.querySelector('[role="tablist"] [role="tab"]');
    return firstTab?.getAttribute("aria-selected") === "true" ? timeline : null;
  }

  // Explore is also where X keeps search in a narrow window, so its card
  // brings its own.
  function exploreCard() {
    const card = element("div", "tbf-placeholder tbf-card");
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
    return card;
  }

  function forYouCard() {
    const card = element("div", "tbf-placeholder tbf-card");
    card.append(
      element("h2", null, "For you hidden"),
      element("p", null, "Take Back Focus is keeping the For you timeline out of the way. Your Following timeline is in the tab next to it. To see For you, turn it on in its menu in the toolbar.")
    );
    return card;
  }

  // One card at a time: on Explore it is the only child of <main> that x.css
  // shows; on Home it sits in place of the For you timeline.
  function ensureCard(page, place) {
    let card = document.querySelector(".tbf-placeholder");
    if (card && card.dataset.page !== page) {
      card.remove();
      card = null;
    }
    if (!card) {
      card = page === "Explore" ? exploreCard() : forYouCard();
      card.dataset.page = page;
    }
    place(card);
  }

  function apply() {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const explore = settings.xExplore && /^\/explore(\/|$)/.test(location.pathname) && main;
    const timeline = forYouTimeline();
    root.classList.toggle("tbf-x-cover", !!explore);
    root.classList.toggle("tbf-x-foryou", !!timeline);
    if (explore) ensureCard("Explore", (card) => card.parentElement !== main && main.prepend(card));
    else if (timeline) ensureCard("ForYou", (card) => card.nextElementSibling !== timeline && timeline.before(card));
    else document.querySelector(".tbf-placeholder")?.remove();
    root.classList.toggle("tbf-x-explore", settings.xExplore);
    root.classList.toggle("tbf-x-follow", settings.xWhoToFollow);
  }

  const observer = new MutationObserver(apply);

  function startObserving() {
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
    apply();
  }

  window.addEventListener("popstate", apply);
  watchSettings(function (current) {
    settings = current;
    apply();
  });

  if (document.body) startObserving();
  else document.addEventListener("DOMContentLoaded", startObserving);

  apply();
})();
