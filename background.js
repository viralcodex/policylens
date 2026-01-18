// PolicyLens - Background Service Worker

importScripts('ai-analyzer.js');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[Background] Message:', message.action, 'from tab:', sender.tab?.id);
  
  if (message.action === 'analyzePolicy') {
    console.log('[Background] Content length:', message.content?.length, 'chars');
    analyzePrivacyPolicy(message.content, message.url, sender.tab.id);
  } else if (message.action === 'openAndAnalyze') {
    openAndAnalyzePolicy(message.url);
  }
});

async function analyzePrivacyPolicy(content, url, tabId) {
  try {
    const { apiKey } = await chrome.storage.local.get('apiKey');
    
    if (!apiKey) {
      console.warn('[Background] No API key');
      sendAnalysisError(tabId, 'Please configure your OpenRouter API key in the extension popup.');
      return;
    }
    
    console.log('[Background] Analyzing...');
    const analysis = await analyzeWithAI(content, url, apiKey);
    console.log('[Background] Score:', analysis.privacyScore);
    
    chrome.tabs.sendMessage(tabId, {
      action: 'analysisComplete',
      data: analysis
    });
    
  } catch (error) {
    console.error('[Background] Error:', error.message);
    sendAnalysisError(tabId, error.message || 'Failed to analyze privacy policy');
  }
}

async function openAndAnalyzePolicy(url) {
  try {
    const tab = await chrome.tabs.create({ url });
    console.log('[Background] Tab created:', tab.id);
    
    chrome.tabs.onUpdated.addListener(function listener(tabId, info) {
      if (tabId === tab.id && info.status === 'complete') {
        chrome.tabs.onUpdated.removeListener(listener);
        
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            setTimeout(() => {
              document.getElementById('privacy-reader-analyze-btn')?.click();
            }, 500);
          }
        });
      }
    });
  } catch (error) {
    console.error('[Background] Error:', error.message);
  }
}

function sendAnalysisError(tabId, errorMessage) {
  console.log('[Background] Error to tab', tabId, ':', errorMessage);
  chrome.tabs.sendMessage(tabId, {
    action: 'analysisError',
    error: errorMessage
  });
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Background] Extension installed');
  chrome.storage.local.set({ apiKey: '', autoDetect: true });
});

console.log('[Background] Service worker ready');
