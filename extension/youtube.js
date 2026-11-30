/* ===== Take Back Focus on YouTube =====
 *
 * YouTube's own element names are stable, so hiding is pure CSS in
 * youtube.css, keyed off classes on <html> that follow the switches. CSS can't
 * open a Short as a normal video or stop the next video from starting.
 */

(function () {
  "use strict";

  let settings = DEFAULTS;
  let settingsRead = false;

  // A Short opens in the normal player, without the swipe to the next one.
  // Only once the switches are read: leaving the page can't be undone.
  function leaveShorts() {
    const match = location.pathname.match(/^\/shorts\/([\w-]+)/);
    if (settingsRead && settings.youtubeShorts && match) location.replace("/watch?v=" + match[1]);
  }

  function apply() {
    const root = document.documentElement;
    root.classList.toggle("tbf-yt-shorts", settings.youtubeShorts);
    root.classList.toggle("tbf-yt-home", settings.youtubeHome);
    root.classList.toggle("tbf-yt-sidebar", settings.youtubeSidebar);
    root.classList.toggle("tbf-yt-endscreen", settings.youtubeEndScreen);
    root.classList.toggle("tbf-yt-comments", settings.youtubeComments);
    leaveShorts();
    cancelAutoplay();
  }

  // When a video ends, YouTube counts down to the next one. Cancel it with
  // YouTube's own button, which lasts for this video only; the autoplay toggle
  // in the player would change the user's YouTube setting. A playlist the
  // user picked plays on; a Mix (its list starts with RD) is endless autoplay.
  // The player shows the cancelled state at all other times.
  function cancelAutoplay() {
    const list = new URLSearchParams(location.search).get("list");
    if (!settings.youtubeAutoplay || (list && !list.startsWith("RD"))) return;
    document.querySelector("#movie_player.ended-mode:not(.ytp-autonav-endscreen-cancelled-state) .ytp-autonav-endscreen-upnext-cancel-button")?.click();
  }

  // The countdown starts a moment after the video ends: watch the player.
  const playerObserver = new MutationObserver(cancelAutoplay);
  document.addEventListener(
    "ended",
    function (event) {
      const player = event.target.closest?.("#movie_player");
      if (player) playerObserver.observe(player, { attributes: true, attributeFilter: ["class"] });
      cancelAutoplay();
    },
    true
  );

  // YouTube changes pages without loading them and says so with this event.
  document.addEventListener("yt-navigate-finish", leaveShorts);
  window.addEventListener("popstate", leaveShorts);
  watchSettings(function (current) {
    settings = current;
    settingsRead = true;
    apply();
  });
  apply();
})();
