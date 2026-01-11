# Marley Spoon Ratings Collector

A Chrome extension that allows users to rate dishes on the Marley Spoon [website](https://marleyspoon.nl/) and stores the ratings with cloud synchronization.

## Features

- ⭐ **5-star rating system** for dishes
- 💾 **Local storage** with chrome.storage.local
- ☁️ **Cloud sync** across devices via chrome.storage.sync
- 📤 **Export ratings** to JSON file
- 📥 **Import ratings** from JSON file
- 🗑️ **Delete individual ratings** from popup
- 🎯 **Works on both** dish grid pages and detail pages
- 🔄 **Real-time updates** across all open tabs and devices

## Installation

1. Download or clone this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable "Developer mode" in the top right.
4. Click "Load unpacked" and select the folder containing this extension.
5. The extension is now installed.

## Usage

### Rating Dishes

- Navigate to Marley Spoon website (marleyspoon.nl).
- For each dish, the extension will render a 5-star rating element below the dish name.
- Click on a star to set or update the rating for that dish (1-5 stars).
- Ratings appear on both:
  - **Grid pages** with multiple dishes
  - **Detail pages** when viewing a single dish
- Ratings sync automatically across all your devices signed in with the same Google Account.

### Managing Ratings

Click the extension icon to open the popup and:
- **View all ratings** sorted alphabetically
- **Export ratings** to a JSON file for backup
- **Import ratings** from a previously exported JSON file
- **Delete individual ratings** using the ✕ button next to each dish

### Data Backup

- **Export**: Click "Export JSON" to download all ratings
- **Import**: Click "Import JSON" to restore from a backup file
- Imported ratings merge with existing ones (imported data takes precedence)

## Technical Details

### Storage

- **Local storage** (`chrome.storage.local`): Primary storage, ~5-10 MB limit
- **Sync storage** (`chrome.storage.sync`): Cloud synchronization, ~100 KB limit
- Data persists across browser restarts and survives extension updates
- Data is only lost if extension is uninstalled or manually cleared

### Selectors

The extension targets dishes using:

**Grid pages:**
- Container: `.grid.grid-cols-1.gap-4.md\:grid-cols-3 .rounded-container`
- Title part 1: `.font-sans.text-sm.font-strong.leading-sm`
- Title part 2: `.font-sans.text-xs.leading-xs.mt-1`

**Detail pages:**
- Title part 1: `.font-serif.text-2xl.font-strong.leading-3xl`
- Title part 2: `.font-sans.text-base.leading-base.mt-1`

### Dynamic Content Support

- Uses `MutationObserver` to detect lazy-loaded dishes
- Works in iframes (e.g., `accounts-next/lime-overlay`)
- Multiple delayed retries to catch late-loading content

## Files

- `manifest.json` - Extension configuration (Manifest V3)
- `content.js` - Main logic for rendering and managing ratings
- `popup.html` - Popup interface
- `popup.js` - Popup logic for displaying and managing ratings
- `README.md` - This file

## Notes

- Adjust selectors in `content.js` if the website structure changes.
- Stars use Unicode characters (★/☆) with CSS hover effects.
- Click propagation is prevented to avoid opening dish pages when rating.
- Sync storage may reach quota with very large datasets; local storage will continue to work.
