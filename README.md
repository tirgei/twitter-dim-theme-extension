# Twitter/X Dim Theme

A Chrome extension that restores the beloved "Dim" theme for Twitter/X that was removed from the web interface.

## Features

- **Dim Theme Restoration**: Brings back the softer dark blue background (#15202b) that many users preferred over the harsh "Lights Out" pure black theme
- **Theme Variants**: Choose from three background options:
  - **Dim** (default): #15202b - The classic dim background
  - **Dim Light**: #1a2836 - Slightly lighter variant
  - **Dim Dark**: #101a23 - Deeper navy variant
- **Accent Colors**: Customize the accent color with 6 preset options:
  - Blue (default), Purple, Pink, Orange, Green, Yellow
- **Instant Toggle**: Enable/disable the theme without refreshing
- **Live Preview**: See how your theme looks before applying
- **Cross-Tab Sync**: Changes apply to all open Twitter/X tabs

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the `twitter-dim-extension` folder
5. The extension icon will appear in your toolbar

## Usage

1. Click the extension icon in Chrome's toolbar
2. Toggle the theme on/off with the switch
3. Select your preferred theme variant (Dim, Dim Light, or Dim Dark)
4. Choose an accent color for links and buttons
5. Changes apply immediately - no page refresh needed!

## Color Palette

| Element | Hex Code | Usage |
|---------|----------|-------|
| Primary Background | `#15202b` | Main page background |
| Secondary Background | `#192734` | Cards, modals, dropdowns |
| Tertiary Background | `#22303c` | Hover states |
| Border Color | `#38444d` | Dividers, borders |
| Primary Text | `#ffffff` | Main text |
| Secondary Text | `#8899a4` | Muted text, timestamps |
| Accent Blue | `#1d9bf0` | Links, buttons (default) |

## Project Structure

```
twitter-dim-extension/
├── manifest.json          # Extension config (Manifest V3)
├── src/
│   ├── styles/
│   │   └── dim-theme.css  # Main theme CSS overrides
│   ├── popup/
│   │   ├── popup.html     # Settings UI
│   │   ├── popup.css      # Popup styling
│   │   └── popup.js       # Settings logic
│   ├── content.js         # Content script for dynamic injection
│   └── background.js      # Service worker for state management
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## Development

The extension uses Chrome's Manifest V3 format with:
- **Content Scripts**: Inject CSS and handle dynamic theme changes
- **Service Worker**: Manages extension state and messaging
- **Storage API**: Persists user preferences locally

To modify the theme:
1. Edit `src/styles/dim-theme.css` for base styles
2. Update CSS variables in `src/content.js` for theme variants
3. Reload the extension in `chrome://extensions`

## License

MIT License - Feel free to modify and distribute.
