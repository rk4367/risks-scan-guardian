const getConfig = () => {
  if (window.RISKSCAN_CONFIG) {
    return window.RISKSCAN_CONFIG;
  }
  
    return {
      SUPABASE_URL: 'https://gxxgibwobdmlylnhxhpd.supabase.co',
      SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY_HERE',
      APP_URL: 'http://localhost:8080'
    };
};

const config = getConfig();
const API_URL = `${config.SUPABASE_URL}/functions/v1/scan-website`;
const APP_URL = config.APP_URL;

function validateConfig() {
  if (!config.SUPABASE_URL || config.SUPABASE_URL.includes('xxxxx')) {
    return { 
      valid: false, 
      error: 'Supabase URL not configured.\n\n📝 Quick Fix:\n1. Open extension/config.js\n2. Copy VITE_SUPABASE_URL from your .env file\n3. Paste it as SUPABASE_URL\n\nOr run: npm run setup:extension\n\nSee extension/README.md for details.' 
    };
  }
  if (!config.SUPABASE_ANON_KEY || config.SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY_HERE') {
    return { 
      valid: false, 
      error: 'Supabase Anon Key not configured.\n\n📝 Quick Fix:\n1. Open extension/config.js\n2. Copy VITE_SUPABASE_PUBLISHABLE_KEY from your .env file\n3. Paste it as SUPABASE_ANON_KEY\n\nOr run: npm run setup:extension\n\nSee extension/README.md for details.' 
    };
  }
  return { valid: true };
}

let elements = {};

function initializeElements() {
  elements = {
    currentUrl: document.getElementById('currentUrl'),
    idleState: document.getElementById('idleState'),
    scanningState: document.getElementById('scanningState'),
    resultsState: document.getElementById('resultsState'),
    errorState: document.getElementById('errorState'),
    scanBtn: document.getElementById('scanBtn'),
    rescanBtn: document.getElementById('rescanBtn'),
    retryBtn: document.getElementById('retryBtn'),
    viewFullBtn: document.getElementById('viewFullBtn'),
    scanStage: document.getElementById('scanStage'),
    progressFill: document.getElementById('progressFill'),
    fraudAlert: document.getElementById('fraudAlert'),
    scamType: document.getElementById('scamType'),
    scoreProgress: document.getElementById('scoreProgress'),
    scoreNumber: document.getElementById('scoreNumber'),
    statusBadge: document.getElementById('statusBadge'),
    statCritical: document.getElementById('statCritical'),
    statWarnings: document.getElementById('statWarnings'),
    statPassed: document.getElementById('statPassed'),
    indicators: document.getElementById('indicators'),
    fraudIndicators: document.getElementById('fraudIndicators'),
    fraudList: document.getElementById('fraudList'),
    summary: document.getElementById('summary'),
    errorMessage: document.getElementById('errorMessage'),
  };
}

let currentTabUrl = '';
let lastScanResult = null;

