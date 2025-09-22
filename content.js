// Content script for YouTube Link Extractor
// This script runs on YouTube pages to help detect video changes

(function() {
  'use strict';

  // Function to get the current video URL
  function getCurrentVideoUrl() {
    const currentUrl = window.location.href;
    
    // Check if we're on a video page
    if (currentUrl.includes('youtube.com/watch')) {
      const url = new URL(currentUrl);
      const videoId = url.searchParams.get('v');
      
      if (videoId) {
        return `https://www.youtube.com/watch?v=${videoId}`;
      }
    }
    
    return null;
  }

  // Listen for URL changes (when user navigates to different videos)
  let lastUrl = location.href;
  new MutationObserver(() => {
    const currentUrl = location.href;
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl;
      
      // Send message to popup if it's open
      chrome.runtime.sendMessage({
        type: 'URL_CHANGED',
        url: getCurrentVideoUrl()
      });
    }
  }).observe(document, { subtree: true, childList: true });

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GET_CURRENT_URL') {
      sendResponse({
        url: getCurrentVideoUrl(),
        isVideoPage: window.location.href.includes('youtube.com/watch')
      });
    }
  });

  // Store the current video URL in a global variable for easy access
  window.currentYouTubeVideoUrl = getCurrentVideoUrl();
})();
