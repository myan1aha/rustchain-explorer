# RustChain Block Explorer - Miner Dashboard

A modern, responsive Miner Dashboard for RustChain blockchain explorer.

Built for [Bounty #686](https://github.com/Scottcjn/rustchain-bounties/issues/686) - Block Explorer GUI Upgrade.

## 🎯 Features

- **Real-time Miner Data**: Fetches live data from RustChain API
- **Architecture Badges**: Visual badges for G4, G5, PowerPC, Apple Silicon, Modern, x86
- **Online Status**: Shows online/offline status based on last attestation
- **Sortable Table**: Click column headers to sort by any field
- **Auto Refresh**: Automatically updates every 30 seconds
- **Dark Theme**: Beautiful dark UI with gold accents
- **Responsive Design**: Works on desktop and mobile

## 🛠️ Tech Stack

- HTML5
- CSS3 (Custom properties, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- RustChain API

## 📊 API Endpoints Used

- `GET https://explorer.rustchain.org/api/miners` - Active miners list
- `GET https://explorer.rustchain.org/epoch` - Current epoch info
- `GET https://explorer.rustchain.org/health` - Network status

## 🚀 Usage

### Option 1: Open Directly
Simply open `index.html` in your browser:
```bash
open index.html
```

### Option 2: Serve with Python
```bash
python -m http.server 8000
# Then visit http://localhost:8000
```

### Option 3: Deploy to GitHub Pages
1. Push to GitHub repository
2. Enable GitHub Pages in repository settings
3. Access via `https://yourusername.github.io/repo-name/`

## 📱 Screenshots

The dashboard displays:
- **Active Miners Count**: Total number of miners in network
- **Current Epoch**: Current epoch and slot progress
- **Online Rate**: Percentage of miners online in last 5 minutes
- **Total Supply**: Total RTC supply
- **Miners Table**: Detailed list with sorting capabilities

## 🎨 Design System

- **Background**: `#1a1a2e` (Dark navy)
- **Card Background**: `#16213e` (Slightly lighter navy)
- **Accent**: `#f39c12` (Gold)
- **Success**: `#27ae60` (Green)
- **Font**: Inter (body), JetBrains Mono (numbers)

## 📄 File Structure

```
rustchain-explorer/
├── index.html          # Main HTML structure
├── styles.css          # Styling and themes
├── app.js              # JavaScript logic and API calls
└── README.md           # This file
```

## 🏆 Bounty Details

- **Bounty**: Block Explorer GUI Upgrade (#686)
- **Tier**: Tier 1 - Miner Dashboard (50 RTC)
- **Requirements**: ✅ Real-time miner dashboard with architecture badges

## 👤 Author

- **GitHub**: @myan1aha
- **Wallet**: `RTC0a0ef2d2293786e6cdfbeede5cc29bbd686b0b40`
- **Built for**: RustChain Bounty Program

## 📜 License

MIT License - Created for RustChain Bounty #686
