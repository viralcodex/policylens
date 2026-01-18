# PolicyLens

AI-powered browser extension for analyzing privacy policies.

## Overview

PolicyLens uses AI to automatically analyze privacy policies and present key information in an accessible format. The extension detects privacy policy pages, extracts relevant content, and provides structured analysis of data collection practices, user rights, and potential privacy concerns.

## Features

- Automatic detection of privacy policy pages
- AI-powered analysis using OpenRouter API
- Risk-level categorization for privacy concerns
- Collapsible sections for organized information display
- Visual indicators for high, medium, and low risk items
- Privacy score calculation (0-100)
- Analysis of data collection, third-party sharing, and user rights

## Installation

### From Source

1. Clone the repository
```bash
git clone https://github.com/yourusername/policylens.git
cd policylens
```

2. Load the extension in Chrome
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `policylens` directory

## Setup

1. Get an API key from [OpenRouter](https://openrouter.ai/keys)
2. Click the PolicyLens extension icon
3. Enter your API key in the configuration section
4. Click "Save Settings"

## Usage

1. Navigate to any privacy policy page
2. Click the "Analyze Privacy Policy" button that appears
3. View the analysis in the sidebar panel
4. Click category headers to expand or collapse sections
5. Review risk indicators for each item

## API Configuration

The extension uses the OpenRouter API with the Mistral Devstral model. You need a valid API key to perform analysis.

Supported key formats:
- `sk-or-...` (OpenRouter format)
- `sk-...` (Standard format)

## Project Structure

```
policylens/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.js              # Popup logic
├── popup.css             # Popup styles
├── sidebar.html          # Analysis sidebar interface
├── sidebar.js            # Sidebar logic
├── sidebar.css           # Sidebar styles
├── content.js            # Content script for page detection
├── background.js         # Service worker
├── ai-analyzer.js        # AI analysis logic
├── schema.json           # Response schema
└── icons/                # Extension icons
```

## Analysis Categories

- Data Collection
- Collection Methods
- User Control
- Suspicious Items
- User Awareness
- Legal Bindings

## Privacy Score

The privacy score ranges from 0 to 100:
- 80-100: Excellent privacy protection
- 60-79: Good privacy practices
- 40-59: Fair privacy concerns
- 0-39: Poor privacy protection

## Risk Levels

Items are categorized by risk level based on keyword analysis:
- High: Selling data, indefinite retention, no opt-out
- Medium: Third-party sharing, analytics, cookies
- Low: Encryption, user control, transparency
- Info: General information

## Development

The extension is built with vanilla JavaScript and uses:
- Chrome Extensions Manifest V3
- OpenRouter API for AI analysis
- Font Awesome for icons

## Permissions

- `activeTab`: Access to current tab content
- `storage`: Store API key and settings
- `scripting`: Inject content scripts

## License

MIT

## Contributing

Contributions are welcome. Please open an issue or submit a pull request.

## Support

For issues or questions, open an issue on GitHub.

## Disclaimer

This tool provides AI-based analysis and should not be considered legal advice. Always read the full privacy policy before using a service.

This tool provides analysis based on AI interpretation and should not be considered legal advice. Always read the full privacy policy before using a service.