document.addEventListener('DOMContentLoaded', async () => {
  initializeElements();
  
  const configCheck = validateConfig();
  if (!configCheck.valid) {
    showState('errorState');
    if (elements.errorMessage) {
      // Format error message for HTML display
      const errorText = configCheck.error.replace(/\n/g, '<br>');
      elements.errorMessage.innerHTML = errorText;
      elements.errorMessage.style.whiteSpace = 'pre-line';
      elements.errorMessage.style.textAlign = 'left';
      elements.errorMessage.style.lineHeight = '1.5';
    }
    return;
  }

  try {
    if (!elements.currentUrl) {
      console.error('currentUrl element not found');
      return;
    }

    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tabs || tabs.length === 0) {
      elements.currentUrl.textContent = 'No active tab';
      if (elements.scanBtn) {
        elements.scanBtn.disabled = true;
      }
      return;
    }

    const tab = tabs[0];
    
    if (!tab || !tab.url) {
      elements.currentUrl.textContent = 'No URL available';
      if (elements.scanBtn) {
        elements.scanBtn.disabled = true;
      }
      return;
    }

    if (tab.url.startsWith('chrome://') || 
        tab.url.startsWith('chrome-extension://') ||
        tab.url.startsWith('edge://') ||
        tab.url.startsWith('about:') ||
        tab.url.startsWith('moz-extension://')) {
      elements.currentUrl.textContent = 'Cannot scan this page';
      if (elements.scanBtn) {
        elements.scanBtn.disabled = true;
        elements.scanBtn.textContent = 'Unavailable';
      }
      return;
    }

    currentTabUrl = tab.url;
    
    try {
      const url = new URL(tab.url);
      const hostname = url.hostname || url.host || tab.url;
      elements.currentUrl.textContent = hostname;
      console.log('Displaying URL:', hostname, 'from:', tab.url);
    } catch (urlError) {
      console.error('URL parsing error:', urlError);
      const match = tab.url.match(/https?:\/\/([^\/]+)/);
      if (match && match[1]) {
        elements.currentUrl.textContent = match[1];
        console.log('Extracted hostname:', match[1]);
      } else {
        const displayUrl = tab.url.length > 50 ? tab.url.substring(0, 50) + '...' : tab.url;
        elements.currentUrl.textContent = displayUrl;
        console.log('Using full URL:', displayUrl);
      }
    }
  } catch (error) {
    console.error('Error getting tab URL:', error);
    if (elements.currentUrl) {
      elements.currentUrl.textContent = 'Error loading page';
    }
    if (elements.scanBtn) {
      elements.scanBtn.disabled = true;
    }
  }

  if (currentTabUrl) {
    try {
      const cached = await getCachedResult(currentTabUrl);
      if (cached && (Date.now() - cached.timestamp) < 3600000) {
        lastScanResult = cached.result;
        showResults(cached.result);
      }
    } catch (cacheError) {
      console.error('Error checking cache:', cacheError);
    }
  }

  if (elements.scanBtn) {
    elements.scanBtn.addEventListener('click', startScan);
  }
  if (elements.rescanBtn) {
    elements.rescanBtn.addEventListener('click', startScan);
  }
  if (elements.retryBtn) {
    elements.retryBtn.addEventListener('click', startScan);
  }
  if (elements.viewFullBtn) {
    elements.viewFullBtn.addEventListener('click', openFullReport);
  }
  
  const dashboardLink = document.getElementById('dashboardLink');
  if (dashboardLink) {
    dashboardLink.href = `${APP_URL}/dashboard`;
  }
});

function showState(stateName) {
  const states = ['idleState', 'scanningState', 'resultsState', 'errorState'];
  states.forEach(state => {
    if (elements[state]) {
      elements[state].classList.toggle('hidden', state !== stateName);
    }
  });
}

const scanStages = [
  { text: 'Connecting to website...', progress: 10 },
  { text: 'Scraping content...', progress: 30 },
  { text: 'Analyzing privacy practices...', progress: 50 },
  { text: 'Detecting fraud indicators...', progress: 70 },
  { text: 'Generating report...', progress: 90 },
];

