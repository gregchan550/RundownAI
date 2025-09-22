# YouTube Link Extractor & Transcript Chrome Extension

A powerful Chrome extension that extracts YouTube video links and displays transcripts in a side panel that appears directly on the YouTube page.

## Features

- 🎥 Automatically detects YouTube video pages
- 📋 One-click copy to clipboard
- 📝 **NEW**: YouTube transcript extraction and display
- 🔍 Search through transcript text
- 📱 Side panel that appears on the right side of the video
- 🔄 Toggle on/off functionality with extension icon click
- 🎨 Clean, modern UI design that integrates with YouTube
- ⚡ Fast and lightweight
- 🔄 Works with YouTube's single-page application navigation

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your Chrome toolbar (Chrome will use a default icon)

## Usage

### How it Works
1. Navigate to any YouTube video page
2. Click the extension icon in your Chrome toolbar
3. A side panel will appear on the right side of the video
4. The panel shows video information and provides tools

### Features Available
- **Copy Video Link**: Click to copy the current video URL
- **Toggle Transcript**: Show/hide the transcript section
- **Load Transcript**: Fetch and display the video transcript
- **Search Transcript**: Use the search box to find specific text
- **Copy Transcript**: Copy the full transcript to clipboard
- **Close Panel**: Click the "×" button to close the panel

## Files

- `manifest.json` - Extension configuration
- `background.js` - Background script to handle icon clicks
- `content.js` - Content script that injects the side panel
- `sidepanel.css` - Styling for the side panel

## Notes

- The extension only works on YouTube video pages (`youtube.com/watch`)
- The extension uses Chrome's Manifest V3
- The side panel appears as a fixed overlay on the right side
- No custom icons required - Chrome will use a default icon

## Technical Details

- **Side Panel**: Injected directly into the YouTube page using content scripts
- **Background Script**: Handles extension icon clicks and communicates with content script
- **Transcript API**: Uses YouTube's timedtext API with CORS proxy
- **Responsive Design**: Adapts to different screen sizes