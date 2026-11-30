/* ===== Take Back Focus on YouTube =====
 *
 * YouTube's own element names are stable, so hiding is pure CSS in
 * youtube.css, keyed off classes on <html> that follow the switches. The one
 * thing CSS can't do is open a Short as a normal video.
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
    leaveShorts();
  }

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
