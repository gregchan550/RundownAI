// Content script for YouTube Link Extractor & Transcript
// This script injects a side panel into YouTube pages

(function() {
  'use strict';

  let sidePanel = null;
  let isPanelVisible = false;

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

  // Function to get video title
  function getVideoTitle() {
    const titleSelectors = [
      'h1.title.style-scope.ytd-video-primary-info-renderer',
      'h1[class*="title"]',
      'h1.ytd-video-primary-info-renderer',
      '.ytd-video-primary-info-renderer h1',
      'h1[class*="video-title"]'
    ];
    
    for (const selector of titleSelectors) {
      const titleElement = document.querySelector(selector);
      if (titleElement && titleElement.textContent.trim()) {
        return titleElement.textContent.trim();
      }
    }
    
    return 'YouTube Video';
  }

  // Function to create the side panel
  function createSidePanel() {
    if (sidePanel) {
      return sidePanel;
    }

    const panel = document.createElement('div');
    panel.id = 'youtube-tools-sidepanel';
    panel.innerHTML = `
      <div class="panel-header">
        <h3>🎥 YouTube Tools</h3>
        <button id="close-panel" class="close-btn">×</button>
      </div>
      <div class="panel-content">
        <div class="video-info">
          <div class="video-title" id="panel-video-title">${getVideoTitle()}</div>
          <div class="video-url" id="panel-video-url">${getCurrentVideoUrl() || 'Not on a video page'}</div>
        </div>
        <div class="panel-actions">
          <button id="copy-url-btn" class="action-btn primary">Copy Video Link</button>
          <button id="toggle-transcript-btn" class="action-btn secondary">Toggle Transcript</button>
        </div>
        <div class="transcript-section" id="transcript-section" style="display: none;">
          <div class="transcript-controls">
            <input type="text" id="transcript-search" placeholder="Search transcript..." class="search-input">
            <button id="load-transcript-btn" class="action-btn">Load Transcript</button>
            <button id="copy-transcript-btn" class="action-btn" disabled>Copy Transcript</button>
          </div>
          <div class="transcript-content" id="transcript-content">
            <div class="transcript-placeholder">
              <p>Click "Load Transcript" to get started</p>
            </div>
          </div>
        </div>
      </div>
    `;

    // Add event listeners
    panel.querySelector('#close-panel').addEventListener('click', hideSidePanel);
    panel.querySelector('#copy-url-btn').addEventListener('click', copyVideoUrl);
    panel.querySelector('#toggle-transcript-btn').addEventListener('click', toggleTranscriptSection);
    panel.querySelector('#load-transcript-btn').addEventListener('click', loadTranscript);
    panel.querySelector('#copy-transcript-btn').addEventListener('click', copyTranscript);
    panel.querySelector('#transcript-search').addEventListener('input', filterTranscript);

    return panel;
  }

  // Function to show the side panel
  function showSidePanel() {
    if (!sidePanel) {
      sidePanel = createSidePanel();
    }

    // Find the secondary column (recommended videos area)
    const secondaryColumn = document.querySelector('#secondary');
    if (secondaryColumn) {
      // Store the original display style
      if (!secondaryColumn.dataset.originalDisplay) {
        secondaryColumn.dataset.originalDisplay = secondaryColumn.style.display || 'block';
      }
      
      // Hide the original secondary content
      secondaryColumn.style.display = 'none';
      
      // Find the main content area and insert our panel
      const mainContent = document.querySelector('#primary') || document.querySelector('#contents');
      if (mainContent) {
        // Insert the panel where the secondary column was
        mainContent.parentNode.insertBefore(sidePanel, secondaryColumn.nextSibling);
        isPanelVisible = true;
      }
    } else {
      // Fallback: try to find the main content area
      const mainContent = document.querySelector('#primary') || document.querySelector('#contents');
      if (mainContent) {
        mainContent.appendChild(sidePanel);
        isPanelVisible = true;
      }
    }
  }

  // Function to hide the side panel
  function hideSidePanel() {
    if (sidePanel && sidePanel.parentNode) {
      sidePanel.parentNode.removeChild(sidePanel);
    }
    
    // Show the original secondary column
    const secondaryColumn = document.querySelector('#secondary');
    if (secondaryColumn) {
      // Restore the original display style
      secondaryColumn.style.display = secondaryColumn.dataset.originalDisplay || 'block';
    }
    
    isPanelVisible = false;
  }

  // Function to toggle the side panel
  function toggleSidePanel() {
    if (isPanelVisible) {
      hideSidePanel();
    } else {
      showSidePanel();
    }
  }

  // Function to copy video URL
  function copyVideoUrl() {
    const url = getCurrentVideoUrl();
    if (url) {
      navigator.clipboard.writeText(url).then(() => {
        const btn = document.querySelector('#copy-url-btn');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2000);
      });
    }
  }

  // Function to toggle transcript section
  function toggleTranscriptSection() {
    const transcriptSection = document.querySelector('#transcript-section');
    const btn = document.querySelector('#toggle-transcript-btn');
    
    if (transcriptSection.style.display === 'none') {
      transcriptSection.style.display = 'block';
      btn.textContent = 'Hide Transcript';
    } else {
      transcriptSection.style.display = 'none';
      btn.textContent = 'Toggle Transcript';
    }
  }

  // Function to load transcript
  async function loadTranscript() {
    const loadBtn = document.querySelector('#load-transcript-btn');
    const content = document.querySelector('#transcript-content');
    const copyBtn = document.querySelector('#copy-transcript-btn');
    
    loadBtn.disabled = true;
    loadBtn.textContent = 'Loading...';
    
    content.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <p>Fetching transcript...</p>
      </div>
    `;

    try {
      const videoId = new URL(window.location.href).searchParams.get('v');
      if (!videoId) {
        throw new Error('Could not extract video ID');
      }

      const transcript = await fetchTranscript(videoId);
      
      if (transcript && transcript.length > 0) {
        displayTranscript(transcript);
        copyBtn.disabled = false;
      } else {
        throw new Error('No transcript available for this video');
      }
      
    } catch (error) {
      console.error('Error loading transcript:', error);
      content.innerHTML = `
        <div class="error">
          <strong>❌ ${error.message}</strong><br><br>
          <small>
            <strong>Possible reasons:</strong><br>
            • This video doesn't have captions/transcripts<br>
            • Captions are disabled by the creator<br>
            • The video is too new or too old<br>
            • Network connectivity issues<br><br>
            <strong>Try:</strong><br>
            • Check if the video has captions enabled on YouTube<br>
            • Try refreshing the page and loading again<br>
            • Try a different video with captions
          </small>
        </div>
      `;
    } finally {
      loadBtn.disabled = false;
      loadBtn.textContent = 'Load Transcript';
    }
  }

  // Function to fetch transcript
  async function fetchTranscript(videoId) {
    try {
      // Try multiple methods to get transcript
      const methods = [
        // Method 1: Direct YouTube API with CORS proxy
        async () => {
          const proxyUrl = 'https://api.allorigins.win/raw?url=';
          const transcriptUrl = `https://www.youtube.com/api/timedtext?lang=en&v=${videoId}`;
          const response = await fetch(proxyUrl + encodeURIComponent(transcriptUrl));
          if (!response.ok) throw new Error('Method 1 failed');
          return await response.text();
        },
        
        // Method 2: Try without language parameter
        async () => {
          const proxyUrl = 'https://api.allorigins.win/raw?url=';
          const transcriptUrl = `https://www.youtube.com/api/timedtext?v=${videoId}`;
          const response = await fetch(proxyUrl + encodeURIComponent(transcriptUrl));
          if (!response.ok) throw new Error('Method 2 failed');
          return await response.text();
        },
        
        // Method 3: Try different CORS proxy
        async () => {
          const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
          const transcriptUrl = `https://www.youtube.com/api/timedtext?lang=en&v=${videoId}`;
          const response = await fetch(proxyUrl + transcriptUrl);
          if (!response.ok) throw new Error('Method 3 failed');
          return await response.text();
        },
        
        // Method 4: Try alternative transcript API
        async () => {
          const response = await fetch(`https://youtubetranscript.com/?server_vid2=${videoId}`);
          if (!response.ok) throw new Error('Method 4 failed');
          const data = await response.json();
          if (data && data.transcript) {
            return JSON.stringify(data.transcript.map(item => ({
              start: item.start,
              text: item.text
            })));
          }
          throw new Error('No transcript in response');
        }
      ];

      for (let i = 0; i < methods.length; i++) {
        try {
          console.log(`Trying transcript method ${i + 1}...`);
          const result = await methods[i]();
          
          if (typeof result === 'string' && result.includes('<transcript>')) {
            // XML format
            const transcript = parseTranscriptXML(result);
            if (transcript && transcript.length > 0) {
              console.log(`Transcript loaded successfully with method ${i + 1}`);
              return transcript;
            }
          } else if (typeof result === 'string') {
            // JSON format
            const transcript = JSON.parse(result);
            if (transcript && transcript.length > 0) {
              console.log(`Transcript loaded successfully with method ${i + 1}`);
              return transcript;
            }
          }
        } catch (error) {
          console.log(`Method ${i + 1} failed:`, error.message);
          if (i === methods.length - 1) throw error;
        }
      }
      
      throw new Error('All methods failed');
      
    } catch (error) {
      console.error('All transcript fetch methods failed:', error);
      throw new Error('No transcript available for this video. The video may not have captions enabled.');
    }
  }

  // Function to parse transcript XML
  function parseTranscriptXML(xmlText) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    const textElements = xmlDoc.getElementsByTagName('text');
    
    const transcript = [];
    
    for (let i = 0; i < textElements.length; i++) {
      const element = textElements[i];
      const start = parseFloat(element.getAttribute('start'));
      const text = element.textContent || element.innerText;
      
      if (text && text.trim()) {
        transcript.push({
          start: start,
          text: text.trim()
        });
      }
    }
    
    return transcript;
  }

  // Function to display transcript
  function displayTranscript(transcript) {
    const content = document.querySelector('#transcript-content');
    
    if (!transcript || transcript.length === 0) {
      content.innerHTML = '<div class="no-transcript">No transcript available for this video</div>';
      return;
    }

    const transcriptHTML = transcript.map(item => {
      const timeFormatted = formatTime(item.start);
      return `
        <div class="transcript-item">
          <div class="transcript-time">${timeFormatted}</div>
          <div class="transcript-text">${item.text}</div>
        </div>
      `;
    }).join('');

    content.innerHTML = transcriptHTML;
  }

  // Function to format time
  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  // Function to filter transcript
  function filterTranscript() {
    const searchTerm = document.querySelector('#transcript-search').value.toLowerCase();
    const items = document.querySelectorAll('.transcript-item');
    
    items.forEach(item => {
      const text = item.querySelector('.transcript-text').textContent.toLowerCase();
      if (text.includes(searchTerm)) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    });
  }

  // Function to copy transcript
  function copyTranscript() {
    const items = document.querySelectorAll('.transcript-item');
    const fullText = Array.from(items).map(item => {
      const time = item.querySelector('.transcript-time').textContent;
      const text = item.querySelector('.transcript-text').textContent;
      return `[${time}] ${text}`;
    }).join('\n');

    navigator.clipboard.writeText(fullText).then(() => {
      const copyBtn = document.querySelector('#copy-transcript-btn');
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Transcript';
      }, 2000);
    });
  }

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggleSidePanel') {
      toggleSidePanel();
      sendResponse({ success: true });
    }
  });

  // Listen for URL changes to update panel content
  let lastUrl = location.href;
  new MutationObserver(() => {
    const currentUrl = location.href;
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl;
      
      // Update panel content if it's visible
      if (isPanelVisible && sidePanel) {
        const titleElement = sidePanel.querySelector('#panel-video-title');
        const urlElement = sidePanel.querySelector('#panel-video-url');
        
        if (titleElement) titleElement.textContent = getVideoTitle();
        if (urlElement) urlElement.textContent = getCurrentVideoUrl() || 'Not on a video page';
      }
    }
  }).observe(document, { subtree: true, childList: true });

  // Store the current video URL in a global variable for easy access
  window.currentYouTubeVideoUrl = getCurrentVideoUrl();
})();
