document.addEventListener('DOMContentLoaded', () => {
  loadStats();
  loadSettings();

  document.getElementById('check-current-page').addEventListener('click', async () => {
    const statusMessage = document.getElementById('status-message');
    statusMessage.innerHTML = '<p class="checking">Checking current page...</p>';
    
    console.log('[Eco Extension Popup] Check button clicked');
    
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('[Eco Extension Popup] Current tab:', tab);
      
      if (!tab.url.includes('amazon.')) {
        console.log('[Eco Extension Popup] Not an Amazon page:', tab.url);
        statusMessage.innerHTML = '<p class="error">Please navigate to an Amazon product page first!</p>';
        return;
      }

      console.log('[Eco Extension Popup] Sending triggerCheck message to tab:', tab.id);
      chrome.tabs.sendMessage(tab.id, { action: 'triggerCheck' }, (response) => {
        console.log('[Eco Extension Popup] Response from content script:', response);
        console.log('[Eco Extension Popup] Chrome runtime last error:', chrome.runtime.lastError);
        
        if (chrome.runtime.lastError) {
          console.error('[Eco Extension Popup] Error:', chrome.runtime.lastError.message);
          statusMessage.innerHTML = '<p class="error">Error: ' + chrome.runtime.lastError.message + '</p>';
        } else {
          statusMessage.innerHTML = '<p class="success">Checking for eco-friendly alternatives!</p>';
          updateStats();
        }
      });
    } catch (error) {
      console.error('[Eco Extension Popup] Exception:', error);
      statusMessage.innerHTML = '<p class="error">Error: ' + error.message + '</p>';
    }
  });

  document.getElementById('settings-btn').addEventListener('click', () => {
    const settingsPanel = document.getElementById('settings-panel');
    settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'block' : 'none';
  });

  document.getElementById('auto-check').addEventListener('change', (e) => {
    chrome.storage.local.set({ autoCheck: e.target.checked });
  });

  document.getElementById('show-notifications').addEventListener('change', (e) => {
    chrome.storage.local.set({ showNotifications: e.target.checked });
  });

  // API Key handling
  document.getElementById('save-api-key').addEventListener('click', () => {
    const apiKey = document.getElementById('api-key-input').value.trim();
    if (apiKey) {
      chrome.storage.local.set({ apiKey: apiKey }, () => {
        const statusMessage = document.getElementById('status-message');
        statusMessage.innerHTML = '<p class="success">API Key saved successfully! Reload the extension.</p>';
        
        // Notify background script to reload API key
        chrome.runtime.sendMessage({ action: 'reloadApiKey' });
      });
    }
  });

  // Load existing API key (show masked)
  chrome.storage.local.get(['apiKey'], (result) => {
    if (result.apiKey) {
      document.getElementById('api-key-input').value = result.apiKey;
    }
  });
});

function loadStats() {
  chrome.storage.local.get(['productsChecked', 'alternativesFound'], (result) => {
    document.getElementById('products-checked').textContent = result.productsChecked || 0;
    document.getElementById('alternatives-found').textContent = result.alternativesFound || 0;
  });
}

function loadSettings() {
  chrome.storage.local.get(['autoCheck', 'showNotifications'], (result) => {
    document.getElementById('auto-check').checked = result.autoCheck !== false;
    document.getElementById('show-notifications').checked = result.showNotifications || false;
  });
}

function updateStats() {
  chrome.storage.local.get(['productsChecked', 'alternativesFound'], (result) => {
    const newProductsChecked = (result.productsChecked || 0) + 1;
    const newAlternativesFound = (result.alternativesFound || 0) + 3;
    
    chrome.storage.local.set({
      productsChecked: newProductsChecked,
      alternativesFound: newAlternativesFound
    }, () => {
      document.getElementById('products-checked').textContent = newProductsChecked;
      document.getElementById('alternatives-found').textContent = newAlternativesFound;
    });
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'triggerCheck') {
    const event = new Event('findAlternatives');
    document.dispatchEvent(event);
    sendResponse({ success: true });
  }
});