async function startScan() {
  // Validate configuration before scanning
  const configCheck = validateConfig();
  if (!configCheck.valid) {
    if (elements.errorMessage) {
      const errorText = configCheck.error.replace(/\n/g, '<br>');
      elements.errorMessage.innerHTML = errorText;
      elements.errorMessage.style.whiteSpace = 'pre-line';
      elements.errorMessage.style.textAlign = 'left';
    }
    showState('errorState');
    return;
  }

  // Validate URL
  if (!currentTabUrl || !currentTabUrl.trim()) {
    if (elements.errorMessage) {
      elements.errorMessage.textContent = 'No URL available to scan';
    }
    showState('errorState');
    return;
  }

  showState('scanningState');
  
  let stageIndex = 0;
  const stageInterval = setInterval(() => {
    if (stageIndex < scanStages.length) {
      if (elements.scanStage) {
        elements.scanStage.textContent = scanStages[stageIndex].text;
      }
      if (elements.progressFill) {
        elements.progressFill.style.width = `${scanStages[stageIndex].progress}%`;
      }
      stageIndex++;
    }
  }, 2000);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.SUPABASE_ANON_KEY}`,
        'apikey': config.SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ url: currentTabUrl }),
    });

    clearInterval(stageInterval);

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
        
        if (response.status === 401 || response.status === 403) {
          errorMessage = 'Authentication failed. Please check your Supabase configuration in config.js';
        } else if (response.status === 429) {
          errorMessage = 'Rate limit exceeded. Please try again in a few moments.';
        } else if (response.status === 500) {
          errorMessage = 'Server error. The scanning service may be temporarily unavailable.';
        }
      } catch (parseError) {
        const textError = await response.text().catch(() => '');
        if (textError) {
          errorMessage = textError.substring(0, 200);
        }
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();

    if (data.success && data.data) {
      lastScanResult = data.data;
      await cacheResult(currentTabUrl, data.data);
      if (elements.progressFill) {
        elements.progressFill.style.width = '100%';
      }
      setTimeout(() => showResults(data.data), 300);
    } else {
      throw new Error(data.error || 'Failed to analyze website');
    }
  } catch (error) {
    clearInterval(stageInterval);
    console.error('Scan error:', error);
    
    let userMessage = error.message || 'An error occurred';
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      userMessage = 'Network error. Please check your internet connection and try again.';
    } else if (error.message.includes('CORS')) {
      userMessage = 'CORS error. Please check your Supabase URL configuration.';
    } else if (error.message.includes('config')) {
      userMessage = error.message;
    }
    
    elements.errorMessage.textContent = userMessage;
    showState('errorState');
  }
}

function showResults(result) {
  showState('resultsState');

  if (!result) {
    if (elements.errorMessage) {
      elements.errorMessage.textContent = 'Invalid scan result received';
    }
    showState('errorState');
    return;
  }

  if (result.fraudRisk?.isPotentialScam) {
    if (elements.fraudAlert) {
      elements.fraudAlert.classList.remove('hidden');
    }
    if (elements.scamType) {
      elements.scamType.textContent = result.fraudRisk.scamType || 'Suspicious Activity';
    }
  } else {
    if (elements.fraudAlert) {
      elements.fraudAlert.classList.add('hidden');
    }
  }

  const score = result.score || 0;
  const circumference = 283;
  const offset = circumference - (score / 100) * circumference;
  
  let scoreColor = '#22c55e';
  if (score < 40) scoreColor = '#ef4444';
  else if (score < 70) scoreColor = '#eab308';
  
  if (elements.scoreProgress) {
    elements.scoreProgress.style.stroke = scoreColor;
    elements.scoreProgress.style.strokeDashoffset = circumference;
    setTimeout(() => {
      if (elements.scoreProgress) {
        elements.scoreProgress.style.strokeDashoffset = offset;
      }
      if (elements.scoreNumber) {
        animateValue(elements.scoreNumber, 0, score, 1000);
      }
    }, 100);
  }
  
  if (elements.scoreNumber) {
    elements.scoreNumber.style.color = scoreColor;
    elements.scoreNumber.textContent = '0';
  }

  // Status badge
  const status = result.status || 'moderate';
  if (elements.statusBadge) {
    elements.statusBadge.textContent = status === 'safe' ? 'Low Risk' : 
                                        status === 'moderate' ? 'Moderate Risk' : 'High Risk';
    elements.statusBadge.className = `status-badge ${status}`;
  }

  // Stats - safely handle missing or malformed issues array
  const issues = Array.isArray(result.issues) ? result.issues : [];
  const critical = issues.filter(i => i && i.type === 'critical').length;
  const warnings = issues.filter(i => i && i.type === 'warning').length;
  const passed = issues.filter(i => i && i.type === 'info').length;

  if (elements.statCritical && elements.statCritical.querySelector('.stat-count')) {
    elements.statCritical.querySelector('.stat-count').textContent = critical;
  }
  if (elements.statWarnings && elements.statWarnings.querySelector('.stat-count')) {
    elements.statWarnings.querySelector('.stat-count').textContent = warnings;
  }
  if (elements.statPassed && elements.statPassed.querySelector('.stat-count')) {
    elements.statPassed.querySelector('.stat-count').textContent = passed;
  }

  // Indicators - safely handle boolean values
  const hasSecureConnection = result.hasSecureConnection !== false && result.hasSecureConnection !== null;
  const hasPrivacyPolicy = result.hasPrivacyPolicy === true;
  const hasContactInfo = result.hasContactInfo === true;
  const hasCookieConsent = result.hasCookieConsent === true;
  const gdprCompliant = result.gdprCompliant === true;
  const ccpaCompliant = result.ccpaCompliant === true;

  if (elements.indicators) {
    elements.indicators.innerHTML = `
    <div class="indicator ${hasSecureConnection ? 'pass' : 'fail'}">
      <div class="indicator-icon">${hasSecureConnection ? '🔒' : '🔓'}</div>
      <div>HTTPS</div>
    </div>
    <div class="indicator ${hasPrivacyPolicy ? 'pass' : 'fail'}">
      <div class="indicator-icon">${hasPrivacyPolicy ? '✓' : '✗'}</div>
      <div>Privacy Policy</div>
    </div>
    <div class="indicator ${hasContactInfo ? 'pass' : 'warn'}">
      <div class="indicator-icon">${hasContactInfo ? '📞' : '❓'}</div>
      <div>Contact Info</div>
    </div>
    <div class="indicator ${hasCookieConsent ? 'pass' : 'warn'}">
      <div class="indicator-icon">${hasCookieConsent ? '🍪' : '❓'}</div>
      <div>Cookie Consent</div>
    </div>
    <div class="indicator ${gdprCompliant ? 'pass' : 'warn'}">
      <div class="indicator-icon">${gdprCompliant ? '🇪🇺' : '❓'}</div>
      <div>GDPR</div>
    </div>
    <div class="indicator ${ccpaCompliant ? 'pass' : 'warn'}">
      <div class="indicator-icon">${ccpaCompliant ? '🇺🇸' : '❓'}</div>
      <div>CCPA</div>
    </div>
  `;
  }

  if (result.fraudRisk?.indicators && Array.isArray(result.fraudRisk.indicators) && result.fraudRisk.indicators.length > 0) {
    if (elements.fraudIndicators) {
      elements.fraudIndicators.classList.remove('hidden');
    }
    if (elements.fraudList) {
      elements.fraudList.innerHTML = result.fraudRisk.indicators
      .slice(0, 5)
      .map(ind => {
        const severity = ind.severity || 'medium';
        const indicator = ind.indicator || 'Unknown indicator';
        return `
          <div class="fraud-item">
            <span class="fraud-severity ${severity}">${severity}</span>
            <span>${indicator}</span>
          </div>
        `;
      }).join('');
    }
  } else {
    if (elements.fraudIndicators) {
      elements.fraudIndicators.classList.add('hidden');
    }
  }

  if (elements.summary) {
    elements.summary.textContent = result.summary || 'No summary available.';
  }
}

function animateValue(element, start, end, duration) {
  const range = end - start;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
    const current = Math.round(start + range * eased);
    element.textContent = current;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

function openFullReport() {
  const baseUrl = APP_URL;
  if (lastScanResult) {
    // Open the analyze page with the URL pre-filled
    const analyzeUrl = `${baseUrl}/analyze?url=${encodeURIComponent(currentTabUrl)}`;
    chrome.tabs.create({ url: analyzeUrl });
  } else {
    chrome.tabs.create({ url: `${baseUrl}/analyze` });
  }
}

async function getCachedResult(url) {
  return new Promise(resolve => {
    chrome.storage.local.get([`scan_${url}`], result => {
      resolve(result[`scan_${url}`] || null);
    });
  });
}

async function cacheResult(url, result) {
  return new Promise(resolve => {
    chrome.storage.local.set({
      [`scan_${url}`]: {
        result,
        timestamp: Date.now(),
      }
    }, resolve);
  });
}
