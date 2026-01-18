// PolicyLens - Sidebar Script

// State management
let currentAnalysis = null;

// Cached DOM elements
const DOM = {
  urlDisplay: null,
  urlText: null,
  initialState: null,
  loadingState: null,
  errorState: null,
  resultsState: null,
  errorMessage: null,
  scoreValue: null,
  scoreCircle: null,
  scoreSubtitle: null,
  quickSummary: null,
  sections: {}
};

// Risk categorization keywords (pre-lowercased for performance)
const RISK_KEYWORDS = {
  high: ['sell', 'third party', 'third-party', 'share with partners', 'marketing purposes', 'advertising', 'behavioral tracking', 'indefinitely', 'no control', 'cannot opt out'],
  medium: ['may share', 'analytics', 'cookies', 'tracking', 'retain', 'affiliates', 'service providers'],
  low: ['encrypted', 'secure', 'opt out', 'delete', 'control', 'consent', 'transparent']
};

// Initialize DOM cache
function cacheDOMElements() {
  DOM.urlDisplay = document.getElementById('url-display');
  DOM.urlText = document.getElementById('url-text');
  DOM.initialState = document.getElementById('initial-state');
  DOM.loadingState = document.getElementById('loading-state');
  DOM.errorState = document.getElementById('error-state');
  DOM.resultsState = document.getElementById('results-state');
  DOM.errorMessage = document.getElementById('error-message');
  DOM.scoreValue = document.getElementById('score-value');
  DOM.scoreCircle = document.getElementById('score-circle');
  DOM.scoreSubtitle = document.getElementById('score-subtitle');
  DOM.quickSummary = document.getElementById('quick-summary');
  
  // Cache section elements
  ['data-collection', 'collection-methods', 'user-control', 
   'suspicious-items', 'user-awareness', 'legal-bindings'].forEach(id => {
    DOM.sections[id] = document.getElementById(id);
  });
}

// Listen for messages from content script
window.addEventListener('message', (event) => {
  const { action, data, error, url } = event.data;
  
  switch (action) {
    case 'showLoading':
      showLoading(url);
      break;
    case 'displayAnalysis':
      displayAnalysis(data, url);
      break;
    case 'showError':
      showError(error);
      break;
    case 'showNoApiKey':
      showNoApiKey();
      break;
  }
});

// Show URL helper
function showUrl(url) {
  if (url && DOM.urlDisplay && DOM.urlText) {
    DOM.urlText.textContent = url;
    DOM.urlDisplay.style.display = 'flex';
  }
}

// Hide all states
function hideAllStates() {
  const states = [DOM.initialState, DOM.loadingState, DOM.errorState, DOM.resultsState, DOM.urlDisplay];
  states.forEach(el => { if (el) el.style.display = 'none'; });
}

// Show loading state
function showLoading(url) {
  hideAllStates();
  if (DOM.loadingState) DOM.loadingState.style.display = 'flex';
  showUrl(url);
}

// Show error state
function showError(errorMessage) {
  hideAllStates();
  if (DOM.errorState && DOM.errorMessage) {
    DOM.errorMessage.textContent = errorMessage || 'Failed to analyze privacy policy. Please try again.';
    DOM.errorState.style.display = 'flex';
  }
}

// Show no API key state
function showNoApiKey() {
  hideAllStates();
  if (DOM.errorState && DOM.errorMessage) {
    DOM.errorMessage.innerHTML = `<strong>API Key Required</strong><br><br>Please configure your OpenRouter API key before analyzing privacy policies.<br><br>1. Click the extension icon in the toolbar<br>2. Enter your OpenRouter API key<br>3. Get a free key at <a href="https://openrouter.ai/keys" target="_blank" style="color: #f97316; text-decoration: underline;">openrouter.ai/keys</a>`;
    DOM.errorState.style.display = 'flex';
  }
}

