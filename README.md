# Crypto Scanner PRO — iPhone PWA

A small installable web app for viewing public BNB Smart Chain wallet addresses found in recent blocks.

## Publish on GitHub Pages
1. Upload all files and folders from this ZIP to the root of your repository.
2. On GitHub open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch **main**, folder **/(root)**, then **Save**.
5. Wait for GitHub Pages to publish. The site URL will be shown in Settings → Pages.
6. Open that HTTPS URL in Safari on iPhone, tap **Share → Add to Home Screen**.

## What it does
- Reads the latest BNB Smart Chain blocks and collects public sender/recipient addresses.
- Checks native BNB balance and the BSC USDT contract balance.
- Repeats every 30 seconds while the app page remains open.

## Important limitations
- This is not a directory of every wallet. It only discovers addresses appearing in blocks scanned after the app starts.
- iOS may suspend browser tabs; scanning is not guaranteed while the app is closed or in the background.
- This demo checks BNB and one USDT contract only, not every BEP-20 token.
- Public RPC endpoints can rate-limit or become unavailable.
- The app never asks for or stores private keys or seed phrases.
- This is a client-side prototype, not a continuously running backend service.
