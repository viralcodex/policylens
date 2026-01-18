# Setup Instructions

## Quick Start

### 1. Generate Icons

Since icon files cannot be created programmatically, you need to generate them:

1. Open `generate-icons.html` in your web browser
2. Right-click on each canvas icon and save as:
   - `icons/icon16.png`
   - `icons/icon32.png`
   - `icons/icon48.png`
   - `icons/icon128.png`

### 2. Get OpenRouter API Key

1. Go to https://openrouter.ai/keys
2. Create an account or sign in
3. Click "Create Key"
4. Copy the key (starts with `sk-or-`)
5. Keep it secure - you'll need it for the extension

### 3. Load Extension in Chrome

1. Open Chrome browser
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `privacy-policy-reader` folder
6. The extension icon should appear in your toolbar

### 4. Configure Extension

1. Click the extension icon
2. Paste your OpenAI API key
3. Click "Save Settings"
4. Enable "Auto-detect privacy policies" (checked by default)

### 5. Test the Extension

#### Test 1: URL Detection
1. Navigate to any privacy policy page, for example:
   - https://www.google.com/policies/privacy/
   - https://www.facebook.com/privacy/policy/
   - https://twitter.com/en/privacy
2. You should see an "Analyze Privacy Policy" button appear at top-right
3. Click it to analyze

#### Test 2: Link Detection
1. Navigate to any website footer
2. Look for privacy policy links
3. You should see small circular buttons (🔒) next to them
4. Click to analyze that specific policy

#### Test 3: Manual Analysis
1. Navigate to any page with privacy content
2. Click the extension icon
3. Click "Analyze Current Page"

## Troubleshooting

### Icons Not Showing
- Make sure you've generated and saved all 4 icon sizes
- Check that they're in the `icons/` folder
- Reload the extension in `chrome://extensions/`

### Analysis Not Working
- Verify your API key is valid (starts with `sk-or-`)
- Check browser console for errors (F12 > Console)
- Check OpenRouter status
- Ensure you have internet connection

### Button Not Appearing
- Check if the URL matches privacy policy patterns
- Try refreshing the page
- Check if "Auto-detect" is enabled in settings

### Sidebar Not Showing
- Check browser console for errors
- Try closing and reopening the sidebar
- Reload the extension

## Cost Estimates

OpenRouter API with Mistral model:
- **FREE** - No cost for analysis
- Model used: Mistral Devstral 2512 (free tier)
- Unlimited analyses

## Development Tips

### Testing Changes
After modifying code:
1. Go to `chrome://extensions/`
2. Click the refresh icon on the Privacy Policy Reader card
3. Refresh any open web pages

### Viewing Logs
- Right-click extension icon → "Inspect popup" (for popup.js logs)
- F12 on any page → Console (for content.js logs)
- chrome://extensions/ → "Inspect views: background page" (for background.js logs)

### Common Modifications

**Change Privacy Patterns:**
Edit `content.js` lines 7-16

**Modify Analysis Prompt:**
Edit `ai-analyzer.js` lines 10-50

**Adjust Styling:**
- Top button: `content.css` lines 3-20
- Sidebar: `sidebar.css`
- Popup: `popup.css`

## Next Steps

1. ✅ Install and configure the extension
2. ✅ Test on various privacy policy pages
3. ✅ Customize the patterns for your needs
4. ✅ Share feedback or contribute improvements

## Support

For issues or questions:
1. Check the browser console for error messages
2. Verify API key and permissions
3. Check OpenAI API status
4. Review the README.md for detailed information

Enjoy analyzing privacy policies! 🔒
