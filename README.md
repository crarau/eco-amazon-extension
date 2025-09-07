# Eco-Friendly Amazon Alternative Finder 🌱 (Alpha)

> **⚠️ Alpha Version**: This extension is in early development. Expect bugs and incomplete features.

A Chrome extension that helps you find sustainable, eco-friendly alternatives to products on Amazon using AI.

![Demo Screenshot](demo.png)

## Features

- 🌱 **Automatic Detection**: Automatically detects Amazon product pages
- 🤖 **AI-Powered**: Uses Claude AI to suggest real eco-friendly alternatives
- 🛍️ **Direct Shopping Links**: Provides actual links to purchase alternatives
- 📊 **Impact Tracking**: Track your environmental shopping impact
- 🎨 **Non-Intrusive UI**: Beautiful purple gradient interface

## Installation & Setup

### Prerequisites
- Google Chrome browser
- Anthropic API key (get one at [console.anthropic.com](https://console.anthropic.com))

### Step 1: Install the Extension

1. Clone this repository:
   ```bash
   git clone https://github.com/crarau/eco-amazon-extension.git
   cd eco-amazon-extension
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable **Developer mode** (toggle in top right)

4. Click **Load unpacked**

5. Select the `eco-amazon-extension` folder

### Step 2: Configure Your API Key

1. Click the extension icon in Chrome toolbar

2. Click **Settings** button

3. Enter your Anthropic API key

4. Click **Save API Key**

5. Reload the extension (chrome://extensions/ → refresh icon)

### Step 3: Use the Extension

1. Navigate to any Amazon product page

2. The extension automatically activates and shows eco-friendly alternatives

3. Click the floating "🌱 Find Eco Alternatives" button if needed

4. Browse alternatives with direct shopping links

## How It Works

1. **Product Detection**: The extension detects when you're viewing an Amazon product
2. **AI Analysis**: Sends product info to Claude AI for eco-friendly alternative suggestions
3. **Real Alternatives**: Returns actual products with links to purchase from sustainable retailers
4. **Smart Links**: Provides direct links to stores or Google searches for each alternative

## Privacy & Security

- **No Data Collection**: The extension doesn't collect or store personal data
- **API Key Storage**: Your API key is stored locally in Chrome's secure storage
- **Secure Communication**: All API calls use HTTPS
- **Open Source**: Full source code available for review

## Known Limitations (Alpha)

- Requires manual API key configuration
- API key is stored client-side (use a restricted key)
- May not detect all Amazon product page layouts
- Alternative suggestions quality depends on AI responses
- Rate limits apply based on your Anthropic API plan

## Supported Amazon Domains

- amazon.com
- amazon.co.uk
- amazon.ca
- amazon.de
- amazon.fr
- amazon.es
- amazon.it
- amazon.co.jp
- amazon.com.au
- amazon.com.br
- amazon.com.mx
- amazon.in

## Development

### Project Structure
```
eco-amazon-extension/
├── manifest.json       # Extension configuration
├── background.js       # Service worker for API calls
├── content.js         # Content script for Amazon pages
├── content.css        # Styles for injected UI
├── popup.html         # Extension popup interface
├── popup.js           # Popup functionality
├── popup.css          # Popup styles
└── icons/            # Extension icons
```

### Building from Source

No build process required! The extension runs directly from source.

### Contributing

This is an alpha project. Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Troubleshooting

### Extension Not Working?
1. Check you've entered a valid API key
2. Reload the extension after saving the key
3. Make sure you're on a product page (URL contains `/dp/` or `/gp/product/`)
4. Check Chrome DevTools console for error messages

### API Errors?
- **401 Error**: Invalid API key
- **429 Error**: Rate limit exceeded
- **CORS Error**: Make sure you're using the latest version

## Future Enhancements (Roadmap)

- [ ] Server-side API proxy for better security
- [ ] Price comparison features
- [ ] Carbon footprint calculator
- [ ] Browser notifications
- [ ] Firefox support
- [ ] More retailer integrations
- [ ] Sustainability scores
- [ ] Wishlist functionality

## License

MIT License - See LICENSE file for details

## Disclaimer

This extension is not affiliated with Amazon or Anthropic. It's an independent project to promote sustainable shopping choices.

## Support

For issues, questions, or suggestions, please [open an issue](https://github.com/crarau/eco-amazon-extension/issues).

---

**Made with 💚 for a sustainable future**