// Popup Script - Settings management for Dim Theme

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

// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const variantInputs = document.querySelectorAll('input[name="variant"]');
const accentInputs = document.querySelectorAll('input[name="accent"]');
const previewCard = document.getElementById('previewCard');
const previewAccent = document.getElementById('previewAccent');
const previewSection = document.querySelector('.preview-section');

// Load saved settings
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(['dimThemeSettings']);
    const settings = result.dimThemeSettings || DEFAULT_SETTINGS;

    // Apply loaded settings to UI
    themeToggle.checked = settings.enabled;

    const variantInput = document.querySelector(`input[name="variant"][value="${settings.variant}"]`);
    if (variantInput) variantInput.checked = true;

    const accentInput = document.querySelector(`input[name="accent"][value="${settings.accentColor}"]`);
    if (accentInput) accentInput.checked = true;

    // Update UI state
    updateUIState(settings.enabled);
    updatePreview(settings.variant, settings.accentColor);
    updateToggleColor(settings.accentColor);

  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

// Save settings to storage
async function saveSettings() {
  const settings = {
    enabled: themeToggle.checked,
    variant: document.querySelector('input[name="variant"]:checked').value,
    accentColor: document.querySelector('input[name="accent"]:checked').value
  };

  try {
    await chrome.storage.local.set({ dimThemeSettings: settings });

    // Notify content scripts of the change
    const tabs = await chrome.tabs.query({ url: ['*://x.com/*', '*://twitter.com/*'] });
    for (const tab of tabs) {
      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: 'SETTINGS_UPDATED',
          settings: settings
        });
      } catch (e) {
        // Tab might not have content script loaded yet
        console.log('Could not send to tab:', tab.id);
      }
    }
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

// Update UI based on enabled state
function updateUIState(enabled) {
  document.body.classList.toggle('disabled', !enabled);
}

// Update preview card
function updatePreview(variant, accentColor) {
  const colors = VARIANT_COLORS[variant];

  previewCard.style.backgroundColor = colors.primary;
  previewSection.style.backgroundColor = colors.secondary;
  previewAccent.style.color = accentColor;

  // Update variant preview borders
  document.querySelectorAll('.variant-option input:checked + .variant-preview').forEach(el => {
    el.style.borderColor = accentColor;
  });
}

// Update toggle switch color to match accent
function updateToggleColor(accentColor) {
  const slider = document.querySelector('.toggle input:checked + .slider');
  if (slider) {
    slider.style.backgroundColor = accentColor;
  }

  // Update CSS custom property for dynamic styling
  document.documentElement.style.setProperty('--accent-color', accentColor);
}

// Event Listeners
themeToggle.addEventListener('change', () => {
  updateUIState(themeToggle.checked);
  saveSettings();
});

variantInputs.forEach(input => {
  input.addEventListener('change', () => {
    const accentColor = document.querySelector('input[name="accent"]:checked').value;
    updatePreview(input.value, accentColor);
    saveSettings();
  });
});

accentInputs.forEach(input => {
  input.addEventListener('change', () => {
    const variant = document.querySelector('input[name="variant"]:checked').value;
    updatePreview(variant, input.value);
    updateToggleColor(input.value);
    saveSettings();
  });
});

// Initialize
document.addEventListener('DOMContentLoaded', loadSettings);
