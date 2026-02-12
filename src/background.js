// Background Service Worker - State management for Dim Theme

const DEFAULT_SETTINGS = {
  enabled: true,
  variant: 'dim',
  accentColor: '#1d9bf0'
};

// Initialize default settings on install
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Set default settings
    await chrome.storage.local.set({ dimThemeSettings: DEFAULT_SETTINGS });
    console.log('Dim Theme: Default settings initialized');
  } else if (details.reason === 'update') {
    // Preserve existing settings on update, but ensure all keys exist
    const result = await chrome.storage.local.get(['dimThemeSettings']);
    const existingSettings = result.dimThemeSettings || {};

    const mergedSettings = {
      ...DEFAULT_SETTINGS,
      ...existingSettings
    };

    await chrome.storage.local.set({ dimThemeSettings: mergedSettings });
    console.log('Dim Theme: Settings migrated for update');
  }
});

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_SETTINGS') {
    chrome.storage.local.get(['dimThemeSettings']).then(result => {
      sendResponse(result.dimThemeSettings || DEFAULT_SETTINGS);
    });
    return true; // Keep channel open for async response
  }

  if (message.type === 'SET_SETTINGS') {
    chrome.storage.local.set({ dimThemeSettings: message.settings }).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Optional: Handle extension icon click to toggle theme quickly
chrome.action.onClicked.addListener(async (tab) => {
  // This only fires if there's no popup defined
  // Since we have a popup, this won't fire, but keeping for potential future use
  if (!tab.url.includes('x.com') && !tab.url.includes('twitter.com')) {
    return;
  }

  const result = await chrome.storage.local.get(['dimThemeSettings']);
  const settings = result.dimThemeSettings || DEFAULT_SETTINGS;

  settings.enabled = !settings.enabled;
  await chrome.storage.local.set({ dimThemeSettings: settings });

  // Notify the tab
  try {
    await chrome.tabs.sendMessage(tab.id, {
      type: 'SETTINGS_UPDATED',
      settings: settings
    });
  } catch (e) {
    console.log('Could not send message to tab');
  }
});
