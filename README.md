# YouTube Link Extractor Chrome Extension

A simple Chrome extension that extracts and displays the current YouTube video URL when you click on the extension icon.

## Features

- 🎥 Automatically detects YouTube video pages
- 📋 One-click copy to clipboard
- 🎨 Clean, modern popup interface
- ⚡ Fast and lightweight
- 🔄 Works with YouTube's single-page application navigation

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your Chrome toolbar (Chrome will use a default icon)

## Usage

1. Navigate to any YouTube video page
2. Click on the extension icon in your Chrome toolbar
3. The popup will display the current video URL
4. Click "Copy Link" to copy the URL to your clipboard

## Files

- `manifest.json` - Extension configuration
- `popup.html` - Popup interface
- `popup.js` - Popup functionality
- `content.js` - Content script for YouTube pages

## Notes

- The extension only works on YouTube video pages (`youtube.com/watch`)
- The extension uses Chrome's Manifest V3
- No custom icons required - Chrome will use a default icon
