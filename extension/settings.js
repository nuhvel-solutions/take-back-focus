// The blockers and their switches, shared by the content scripts and the
// toolbar menu. Every blocker is on until the user turns it off, except those
// marked `default: false`.
const api = globalThis.browser ?? globalThis.chrome;

const BLOCKERS = [
  { site: "Facebook", key: "facebookFeed", label: "Home feed" },
  { site: "Facebook", key: "facebookReels", label: "Reels" },
  { site: "Facebook", key: "facebookStories", label: "Stories" },
  { site: "Facebook", key: "facebookMessagesBar", label: "Top bar on Messages" },
  { site: "YouTube", key: "youtubeShorts", label: "Shorts" },
  { site: "YouTube", key: "youtubeHome", label: "Home recommendations" },
  { site: "YouTube", key: "youtubeSidebar", label: "Suggestions next to videos" },
  { site: "YouTube", key: "youtubeEndScreen", label: "Suggestions after a video" },
  { site: "YouTube", key: "youtubeAutoplay", label: "Autoplay of the next video" },
  { site: "YouTube", key: "youtubeComments", label: "Comments", default: false },
  { site: "Instagram", key: "instagramFeed", label: "Home feed" },
  { site: "Instagram", key: "instagramReels", label: "Reels" },
  { site: "Instagram", key: "instagramExplore", label: "Explore" },
  { site: "Instagram", key: "instagramStories", label: "Stories" },
  { site: "X", key: "xForYou", label: "For you timeline" },
  { site: "X", key: "xExplore", label: "Explore and trends" },
  { site: "X", key: "xWhoToFollow", label: "Who to follow" },
];

const DEFAULTS = Object.fromEntries(BLOCKERS.map((b) => [b.key, b.default ?? true]));

// Calls back with the current settings now and after every change.
function watchSettings(callback) {
  const read = () => api.storage.sync.get(DEFAULTS).then(callback, () => callback(DEFAULTS));
  api.storage.onChanged.addListener((changes, area) => {
    if (area === "sync") read();
  });
  read();
}
