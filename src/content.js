// Content Script - Dynamic CSS injection for Dim Theme

const VARIANT_COLORS = {
  'dim': {
    primary: '#15202b',
    secondary: '#192734',
    tertiary: '#22303c'
  },
  'dim-light': {
    primary: '#1a2836',
    secondary: '#1f2f3d',
    tertiary: '#273847'
  },
  'dim-dark': {
    primary: '#101a23',
    secondary: '#152028',
    tertiary: '#1a2730'
  }
};

const DEFAULT_SETTINGS = {
  enabled: true,
  variant: 'dim',
  accentColor: '#1d9bf0'
};

// Create and inject a style element for dynamic variables
let dynamicStyleEl = null;

function createDynamicStyleElement() {
  if (dynamicStyleEl) return dynamicStyleEl;

  dynamicStyleEl = document.createElement('style');
  dynamicStyleEl.id = 'dim-theme-dynamic';

  // Insert at the beginning of head if it exists, otherwise wait
  if (document.head) {
    document.head.insertBefore(dynamicStyleEl, document.head.firstChild);
  } else {
    // Wait for head to be available
    const observer = new MutationObserver(() => {
      if (document.head) {
        document.head.insertBefore(dynamicStyleEl, document.head.firstChild);
        observer.disconnect();
      }
    });
    observer.observe(document.documentElement, { childList: true });
  }

  return dynamicStyleEl;
}

// Generate CSS variables based on settings
function generateDynamicCSS(settings) {
  const variantColors = VARIANT_COLORS[settings.variant] || VARIANT_COLORS['dim'];
  const accentColor = settings.accentColor || '#1d9bf0';
  const accentHover = adjustColor(accentColor, -10);

  return `
    :root {
      --dim-bg-primary: ${variantColors.primary} !important;
      --dim-bg-secondary: ${variantColors.secondary} !important;
      --dim-bg-tertiary: ${variantColors.tertiary} !important;
      --dim-border: #38444d !important;
      --dim-accent: ${accentColor} !important;
      --dim-accent-hover: ${accentHover} !important;
      --dim-text-primary: #ffffff !important;
      --dim-text-secondary: #8899a4 !important;
    }
  `;
}

// Adjust color brightness
function adjustColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
  return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
}

// Apply theme settings
function applyTheme(settings) {
  const styleEl = createDynamicStyleElement();

  if (settings.enabled) {
    styleEl.textContent = generateDynamicCSS(settings);
    document.documentElement.classList.add('dim-theme-active');
    // Fix inline styles after a short delay to let DOM settle
    setTimeout(fixAllInlineStyles, 100);
    setTimeout(fixAllInlineStyles, 1000);
  } else {
    styleEl.textContent = '';
    document.documentElement.classList.remove('dim-theme-active');
  }
}

// Load and apply settings on page load
async function initializeTheme() {
  try {
    const result = await chrome.storage.local.get(['dimThemeSettings']);
    const settings = result.dimThemeSettings || DEFAULT_SETTINGS;
    applyTheme(settings);
  } catch (error) {
    console.error('Error loading dim theme settings:', error);
    // Apply default settings on error
    applyTheme(DEFAULT_SETTINGS);
  }
}

// Listen for settings changes from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SETTINGS_UPDATED') {
    applyTheme(message.settings);
    sendResponse({ success: true });
  }
  return true;
});

// Listen for storage changes (for cross-tab sync)
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.dimThemeSettings) {
    applyTheme(changes.dimThemeSettings.newValue || DEFAULT_SETTINGS);
  }
});

// Handle SPA navigation
let lastUrl = location.href;
const urlObserver = new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    // Re-apply theme after navigation (styles should persist, but just in case)
    initializeTheme();
  }
});

// Fix inline styles on dynamically added elements
const WHITE_BG_PATTERNS = [
  'rgb(255, 255, 255)',
  'rgb(247, 249, 249)',
  'rgb(239, 243, 244)',
  'rgb(231, 233, 234)',
  'white'
];

const DARK_TEXT_PATTERNS = [
  'rgb(15, 20, 25)',
  'rgb(83, 100, 113)'
];

function fixInlineStyles(element) {
  if (!document.documentElement.classList.contains('dim-theme-active')) return;

  const bgColor = element.style?.backgroundColor;
  const color = element.style?.color;

  if (bgColor && WHITE_BG_PATTERNS.some(p => bgColor.includes(p))) {
    element.style.backgroundColor = 'var(--dim-bg-secondary)';
  }

  if (color && DARK_TEXT_PATTERNS.some(p => color.includes(p))) {
    element.style.color = 'var(--dim-text-primary)';
  }
}

function fixAllInlineStyles() {
  if (!document.documentElement.classList.contains('dim-theme-active')) return;

  // Fix all elements with inline background styles
  document.querySelectorAll('div[style*="background"]').forEach(fixInlineStyles);
  document.querySelectorAll('span[style*="color"]').forEach(fixInlineStyles);
  document.querySelectorAll('div[style*="color"]').forEach(fixInlineStyles);
}

// Observer to fix inline styles on new elements
const styleObserver = new MutationObserver((mutations) => {
  if (!document.documentElement.classList.contains('dim-theme-active')) return;

  for (const mutation of mutations) {
    if (mutation.type === 'childList') {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          fixInlineStyles(node);
          node.querySelectorAll?.('div[style*="background"], span[style*="color"]').forEach(fixInlineStyles);
        }
      });
    } else if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
      fixInlineStyles(mutation.target);
    }
  }
});

// Start observing when DOM is ready
function startObserving() {
  if (document.body) {
    urlObserver.observe(document.body, { childList: true, subtree: true });
    styleObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style']
    });
    // Fix any existing inline styles
    setTimeout(fixAllInlineStyles, 500);
    setTimeout(fixAllInlineStyles, 2000);
  } else {
    // Wait for body
    const bodyObserver = new MutationObserver(() => {
      if (document.body) {
        urlObserver.observe(document.body, { childList: true, subtree: true });
        styleObserver.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style']
        });
        setTimeout(fixAllInlineStyles, 500);
        setTimeout(fixAllInlineStyles, 2000);
        bodyObserver.disconnect();
      }
    });
    bodyObserver.observe(document.documentElement, { childList: true });
  }
}

// Initialize
initializeTheme();
startObserving();
