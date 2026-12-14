# PS Workshop Manager

A browser-based manager for PS3 and PS4 workshop orders, with an Arabic / Moroccan Darija interface and right-to-left layout.

## Features

- Track customer orders, installations, removals, payments in MAD, and delivery status.
- Browse and manage a starter game catalog with storage sizes and drive labels.
- Prioritize missing games using researched PS3 and PS4 shortlists, with source links and a suggested acquisition order.
- Recognize games by small local covers beside their names in the catalog, order builder, installation checklist, and tickets.
- Build orders against the console's estimated usable disk space.
- Print customer tickets and prepare WhatsApp messages.
- Switch between light and dark themes.
- Export and restore JSON backups.
- Install as a Progressive Web App (PWA) for offline use on mobile and desktop.

## Run locally

No build step or package installation is required. From the project directory, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://localhost:8000](http://localhost:8000) in a modern browser.

## GitHub Pages deployment

The workflow in `.github/workflows/deploy-pages.yml` publishes the app on every
push to `main` (or via **Actions → Deploy to GitHub Pages → Run workflow**).
One-time setup: in **Settings → Pages → Build and deployment → Source**, select
**GitHub Actions** instead of **Deploy from a branch**.

The workflow runs the existing Node tests, copies the static site, and stamps
`sw.js` with the full deployed Git commit SHA. It checks that the stamped
worker is valid JavaScript before publishing. Do not manually change cache
versions. Installed PWAs check for a new worker when opened, returned to the
foreground, or reconnected; use the app's update prompt to activate it.
Cache updates do not erase localStorage orders. The source worker has a
local-development fallback; the generated version is only in the deployed
artifact.

## Game removals

In a new or existing order, enter the free space shown on the console **before** removing games. Switch between **تنصيب ألعاب** for installations and **حذف من بلا الكليان** for removals. You can save either list alone or both together.

The removal picker includes games the shop does not stock. For a missing title, type its name in the search field and use the button below it. Adjust the size on the selected game to match the console. Unknown sizes add no free space to the estimate.

The app tracks the work. Remove each game on the console yourself and check it off separately. The shop catalog stays unchanged. For orders with removals, complete both checklists before marking the order ready or preparing the WhatsApp notification.

## Data storage

Orders, catalog changes, and settings are stored in the current browser's `localStorage`. There is no backend or automatic synchronization between devices. Export backups regularly; clearing browser storage removes saved data. Keep exported backups private because they may include customer details.

The app starts with two labeled demo orders, which can be removed using the demo banner.

## Game artwork

Game covers and logos are stored in `assets/games/` as JPEG thumbnails with a maximum dimension of 128 pixels. They load on demand and work without an external image service. Shared artwork is reused across console versions, and custom games use a controller placeholder.

Hover the mouse over a game picture for about a second to see a larger preview and its title. Moving away, scrolling, clicking, or pressing Escape dismisses it. The preview reuses the local thumbnail.

Artwork sources and edition notes are recorded in [`assets/games/sources.json`](assets/games/sources.json). Some editions share the original game's art; unofficial patches and mods use a series logo where appropriate. Artwork belongs to its respective rights holders.

## Project files

- `index.html`: application layout.
- `styles.css`: responsive styles and themes.
- `data/games.js`: starter catalog and console models.
- `data/recommendations.js`: researched acquisition lists and additional catalog games; see [research notes](docs/recommendation-research.md).
- `data/game-artwork.js`: local artwork filenames keyed by catalog game IDs.
- `js/storage.js`: browser persistence, migration, and backups.
- `js/orders.js`: order progress, storage estimates, game matching, and customer messages.
- `js/app.js`: interface and application behavior.
- `manifest.json`: web app metadata.
- `sw.js`: Service Worker for offline caching and PWA installation.
