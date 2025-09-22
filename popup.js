document.addEventListener('DOMContentLoaded', function() {
  const urlDisplay = document.getElementById('url-display');
  const copyBtn = document.getElementById('copy-btn');
  const status = document.getElementById('status');

  // Get the current active tab
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const currentTab = tabs[0];
    
    // Check if we're on YouTube
    if (currentTab.url.includes('youtube.com/watch')) {
      // Extract the video ID and create a clean URL
      const url = new URL(currentTab.url);
      const videoId = url.searchParams.get('v');
      
      if (videoId) {
        const cleanUrl = `https://www.youtube.com/watch?v=${videoId}`;
        urlDisplay.textContent = cleanUrl;
        copyBtn.style.display = 'inline-block';
        status.textContent = 'YouTube video detected!';
      } else {
        showError('No video ID found in URL');
      }
    } else if (currentTab.url.includes('youtube.com')) {
      showError('Please navigate to a YouTube video page');
    } else {
      showError('This extension only works on YouTube');
    }
  });

  // Copy button functionality
  copyBtn.addEventListener('click', function() {
    const urlText = urlDisplay.textContent;
    
    // Use the Clipboard API if available
    if (navigator.clipboard) {
      navigator.clipboard.writeText(urlText).then(function() {
        status.textContent = 'Link copied to clipboard!';
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Link';
        }, 2000);
      }).catch(function(err) {
        console.error('Failed to copy: ', err);
        fallbackCopy(urlText);
      });
    } else {
      fallbackCopy(urlText);
    }
  });

  // Fallback copy method for older browsers
  function fallbackCopy(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      status.textContent = 'Link copied to clipboard!';
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Link';
      }, 2000);
    } catch (err) {
      console.error('Fallback copy failed: ', err);
      status.textContent = 'Failed to copy. Please select and copy manually.';
    }
    
    document.body.removeChild(textArea);
  }

  function showError(message) {
    urlDisplay.textContent = message;
    urlDisplay.style.color = '#ff6b6b';
    status.textContent = 'Error';
    copyBtn.style.display = 'none';
  }
});
