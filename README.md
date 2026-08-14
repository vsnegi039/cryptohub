# CryptoHub

A mini decentralized wallet & token platform — connect a wallet, send native ETH, manage the
JUNIOR (JNR) ERC-20 token, and mint/transfer ERC-721 NFTs on Sepolia.

## Prerequisites

- **Node.js 18+** and npm
- **MetaMask** browser extension
- **Sepolia test ETH** — get some from a faucet (Alchemy, Infura, sepoliafaucet.com, etc.)
- **Etherscan API key** (free, from etherscan.io) — only required for the Transactions page

## Setup

1. Install frontend dependencies:

   ```bash
   npm install --prefix frontend
   ```

2. Create the environment file:

   ```bash
   cp frontend/.env.local.example frontend/.env.local
   ```

3. Deploy the contracts and fill in `frontend/.env.local`:

   ```env
   NEXT_PUBLIC_JUNIOR_TOKEN_ADDRESS=0x...
   NEXT_PUBLIC_NFT_ADDRESS=0x...
   NEXT_PUBLIC_ETHERSCAN_API_KEY=your_key
   ```

   The Solidity sources are `contracts/tokens/JuniorToken.sol` and `contracts/nft/CryptoHubNFT.sol`.
   There is no build tooling — deploy them from Remix and paste the deployed addresses into the
   env file. Skip this step if you already have deployed addresses.

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000, connect MetaMask (Sepolia network), and use the app.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_JUNIOR_TOKEN_ADDRESS` | Yes | Deployed JUNIOR (JNR) token address |
| `NEXT_PUBLIC_NFT_ADDRESS` | Yes | Deployed NFT contract address |
| `NEXT_PUBLIC_ETHERSCAN_API_KEY` | For Transactions | Etherscan API key for real on-chain history |
| `NEXT_PUBLIC_SEPOLIA_RPC_URL` | No | Custom Sepolia RPC (defaults to public endpoint) |
