# RiskScan Guardian - Browser Extension

A Chrome browser extension that instantly scans any website for privacy compliance and fraud risks.

## Features

- 🔍 **One-Click Scanning**: Analyze any website directly from your browser
- 🛡️ **Fraud Detection**: Identifies potential scam and phishing websites
- 📊 **Trust Score**: Get an instant trust score (0-100) for any site
- 🔒 **Privacy Analysis**: Check for privacy policies, GDPR, CCPA compliance
- ⚡ **Fast Results**: AI-powered analysis in seconds
- 💾 **Cached Results**: Previous scans are cached for quick access

---

## 🚀 Setup Instructions

### Step 1: Get Your Supabase Credentials

**Important:** Use the **SAME Supabase credentials** as your web application!

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Navigate to **Settings** → **API**
3. Copy the following:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: A long string starting with `eyJ...`

**Or copy from your `.env` file:**
- `VITE_SUPABASE_URL` → Use as `SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` → Use as `SUPABASE_ANON_KEY`

### Step 2: Configure the Extension

**Option A: Automatic Setup (Recommended)**

If you have a `.env` file configured, run:

```bash
npm run setup:extension
```

This automatically copies your Supabase credentials from `.env` to `extension/config.js`.

**Option B: Manual Setup**

1. Open `extension/config.js` in a text editor
2. Update the configuration with your credentials:

```javascript
// Copy from your .env file: VITE_SUPABASE_URL
const SUPABASE_URL = 'https://your-project-id.supabase.co';

// Copy from your .env file: VITE_SUPABASE_PUBLISHABLE_KEY
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';

// Your web application URL
const APP_URL = 'http://localhost:8080';  // For development
// const APP_URL = 'https://your-domain.com';  // For production
```

**Example:**
If your `.env` has:
```env
VITE_SUPABASE_URL=https://abc123.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Then `config.js` should have:
```javascript
const SUPABASE_URL = 'https://abc123.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
const APP_URL = 'http://localhost:8080';
```

3. Save the file

### Step 3: Load Extension in Chrome

1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Enable **"Developer mode"** (toggle in top-right corner)
4. Click **"Load unpacked"** button
5. Navigate to your project folder
6. Select the `extension` folder (not the parent folder)
7. Click **"Select Folder"**

The extension should now appear in your extensions list with the RiskScan Guardian icon.

### Step 4: Pin Extension (Optional)

1. Click the puzzle piece icon (extensions) in Chrome toolbar
2. Find "RiskScan Guardian"
3. Click the pin icon to keep it visible in your toolbar

### Step 5: Test the Extension

1. Navigate to any website (e.g., `https://example.com`)
2. Click the RiskScan Guardian icon in your toolbar
3. Click **"Scan This Website"**
4. Wait for the AI analysis to complete (usually 10-15 seconds)
5. View the results:
   - **Trust Score**: Overall safety rating (0-100)
   - **Fraud Alerts**: If potential scams are detected
   - **Compliance Status**: Privacy policy, GDPR, CCPA indicators
   - **Risk Indicators**: Specific issues found

---

## 📖 Usage

### Basic Usage

1. Navigate to any website you want to scan
2. Click the RiskScan Guardian icon in your browser toolbar
3. Click **"Scan This Website"**
4. Wait for the analysis to complete (10-15 seconds)
5. Review the results in the popup

### Viewing Full Report

- Click **"View Full Report"** button in the extension popup
- Opens the web application with detailed scan results
- Access additional features like PDF export and remediation assistant

### Rescanning

- Click **"Rescan"** button to refresh the analysis
- Results are cached for 1 hour to reduce API calls

---

## 📊 Understanding Results

### Trust Score

- **70-100 (Green)**: Low risk - Website appears trustworthy
- **40-69 (Yellow)**: Moderate risk - Some concerns detected
- **0-39 (Red)**: High risk - Significant issues found

### Fraud Detection

The extension checks for:
- Suspicious domain names (typosquatting, brand impersonation)
- Missing or fake contact information
- Too-good-to-be-true offers
- Phishing indicators
- Social engineering tactics
- Suspicious payment methods

### Privacy Compliance

- **Privacy Policy**: Presence and quality
- **Cookie Consent**: Mechanisms for user consent
- **GDPR**: European compliance indicators
- **CCPA**: California compliance indicators
- **HTTPS**: Secure connection verification

---

## ⚙️ Configuration

### config.js File

