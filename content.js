// PolicyLens - Content Script
// Detects privacy policy pages and injects UI elements

// Privacy policy URL patterns
const PRIVACY_PATTERNS = [
  /privacy[-_]?policy/i,
  /privacy[-_]?notice/i,
  /privacy[-_]?statement/i,
  /terms[-_]?of[-_]?service/i,
  /terms[-_]?and[-_]?conditions/i,
  /legal\/privacy/i,
  /\/privacy\/?$/i,
  /\/privacy\//i,
  /\/legal\//i,
  /\/terms\/?$/i
];

let sidebarInjected = false;
let topButtonInjected = false;

// Debounce helper
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

function isPrivacyPolicyPage() {
  const url = window.location.href;
  return PRIVACY_PATTERNS.some(pattern => pattern.test(url));
}

// Constants for position calculation
const POSITION_CONFIG = {
  rightMargin: 100,
  topMargin: 100,
  maxAllowedTop: 300,
  defaultTop: 20,
  buttonOffset: 20
};

function calculateDynamicTopPosition() {
  let maxBottom = POSITION_CONFIG.defaultTop;
  const viewportWidth = window.innerWidth;
  
  // Query only fixed/absolute/sticky elements
  const elements = document.querySelectorAll('header, nav, [style*="position"]');
  
  for (const el of elements) {
    if (el.id === 'privacy-reader-top-button') continue;
    
    const style = window.getComputedStyle(el);
    if (!['fixed', 'absolute', 'sticky'].includes(style.position)) continue;
    
    const rect = el.getBoundingClientRect();
    
    // Skip invisible or out-of-area elements
    if (rect.width === 0 || rect.height === 0 || 
        rect.right <= viewportWidth - POSITION_CONFIG.rightMargin ||
        rect.top < 0 || rect.top >= POSITION_CONFIG.topMargin) continue;
    
    const elementBottom = rect.bottom + 10;
    if (elementBottom < POSITION_CONFIG.maxAllowedTop) {
      maxBottom = Math.max(maxBottom, elementBottom);
    }
  }
  
  return Math.min(maxBottom, POSITION_CONFIG.maxAllowedTop);
}

// Cached DOM elements
let cachedContainer = null;
let cachedAnalyzeBtn = null;
let eventListeners = [];

// Cleanup function to prevent memory leaks
function cleanup() {
  eventListeners.forEach(({ element, event, handler, options }) => {
    element.removeEventListener(event, handler, options);
  });
  eventListeners = [];
}

function addTrackedEventListener(element, event, handler, options) {
  element.addEventListener(event, handler, options);
  eventListeners.push({ element, event, handler, options });
}

function injectTopButton() {
  if (topButtonInjected) return;
  
  const container = document.createElement('div');
  container.id = 'privacy-reader-top-button';
  container.innerHTML = `
    <button id="privacy-reader-analyze-btn" class="privacy-reader-expanded">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <span>Analyze Privacy Policy</span>
    </button>
  `;
  
  document.body.appendChild(container);
  topButtonInjected = true;
  
  // Cache elements
  cachedContainer = container;
  cachedAnalyzeBtn = container.querySelector('#privacy-reader-analyze-btn');
  
  // Set initial position with both top and left (not relying on CSS right)
  const initialTop = calculateDynamicTopPosition();
  const initialLeft = window.innerWidth - container.offsetWidth - POSITION_CONFIG.buttonOffset;
  container.style.cssText = `top:${initialTop}px;left:${initialLeft}px;right:auto`;
  
  // Debounced position update
  let isManuallyPositioned = false;
  const updatePosition = debounce(() => {
    if (isManuallyPositioned) return;
    const newTop = calculateDynamicTopPosition();
    const newLeft = window.innerWidth - container.offsetWidth - POSITION_CONFIG.buttonOffset;
    container.style.cssText = `top:${newTop}px;left:${newLeft}px;right:auto`;
  }, 150);
  
  addTrackedEventListener(window, 'resize', updatePosition, { passive: true });
  addTrackedEventListener(window, 'scroll', updatePosition, { passive: true });
  
  // Recheck after delay for lazy-loaded elements
  setTimeout(updatePosition, 1000);
  
  // Drag state
  let isDragging = false;
  let hasMoved = false;
  let startX, startY, offsetX, offsetY;
  
  const startDrag = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    
    e.preventDefault();
    isDragging = true;
    hasMoved = false;
    
    const clientX = e.clientX || e.touches[0].clientX;
    const clientY = e.clientY || e.touches[0].clientY;
    const rect = container.getBoundingClientRect();
    
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;
    startX = clientX;
    startY = clientY;
    
    container.style.transition = 'none';
    cachedAnalyzeBtn.style.cursor = 'grabbing';
  };
  
  const moveDrag = (e) => {
    if (!isDragging) return;
    
    const clientX = e.clientX || e.touches[0].clientX;
    const clientY = e.clientY || e.touches[0].clientY;
    
    if (!hasMoved) {
      const dx = Math.abs(clientX - startX);
      const dy = Math.abs(clientY - startY);
      if (dx > 5 || dy > 5) {
        hasMoved = true;
        isManuallyPositioned = true;
        cachedAnalyzeBtn.classList.add('dragging');
      } else {
        return;
      }
    }
    
    e.preventDefault();
    
    const newX = Math.max(0, Math.min(clientX - offsetX, window.innerWidth - container.offsetWidth));
    const newY = Math.max(0, Math.min(clientY - offsetY, window.innerHeight - container.offsetHeight));
    
    container.style.left = `${newX}px`;
    container.style.top = `${newY}px`;
  };
  
  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    container.style.transition = '';
    cachedAnalyzeBtn.style.cursor = '';
    setTimeout(() => {
      cachedAnalyzeBtn.classList.remove('dragging');
      hasMoved = false;
    }, 50);
  };
  
  // Event handlers
  cachedAnalyzeBtn.addEventListener('click', () => {
    if (!hasMoved) analyzePrivacyPolicy();
  });
  
  cachedAnalyzeBtn.addEventListener('mousedown', startDrag);
  cachedAnalyzeBtn.addEventListener('touchstart', startDrag, { passive: false });
  
  addTrackedEventListener(document, 'mousemove', moveDrag, { passive: false });
  addTrackedEventListener(document, 'mouseup', endDrag, {});
  addTrackedEventListener(document, 'touchmove', moveDrag, { passive: false });
  addTrackedEventListener(document, 'touchend', endDrag, {});
}

