# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js-based blockchain counter application that connects to an Ethereum smart contract via MetaMask. The app allows users to increment, decrement, and reset a counter value stored on the Sepolia testnet.

## Development Commands

```bash
# Start development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Architecture

### Tech Stack
- **Framework**: Next.js 16.0.0 with App Router
- **UI**: React 19.2.0 with TypeScript
- **Styling**: Tailwind CSS v4 with PostCSS
- **Blockchain**: ethers.js v6 for smart contract interaction
- **Network**: Ethereum Sepolia testnet

### Directory Structure
- `src/app/` - Next.js App Router pages and layouts
  - `page.tsx` - Home page with counter UI
  - `layout.tsx` - Root layout with Geist font configuration
  - `globals.css` - Global styles and Tailwind configuration
- `src/components/` - React components
  - `CounterApp.tsx` - Main counter component with wallet connection logic
- `src/lib/` - Business logic and utilities
  - `contract.ts` - CounterContractService class that handles all smart contract interactions
  - `Counter.json` - Smart contract ABI
  - `constantx.js` - Contract address configuration (note: file is named `constantx.js` not `constants.ts`)

### Smart Contract Integration

The app interacts with a deployed Counter smart contract on Sepolia testnet:
- Contract address: Stored in `src/lib/constantx.js` as `contractAddress`
- ABI: Defined in `src/lib/Counter.json`

**CounterContractService** (`src/lib/contract.ts`) provides:
- `connect()` - Connects to MetaMask and initializes contract
- `getCounter()` - Reads current counter value
- `incrementCounter()` - Increases counter by 1 (blockchain transaction)
- `decrementCounter()` - Decreases counter by 1 (blockchain transaction)
- `resetCounter()` - Resets counter to 0 (blockchain transaction)
- `getOwner()` - Returns contract owner address
- `getWalletAddress()` - Returns connected wallet address

All state-changing operations (increment, decrement, reset) create blockchain transactions that must be confirmed via MetaMask.

### Component Architecture

**CounterApp** (`src/components/CounterApp.tsx`):
- Client-side component (uses `'use client'` directive)
- Manages wallet connection state
- Handles loading states and error messages
- Displays counter value, wallet address, and contract owner
- All blockchain interactions go through the singleton `counterService`

### TypeScript Configuration

Path alias configured in `tsconfig.json`:
- `@/*` maps to `./src/*`

## Important Notes

- The constants file is named `constantx.js` (not `constants.ts` or `constants.js`) - import from `./constantx` when needed
- All contract methods that modify state return transactions that need to be awaited with `.wait()`
- The app requires MetaMask browser extension and Sepolia testnet connection
- Error messages are displayed in Korean (한국어)
- Uses bigint for counter values to handle large numbers from smart contract
