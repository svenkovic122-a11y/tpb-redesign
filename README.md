# TPB Redesign

A browser extension that redesigns The Pirate Bay in its own colours: parchment, tan and saddle brown, with a dark-wood dark mode. The goal is a page that's easy to read: clean titles, filters that match your results, and torrent descriptions you can scan.

![Same search: original site, my old version, this version](screenshots/before-after-results.png)

## Features

- **Clean titles.** `Dune.Part.Two.2024.2160p.WEB-DL.DDP5.1.Atmos.DV.HDR.H.265-FLUX` becomes **Dune Part Two** 2024 with small `4K` `HDR` `WEB` `H.265` tags. Hover over a title to see the full release name.
- **Filters built from your results.** Only the tags that actually appear in your results are shown, each with a count. Pick 4K + HDR and only those releases stay.
- **A real results table.** Size, seeds, leechers and age line up in columns. Click a column title to sort.
- **Readable torrent pages.** Long descriptions are split into plot, cast and crew, file, video and audio specs, and IMDb, cover and screenshot links. The original text is still under "Full description".
- **Porn hidden unless you pick it.** "All" searches leave the porn category out. On Recent and Top 100 it's hidden behind a "show" link. If you choose Porn yourself, it works as normal.
- **No ads, no fake download buttons.**
- **Light by default, dark with one click.** The sun/moon button in the top bar remembers your choice.

| | |
|---|---|
| ![Results](screenshots/clean-results.png) | ![Filters](screenshots/smart-filters-4k-hdr.png) |
| ![Torrent page](screenshots/torrent-page.png) | ![Light and dark](screenshots/light-and-dark.png) |

## Install

### Chrome, Brave, Edge, Opera
1. Download `tpb-redesign-<version>-chrome.zip` from [Releases](../../releases) and unzip it.
2. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the unzipped folder.

To update, unzip the new version over the old folder and click the ↻ reload button on the extension.

### Firefox
Download the `.xpi` from [Releases](../../releases) and open it in Firefox.

## Privacy

The extension only runs on `thepiratebay.org`. It doesn't collect, store or send anything. It has no analytics and makes no requests of its own. It only rearranges what's already on the page. The one thing it saves is your light/dark choice, kept in the site's local storage on your own computer.

## License

MIT. See [LICENSE](LICENSE).