// Display analysis results
function displayAnalysis(data, url) {
  currentAnalysis = data;
  hideAllStates();
  showUrl(url);
  
  updateScore(data.privacyScore || 0);
  updateQuickSummary(data);
  
  // Update all sections efficiently
  Object.keys(DOM.sections).forEach(key => {
    const dataKey = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    updateSection(key, data[dataKey]);
  });
  
  if (DOM.resultsState) DOM.resultsState.style.display = 'block';
}

// Score descriptions lookup
const SCORE_DESCRIPTIONS = [
  { threshold: 80, title: 'Excellent privacy protection', detail: 'This policy demonstrates strong commitment to user privacy with transparent practices and robust controls.' },
  { threshold: 60, title: 'Good privacy practices', detail: 'This policy shows reasonable privacy practices, but may have some areas that need attention.' },
  { threshold: 40, title: 'Fair privacy concerns', detail: 'This policy has notable privacy concerns. Review carefully before accepting.' },
  { threshold: 0, title: 'Poor privacy protection', detail: 'This policy has significant privacy issues. Consider alternatives if possible.' }
];

// Update privacy score
function updateScore(score) {
  if (!DOM.scoreValue || !DOM.scoreCircle || !DOM.scoreSubtitle) return;
  
  DOM.scoreValue.textContent = score;
  DOM.scoreCircle.style.setProperty('--score-percent', `${score}%`);
  
  const desc = SCORE_DESCRIPTIONS.find(d => score >= d.threshold);
  if (desc) {
    DOM.scoreSubtitle.innerHTML = `${desc.title}<br><span style="font-size:0.85em;opacity:0.9;margin-top:4px;display:block">${desc.detail}</span>`;
  }
}

// Update quick summary section
function updateQuickSummary(data) {
  if (!DOM.quickSummary) return;
  
  const summary = [];
  const score = data.privacyScore || 0;
  
  // Add score-based summary
  if (score >= 70) {
    summary.push({ icon: 'fa-check-circle', color: '#28a745', text: 'Generally respects user privacy' });
  } else if (score >= 40) {
    summary.push({ icon: 'fa-exclamation-triangle', color: '#ffc107', text: 'Some privacy concerns detected' });
  } else {
    summary.push({ icon: 'fa-times-circle', color: '#dc3545', text: 'Significant privacy risks identified' });
  }
  
  // Add key highlights
  if (data.suspiciousItems && data.suspiciousItems.length > 0) {
    summary.push({ icon: 'fa-exclamation-triangle', color: '#dc3545', text: `${data.suspiciousItems.length} suspicious item${data.suspiciousItems.length > 1 ? 's' : ''} found` });
  }
  
  if (data.dataCollection && data.dataCollection.length > 0) {
    summary.push({ icon: 'fa-chart-bar', color: '#17a2b8', text: `Collects ${data.dataCollection.length} type${data.dataCollection.length > 1 ? 's' : ''} of data` });
  }
  
  if (data.userControl) {
    const controlCount = Array.isArray(data.userControl) ? data.userControl.length : 0;
    if (controlCount > 3) {
      summary.push({ icon: 'fa-check-circle', color: '#28a745', text: `Provides ${controlCount} user control options` });
    } else if (controlCount > 0) {
      summary.push({ icon: 'fa-exclamation-triangle', color: '#ffc107', text: 'Limited user control options' });
    }
  }
  
  if (summary.length === 0) {
    DOM.quickSummary.innerHTML = '<p>Analysis complete. Review details below.</p>';
  } else {
    const ul = document.createElement('ul');
    summary.forEach(item => {
      const li = document.createElement('li');
      const icon = document.createElement('i');
      icon.className = `fas ${item.icon}`;
      icon.style.color = item.color;
      icon.style.marginRight = '8px';
      li.appendChild(icon);
      li.appendChild(document.createTextNode(item.text));
      ul.appendChild(li);
    });
    DOM.quickSummary.textContent = '';
    DOM.quickSummary.appendChild(ul);
  }
}

// Determine risk level based on content (optimized with memoization)
const riskLevelCache = new Map();

