<p align="center">
  <img src="screenshots/banner.png" alt="TPB Redesign: The Pirate Bay, cleaned up in its own colours" width="100%">
</p>

<p align="center">
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/svenkovic122-a11y/tpb-redesign?label=version&color=8b5a33" alt="Latest version"></a>
  <img src="https://img.shields.io/badge/works%20in-Chrome%20%7C%20Brave%20%7C%20Edge%20%7C%20Opera-8b5a33" alt="Works in Chrome, Brave, Edge and Opera">
  <img src="https://img.shields.io/badge/tracking-none-5e3a20" alt="No tracking">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5e3a20" alt="MIT license"></a>
</p>

<p align="center">
  <a href="../../releases/latest"><b>⬇ Download</b></a> &nbsp;·&nbsp;
  <a href="#install">Install</a> &nbsp;·&nbsp;
  <a href="#features">Features</a> &nbsp;·&nbsp;
  <a href="#faq">FAQ</a>
</p>

---

**TPB Redesign** is a free browser extension that gives The Pirate Bay a clean, readable design in its own browns, with a dark-wood dark mode. It doesn't add features the site doesn't have. It makes what's already there easier to read and use.

<p align="center">
  <img src="screenshots/demo.gif" alt="Picking 4K and HDR filters, then switching to the dark theme" width="90%">
  <br><sub>Filters built from your results, then one click for dark mode</sub>
</p>

## Before and after

<p align="center">
  <img src="screenshots/before-after-results.png" alt="Same search on the original site, the old version of this extension and the current version">
  <br><sub>The same search: the original site, my first version, and this one</sub>
</p>

## Features

### Clean titles
Release names like `Dune.Part.Two.2024.2160p.WEB-DL.DDP5.1.Atmos.DV.HDR.H.265-FLUX` become **Dune Part Two** `2024`, with small tags for what matters: `4K` `HDR` `WEB` `H.265`. TV shows get an `S01E05` label. Hover over a title to see the full release name.

<img src="screenshots/clean-results.png" alt="Search results with clean titles and quality tags">

### Filters that match your results
No more wall of checkboxes. The filter bar only shows tags that actually appear in your results, each with a count. Tags in the same group (4K, 1080p) are combined with OR, and different groups (4K + HDR) with AND. There's also a quick text filter.

<img src="screenshots/smart-filters-4k-hdr.png" alt="4K and HDR filters selected, showing only matching releases">

### A proper results table
Size, seeds, leechers and age line up in columns under the classic tan header. Click a column title to sort. Ages show as "3 years" instead of raw dates. VIP and trusted uploaders get a small check badge instead of the green skulls.

### Readable torrent pages
Long descriptions are split into what you actually look for: the plot, genre/director/cast, **File / Video / Audio** specs side by side, and IMDb, cover and screenshot buttons. The original text is still one click away under "Full description".

<img src="screenshots/torrent-page-before-after.png" alt="A torrent page before and after">

### Light and dark
Parchment light theme by default. Click the moon in the top bar for dark wood. Your choice is remembered.

<img src="screenshots/light-and-dark.png" alt="Light and dark themes side by side">

### Porn hidden unless you ask for it
"All" searches leave the porn category out, and on Recent and Top 100 it's hidden behind a "show" link. If you pick Porn yourself, everything works as normal.

<img src="screenshots/adult-hidden-by-default.png" alt="Recent torrents with adult results hidden">

### No ads
VPN banners, side ads and fake download buttons are gone.

<details>
<summary><b>More screenshots: Browse and Top 100</b></summary>
<br>
<img src="screenshots/browse.png" alt="Browse page as a clean category index">
<img src="screenshots/top100.png" alt="Top 100 page">
<img src="screenshots/torrent-page.png" alt="Full torrent page">
</details>

## Install

### Chrome, Brave, Edge, Opera
1. Download **`tpb-redesign-<version>-chrome.zip`** from the [latest release](../../releases/latest) and unzip it somewhere it can stay. Don't delete the folder afterwards.
2. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`, `opera://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the unzipped folder.
5. Open [thepiratebay.org](https://thepiratebay.org).

**Updating:** unzip the new version over the old folder, then click the ↻ button on the extension in the extensions page.

### Firefox
Coming soon.

## Privacy

- Runs only on `thepiratebay.org`. It has no other permissions.
- Collects nothing and sends nothing: no analytics, no tracking, no requests of its own.
- The only thing it stores is your light/dark choice, in the site's local storage on your own computer.
- All the code is here and readable: one CSS file and three small scripts in [`extension/`](extension).

## FAQ

**Why does it need Developer mode?**
It isn't on the Chrome Web Store, and Chrome only installs extensions from outside the store this way. It's the same mechanism developers use to test their own extensions.

**Does it work on proxy or mirror sites?**
No, only on `thepiratebay.org`. Mirrors often change the page layout, and running on unknown sites would mean asking for more permissions.

**Something looks broken.**
TPB changes its pages now and then. [Open an issue](../../issues/new/choose) with a screenshot and the page address, and I'll fix it.

**How do I go back to the original look?**
Turn the extension off (or remove it) in your extensions page.

## Changelog
See [CHANGELOG.md](CHANGELOG.md).

## License
[MIT](LICENSE): use it, change it, share it.
