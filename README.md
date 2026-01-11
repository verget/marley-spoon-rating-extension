# Marley Spoon Ratings Collector

A Chrome extension that allows users to rate dishes on the Marley Spoon website and stores the ratings locally.

## Installation

1. Download or clone this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable "Developer mode" in the top right.
4. Click "Load unpacked" and select the folder containing this extension.
5. The extension is now installed.

## Usage

- Navigate to Marley Spoon website (marleyspoon.com).
- For each dish, the extension will render a 5-star rating element below the dish name.
- If no rating exists, all stars are unfilled (gray).
- If a rating exists, the corresponding number of stars are filled (gold).
- Click on a star to set or update the rating for that dish.
- Click the extension icon to view all saved ratings in the popup.

## Notes

- Ratings are stored locally in Chrome storage.
- The content script targets dishes within a grid container (`.grid.grid-cols-1.gap-4.md\:grid-cols-3`) and extracts dish names from two text blocks: one with classes `.font-sans.text-sm.font-strong.leading-sm` and another with `.font-sans.text-xs.leading-xs.mt-1`.
- Adjust selectors in `content.js` if the website structure changes.
- Stars use Unicode characters and CSS for styling; hover effects are included for better UX.