function getRiskLevel(text) {
  if (!text) return 'info';
  
  // Check cache first
  if (riskLevelCache.has(text)) {
    return riskLevelCache.get(text);
  }
  
  const lowerText = text.toLowerCase();
  let result = 'info';
  
  // Check high risk first (most critical)
  if (RISK_KEYWORDS.high.some(keyword => lowerText.includes(keyword))) {
    result = 'high';
  } else if (RISK_KEYWORDS.medium.some(keyword => lowerText.includes(keyword))) {
    result = 'medium';
  } else if (RISK_KEYWORDS.low.some(keyword => lowerText.includes(keyword))) {
    result = 'low';
  }
  
  // Cache result (limit cache size)
  if (riskLevelCache.size > 100) {
    const firstKey = riskLevelCache.keys().next().value;
    riskLevelCache.delete(firstKey);
  }
  riskLevelCache.set(text, result);
  
  return result;
}

// Update individual section (optimized)
function updateSection(sectionId, content) {
  const section = DOM.sections[sectionId];
  if (!section) return;
  
  // Update count badge
  const countEl = document.getElementById(`count-${sectionId}`);
  const count = Array.isArray(content) ? content.length : (content ? 1 : 0);
  if (countEl) {
    countEl.textContent = count;
    countEl.style.background = count > 0 ? '#f97316' : '#ccc';
  }
  
  if (!content || (Array.isArray(content) && content.length === 0)) {
    section.innerHTML = '<p class="placeholder">No information available</p>';
    return;
  }
  
  if (typeof content === 'string') {
    section.innerHTML = `<p>${formatText(content)}</p>`;
    return;
  }
  
  if (Array.isArray(content)) {
    const ul = document.createElement('ul');
    const fragment = document.createDocumentFragment();
    
    // Sort items by risk level inline (no array copy)
    const riskOrder = { high: 0, medium: 1, low: 2, info: 3 };
    const indexed = content.map((item, i) => ({ item, risk: getRiskLevel(item), i }));
    indexed.sort((a, b) => riskOrder[a.risk] - riskOrder[b.risk]);
    
    indexed.forEach(({ item, risk }) => {
      const li = document.createElement('li');
      
      // Create risk badge as circle icon
      const badge = document.createElement('i');
      badge.className = `fas fa-circle risk-badge risk-${risk}`;
      badge.title = `${risk.charAt(0).toUpperCase()}${risk.slice(1)} Risk`;
      
      // Create item content
      const contentDiv = document.createElement('div');
      contentDiv.className = 'item-content';
      contentDiv.innerHTML = formatText(item);
      
      li.appendChild(badge);
      li.appendChild(contentDiv);
      fragment.appendChild(li);
    });
    
    ul.appendChild(fragment);
    section.textContent = '';
    section.appendChild(ul);
  }
}

// Format text (preserve line breaks, markdown) with sanitization
function formatText(text) {
  if (!text) return '';
  
  // Basic XSS prevention: escape HTML entities
  const escapeHtml = (str) => str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
  
  // Escape HTML first, then apply markdown formatting
  return escapeHtml(text)
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

// Toggle card collapse/expand
function toggleCard(headerElement) {
  const card = headerElement.closest('.category-card');
  const content = card.querySelector('.card-content');
  const isExpanded = content.classList.contains('expanded');
  
  if (isExpanded) {
    content.classList.remove('expanded');
    headerElement.classList.add('collapsed');
  } else {
    content.classList.add('expanded');
    headerElement.classList.remove('collapsed');
  }
}

// Make toggleCard available globally
window.toggleCard = toggleCard;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  cacheDOMElements();
  if (DOM.initialState) DOM.initialState.style.display = 'flex';
  
  // Retry button handler
  const retryBtn = document.getElementById('retry-button');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      window.parent.postMessage({ action: 'retryAnalysis' }, '*');
    });
  }
  
  // Add click handlers to all card headers
  const cardHeaders = document.querySelectorAll('.card-header');
  cardHeaders.forEach(header => {
    header.addEventListener('click', function() {
      toggleCard(this);
    });
  });
});
