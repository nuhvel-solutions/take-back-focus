// One switch per blocker, grouped by site. A change is saved at once, and the
// content scripts pick it up from storage without a reload.
const list = document.getElementById("blockers");

for (const site of new Set(BLOCKERS.map((b) => b.site))) {
  const section = document.createElement("section");
  const heading = document.createElement("h2");
  heading.textContent = site;
  section.append(heading);

  for (const blocker of BLOCKERS.filter((b) => b.site === site)) {
    const row = document.createElement("label");
    const name = document.createElement("span");
    name.textContent = blocker.label;
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("role", "switch");
    input.dataset.key = blocker.key;
    input.addEventListener("change", () => api.storage.sync.set({ [blocker.key]: input.checked }));
    row.append(name, input);
    section.append(row);
  }
  list.append(section);
}

watchSettings((settings) => {
  for (const input of list.querySelectorAll("input")) input.checked = settings[input.dataset.key];
});

// Each browser's store review page, by the scheme of extension pages there.
// A browser with no store listing yet gets no "Rate it" link.
const REVIEW_PAGES = {
  "moz-extension:": "https://addons.mozilla.org/firefox/addon/take-back-focus/reviews/",
};

const reviewPage = REVIEW_PAGES[location.protocol];
if (reviewPage) {
  const rate = document.getElementById("rate");
  rate.querySelector("a").href = reviewPage;
  rate.hidden = false;
}
