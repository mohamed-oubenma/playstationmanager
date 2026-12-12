# PS Workshop Manager

A browser-based manager for PS3 and PS4 workshop orders, with an Arabic / Moroccan Darija interface and right-to-left layout.

## Features

- Track customer orders, installation progress, payments in MAD, and delivery status.
- Browse and manage a starter game catalog with storage sizes and drive labels.
- Build orders against the console's estimated usable disk space.
- Print customer tickets and prepare WhatsApp messages.
- Switch between light and dark themes.
- Export and restore JSON backups.

## Run locally

No build step or package installation is required. From the project directory, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://localhost:8000](http://localhost:8000) in a modern browser.

## Data storage

Orders, catalog changes, and settings are stored in the current browser's `localStorage`. There is no backend or automatic synchronization between devices. Export backups regularly; clearing browser storage removes saved data. Keep exported backups private because they may include customer details.

The app starts with two labeled demo orders, which can be removed using the demo banner.

## Project files

- `index.html`: application layout.
- `styles.css`: responsive styles and themes.
- `data/games.js`: starter catalog and console models.
- `js/storage.js`: browser persistence, migration, and backups.
- `js/app.js`: interface and application behavior.
- `manifest.json`: web app metadata.
