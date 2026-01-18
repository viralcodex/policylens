// Privacy Policy Reader - Popup Script

// Constants
const API_KEY_PATTERN = /^sk-(or-)?[\w-]+$/;
const STATUS_DISPLAY_TIME = 3000;

// Load saved settings
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const { apiKey, autoDetect, analysesCount } = await chrome.storage.local.get([
      'apiKey',
      'autoDetect',
      'analysesCount'
    ]);
    
    // Load API key
    if (apiKey) {
      document.getElementById('api-key').value = apiKey;
    }
    
    // Load auto-detect setting
    document.getElementById('auto-detect').checked = autoDetect !== false;
    
    // Load analyses count
    document.getElementById('analyses-count').textContent = analysesCount || 0;
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
});

// Save settings
document.getElementById('save-settings').addEventListener('click', async () => {
  const apiKey = document.getElementById('api-key').value.trim();
  const autoDetect = document.getElementById('auto-detect').checked;
  
  if (!apiKey) {
    showStatus('Please enter an API key', 'error');
    return;
  }
  
  // Validate API key format
  if (!API_KEY_PATTERN.test(apiKey)) {
    showStatus('Invalid API key format. Should start with sk- or sk-or-', 'error');
    return;
  }
  
  try {
    // Save to storage
    await chrome.storage.local.set({ apiKey, autoDetect });
    showStatus('Settings saved successfully!', 'success');
  } catch (error) {
    console.error('Save error:', error);
    showStatus('Failed to save settings', 'error');
  }
});

// Toggle API key visibility
document.getElementById('toggle-key').addEventListener('click', () => {
  const input = document.getElementById('api-key');
  const icon = document.getElementById('eye-icon');
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fas fa-eye';
  } else {
    input.type = 'password';
    icon.className = 'fas fa-eye-slash';
  }
});

// Analyze current page
document.getElementById('analyze-current').addEventListener('click', async () => {
  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      showStatus('No active tab found', 'error');
      return;
    }
    
    // Check if API key is configured
    const { apiKey } = await chrome.storage.local.get('apiKey');
    if (!apiKey) {
      showStatus('Please configure your API key first', 'error');
      return;
    }
    
    // Send message to content script to trigger analysis
    chrome.tabs.sendMessage(tab.id, { action: 'triggerAnalysis' });
    
    // Increment analyses count
    const { analysesCount = 0 } = await chrome.storage.local.get('analysesCount');
    await chrome.storage.local.set({ analysesCount: analysesCount + 1 });
    document.getElementById('analyses-count').textContent = analysesCount + 1;
    
    // Close popup
    window.close();
    
  } catch (error) {
    console.error('Analysis error:', error);
    showStatus('Failed to analyze page', 'error');
  }
});

// Auto-detect checkbox handler
document.getElementById('auto-detect').addEventListener('change', async (e) => {
  try {
    await chrome.storage.local.set({ autoDetect: e.target.checked });
  } catch (error) {
    console.error('Failed to save auto-detect setting:', error);
  }
});

// Show status message (optimized with constant)
function showStatus(message, type) {
  const statusEl = document.getElementById('save-status');
  statusEl.textContent = message;
  statusEl.className = `status-message status-${type}`;
  statusEl.style.display = 'block';
  
  setTimeout(() => {
    statusEl.style.display = 'none';
  }, STATUS_DISPLAY_TIME);
}