The extension configuration is in `extension/config.js`:

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
const APP_URL = 'http://localhost:8080';
```

**Important Notes:**
- Use the **same Supabase credentials** as your web application
- The Supabase anon key is safe to expose (protected by RLS)
- Never commit actual keys to public repositories
- The extension validates configuration on startup

### Using Same Credentials as Web App

Both the web app and extension should use the same Supabase project:

| Web App (`.env`) | Extension (`config.js`) |
|------------------|-------------------------|
| `VITE_SUPABASE_URL` | `SUPABASE_URL` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `SUPABASE_ANON_KEY` |

This ensures:
- ✅ Same backend and database
- ✅ Shared scan history
- ✅ Unified user experience
- ✅ Easier management

---

## 🔄 Updating Configuration

If you update your `.env` file, remember to sync the extension configuration:

```bash
npm run setup:extension
```

This ensures both the web app and extension use the same Supabase credentials.

## 🔧 Troubleshooting

### Common Issues

**"Supabase Anon Key not configured"**
- Run `npm run setup:extension` to automatically configure from `.env`
- Or manually update `extension/config.js` with your credentials
- Reload the extension in `chrome://extensions`

**"Authentication failed"**
- Verify your Supabase anon key is correct
- Check that your Supabase project is active
- Ensure the Edge Function `scan-website` is deployed
- Verify you're using the same credentials as your web app

**"Failed to analyze website"**
- Check your internet connection
- The website might be blocking scrapers
- Verify your Supabase Edge Functions are deployed
- Check the browser console (F12) for detailed errors

**"Network error" or "CORS error"**
- Verify your Supabase URL is correct in `config.js`
- Ensure the URL format is: `https://xxxxx.supabase.co`
- Check that host_permissions in manifest.json include your Supabase domain

**Extension not working on certain pages**
- Chrome extensions cannot scan `chrome://`, `chrome-extension://`, or `about:` pages
- This is a browser security limitation
- Try scanning a regular website (http:// or https://)

**Extension shows "Cannot scan this page"**
- You're on a protected browser page
- Navigate to a regular website to use the extension

### Debugging Steps

1. **Check the console:**
   - Right-click the extension popup → "Inspect"
   - Look for error messages in the console

2. **Verify configuration:**
   - Open `extension/config.js`
   - Ensure all values match your `.env` file
   - Check for typos or extra spaces

3. **Test the API directly:**
   - Use curl or Postman to test the Supabase Edge Function
   - Endpoint: `https://your-project.supabase.co/functions/v1/scan-website`
   - Headers: 
     - `Authorization: Bearer YOUR_ANON_KEY`
     - `apikey: YOUR_ANON_KEY`
     - `Content-Type: application/json`
   - Body: `{"url": "https://example.com"}`

4. **Reload the extension:**
   - Go to `chrome://extensions`
   - Click the reload icon on the RiskScan Guardian extension

5. **Check Supabase:**
   - Verify Edge Functions are deployed: `supabase functions list`
   - Check function logs: `supabase functions logs scan-website`
   - Ensure secrets are set: `supabase secrets list`

---

## 🔒 Privacy & Security

### Privacy

This extension:
- Only scans websites when you click "Scan"
- Sends only the URL to our secure API
- Caches results locally for 1 hour
- Does not track your browsing history
- Does not collect personal data

### Security

- **Anon Key Safety**: The Supabase anon key is designed for public use
- **Protected by RLS**: Row Level Security policies protect data
- **No Sensitive Data**: Only URLs are sent, no personal information
- **Local Storage**: Results cached locally, not transmitted

---

## 📁 File Structure

```
extension/
├── manifest.json       # Extension manifest (Manifest V3)
├── popup.html         # Extension popup UI
├── popup.js           # Extension logic and API calls
├── popup.css          # Extension styles
├── config.js          # Configuration file (credentials)
├── icons/             # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
└── README.md          # This file
```

---

## 🛠️ Development

### Making Changes

1. Edit the relevant files (`popup.js`, `popup.html`, `popup.css`)
2. Go to `chrome://extensions/`
3. Click the reload icon on the extension
4. Test your changes

### Building for Production

1. Update `config.js` with production URLs
2. Test thoroughly
3. Package the extension:
   - Zip the `extension` folder
   - Submit to Chrome Web Store (optional)

---

## 📝 Requirements

- Chrome browser (Manifest V3 support)
- Supabase project with Edge Functions deployed
- Same Supabase credentials as web application
- Internet connection for API calls

---

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review browser console for errors (F12)
3. Verify configuration in `config.js`
4. Check Supabase Edge Function logs
5. Ensure web application is working correctly

---

## 📄 License

MIT License - See main project LICENSE file

---

## 🔗 Related Documentation

- Main project README: `../README.md`
