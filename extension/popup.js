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

// Firefox and Safari let people turn a site off, and Firefox doesn't grant a
// site added in an update. Ask for the sites the blockers can't reach yet.
const SITES = { Instagram: "https://www.instagram.com/*", X: "https://x.com/*" };
const allow = document.getElementById("allow");
let missing = [];

async function showAllow() {
  missing = [];
  for (const [site, origin] of Object.entries(SITES)) {
    if (!(await api.permissions.contains({ origins: [origin] }))) missing.push(site);
  }
  const sites = missing.join(" and ");
  allow.querySelector("span").textContent = `Take Back Focus can't reach ${sites} yet, so ${missing.length > 1 ? "their" : "its"} switches do nothing.`;
  allow.querySelector("button").textContent = `Allow on ${sites}`;
  allow.hidden = missing.length === 0;
}

// Firefox closes the menu while it asks; the request carries on.
allow.querySelector("button").addEventListener("click", () => {
  api.permissions.request({ origins: missing.map((site) => SITES[site]) }).catch(() => {}).then(showAllow);
});
showAllow();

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
