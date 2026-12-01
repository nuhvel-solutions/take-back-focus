# Take Back Focus

A browser extension that hides the parts of Facebook, YouTube, Instagram and X
made to keep you scrolling, and leaves everything else alone. Each part has its own
switch in the toolbar menu, on by default except YouTube comments, and a change applies to open tabs
without a reload.

- **Facebook home feed:** a card takes its place, with a **Show feed anyway**
  button that lasts until you close the tab.
- **Facebook Reels:** the Reels tab and Reels in the feed are hidden, and
  Reels pages are covered by a card.
- **Facebook Stories:** the Stories tray is hidden, and Stories pages are
  covered by a card.
- **Facebook's top bar on Messages:** removed, so Messages fills the window.
- **YouTube Shorts:** Shorts shelves, Shorts in results and the Shorts menu
  entry are hidden. A `/shorts/<id>` link opens as a normal video.
- **YouTube home recommendations:** the home grid is replaced by a note.
- **YouTube watch page:** the suggestions next to a video, the wall of videos
  and the creator's tiles at the end, and autoplay of the next video (the
  countdown is cancelled; a playlist you picked plays on). Comments have a
  switch too, off by default.
- **Instagram home feed:** a card takes its place, with a **Show feed anyway**
  button that lasts until you close the tab. Reels in the feed and the Reels
  menu entry are hidden too.
- **Instagram Reels, Explore and Stories pages:** a card instead, with nothing
  playing behind it. Explore keeps its search box, since Instagram's Search
  opens there. A link to a reel opens that one post.

- **X:** while **For you** is the picked Home tab, a card takes the place of
  its timeline; Following, one tab over, is untouched. Explore pages show a card
  with their own search field, and the trends, Today's News and Who to follow
  boxes are gone from the side column.

Instagram's Stories tray is in the menu and still being checked on a live
account.

## Install

- **Firefox:** [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/take-back-focus/)
- **Chrome, Edge, Brave and other Chromium browsers:** not in the stores yet;
  build it and load it unpacked as below.

## Build

Needs Node.js 20.11 or later and `zip`.

```sh
npm install
npm run build
```

This writes `dist/chrome/`, `dist/firefox/` and a zip of each.

To load the unpacked extension:

- **Chrome, Edge, Brave:** open `chrome://extensions`, turn on Developer mode,
  click **Load unpacked** and pick `dist/chrome`.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, click **Load
  Temporary Add-on** and pick `dist/firefox/manifest.json`.

The extension itself is plain JavaScript and CSS in `extension/`.

## Privacy

It asks only for `storage` (to keep your switches) and access to
`*.facebook.com`, `www.youtube.com`, `www.instagram.com` and `x.com`. It
collects nothing. See the
[privacy policy](https://takebackfocus.nuhvel.solutions/privacy/).

## Contributing

Issues are welcome. The sites change their pages often; if
something slips through, open an issue saying which page and browser.

## License

[MIT](LICENSE)
