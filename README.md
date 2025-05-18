# Cashu Donations App

A simple web application that allows users to receive Donations using the [Cashu](https://cashu.space/) ecash protocol. Built with Vite, TypeScript, and vanilla JavaScript.

## Features

- **User Registration**: Register your Nostr public key to receive Donations
- **Create Donation Links**: Generate unique payment links and QR codes
- **Receive Payments**: Accept Cashu tokens as Donations
- **Payment History**: View your received Donations

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## How It Works

1. **Registration**: Enter your Nostr public key (npub...) on the home page
2. **Create a donation link**: Specify an amount in satoshis
3. **Share your link**: Send the generated link or QR code to potential donors
4. **Receive payments**: When someone visits your link, they can paste a Cashu token to pay you
5. **View history**: All successful payments are stored in your browser

## Technical Details

- Built with Vite and TypeScript
- Uses the [@cashu/cashu-ts](https://github.com/cashubtc/cashu-ts) library for Cashu operations
- Default testnet mint: https://mint.masterofceremony.cash
- All data is stored locally in your browser (localStorage)
- No server-side component required

## Development

This project uses:
- TypeScript for type safety
- ESLint for code quality
- Vite for fast development and optimized builds
- QR code generation for sharing payment links
```