function injectSidebar() {
  if (sidebarInjected) return;
  
  const sidebar = document.createElement('div');
  sidebar.id = 'privacy-reader-sidebar';
  sidebar.className = 'privacy-reader-sidebar-hidden';
  sidebar.innerHTML = `
    <div class="privacy-reader-sidebar-header">
      <h2>Privacy Policy Analysis</h2>
      <div class="privacy-reader-header-actions">
        <button id="privacy-reader-download-report" aria-label="Download Report" title="Download PDF Report">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
          </svg>
        </button>
        <button id="privacy-reader-close-sidebar" aria-label="Close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
    </div>
    <iframe id="privacy-reader-sidebar-iframe" src="${chrome.runtime.getURL('sidebar.html')}"></iframe>
  `;
  
  document.body.appendChild(sidebar);
  sidebarInjected = true;
  
  document.getElementById('privacy-reader-close-sidebar').addEventListener('click', closeSidebar);
  document.getElementById('privacy-reader-download-report').addEventListener('click', () => {
    sendToIframe('downloadReport');
  });
}

function closeSidebar() {
  const sidebar = document.getElementById('privacy-reader-sidebar');
  sidebar?.classList.replace('privacy-reader-sidebar-visible', 'privacy-reader-sidebar-hidden');
  document.body.style.marginRight = '0';
}

function toggleSidebar(show) {
  const sidebar = document.getElementById('privacy-reader-sidebar');
  if (show) {
    sidebar?.classList.replace('privacy-reader-sidebar-hidden', 'privacy-reader-sidebar-visible');
    document.body.style.marginRight = '400px';
  } else {
    sidebar?.classList.replace('privacy-reader-sidebar-visible', 'privacy-reader-sidebar-hidden');
    document.body.style.marginRight = '0';
  }
}

function sendToIframe(action, data = {}) {
  const iframe = document.getElementById('privacy-reader-sidebar-iframe');
  if (iframe?.contentWindow) {
    setTimeout(() => iframe.contentWindow.postMessage({ action, ...data }, '*'), 100);
  }
}

async function analyzePrivacyPolicy() {
  if (!sidebarInjected) injectSidebar();
  
  toggleSidebar(true);
  
  const { apiKey } = await chrome.storage.local.get('apiKey');
  
  if (!apiKey) {
    sendToIframe('showNoApiKey');
    return;
  }
  
  const content = document.body.innerText;
  const url = window.location.href;
  
  chrome.runtime.sendMessage({ action: 'analyzePolicy', content, url });
  sendToIframe('showLoading', { url });
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'analysisComplete') {
    sendToIframe('displayAnalysis', { data: message.data, url: window.location.href });
  } else if (message.action === 'analysisError') {
    sendToIframe('showError', { error: message.error });
  } else if (message.action === 'triggerAnalysis') {
    analyzePrivacyPolicy();
  }
});

window.addEventListener('message', (event) => {
  if (event.data?.action === 'retryAnalysis') {
    analyzePrivacyPolicy();
  }
});

function init() {
  if (isPrivacyPolicyPage()) {
    injectTopButton();
    return;
  }
  
  // Observe URL changes (for SPAs)
  const observer = new MutationObserver(debounce(() => {
    if (isPrivacyPolicyPage() && !topButtonInjected) {
      injectTopButton();
      observer.disconnect();
    }
  }, 300));
  
  observer.observe(document.body, {
    childList: true,
    subtree: false
  });
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
