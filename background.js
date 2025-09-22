// Background script to handle extension icon clicks
chrome.action.onClicked.addListener(async (tab) => {
  // Check if we're on a YouTube page
  if (tab.url && tab.url.includes('youtube.com')) {
    try {
      // Send message to content script to toggle the side panel
      await chrome.tabs.sendMessage(tab.id, { action: 'toggleSidePanel' });
    } catch (error) {
      console.error('Error sending message to content script:', error);
      
      // If content script isn't loaded yet, try to inject it
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });
        
        // Wait a bit for the script to load, then try again
        setTimeout(async () => {
          try {
            await chrome.tabs.sendMessage(tab.id, { action: 'toggleSidePanel' });
          } catch (retryError) {
            console.error('Error after retry:', retryError);
          }
        }, 100);
      } catch (injectionError) {
        console.error('Error injecting content script:', injectionError);
      }
    }
  } else {
    // If not on YouTube, open YouTube
    chrome.tabs.create({ url: 'https://www.youtube.com' });
  }
});
