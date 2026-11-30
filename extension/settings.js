// The blockers and their switches, shared by the content scripts and the
// toolbar menu. Every blocker is on until the user turns it off.
const api = globalThis.browser ?? globalThis.chrome;

const BLOCKERS = [
  { site: "Facebook", key: "facebookFeed", label: "Home feed" },
  { site: "Facebook", key: "facebookReels", label: "Reels" },
  { site: "Facebook", key: "facebookStories", label: "Stories" },
  { site: "Facebook", key: "facebookMessagesBar", label: "Top bar on Messages" },
  { site: "YouTube", key: "youtubeShorts", label: "Shorts" },
  { site: "YouTube", key: "youtubeHome", label: "Home recommendations" },
];

const DEFAULTS = Object.fromEntries(BLOCKERS.map((b) => [b.key, true]));

// Calls back with the current settings now and after every change.
function watchSettings(callback) {
  const read = () => api.storage.sync.get(DEFAULTS).then(callback, () => callback(DEFAULTS));
  api.storage.onChanged.addListener((changes, area) => {
    if (area === "sync") read();
  });
  read();
}
