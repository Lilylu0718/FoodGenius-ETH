# FoodGenius — AI Recipes × On‑Chain Proof (ETH Hackathon Edition)

**Tagline:** *“Cook with intelligence, verify with cryptography.”*  
FoodGenius generates personalized recipes from what’s in your pantry and now **anchors your cooking proofs on Ethereum (Sepolia)**. Users can publish a signed evidence trail (hash of the recipe JSON and optional IPFS CID) so communities can verify provenance, reputation, and contributions.

---

## ✨ What’s new (ETH upgrade)
- **On‑chain attestations**: Emits `RecipeCooked` events from the smart contract, logging `keccak256(recipeJSON)`, rating, and optional IPFS CID.
- **Two modes**: 
  - `attestSelf` — future‑proof for direct wallet flows.
  - `attestAs` — hackathon‑friendly relay (server is contract owner).
- **IPFS optional**: If a `WEB3_STORAGE_TOKEN` is present, metadata is pinned automatically; otherwise, only the hash is stored on-chain.
- **Expo screen `/onchain`**: Paste/confirm the recipe JSON, compute the hash locally, publish, and view the latest events.

---

## 🧱 Architecture

```
[Expo App] ── keccak256(JSON) ─► [Express Relay] ──► [RecipeProof.sol on Sepolia]
    │                                  │
    └────────── fetch events ◄─────────┘
                          (optional) ─► [IPFS via Web3.Storage]
```

- **Data integrity** = Off‑chain JSON + Keccak‑256 hash stored in contract event.
- **Discoverability** = Any indexer can reconstruct proofs by matching hash ↔ metadata.
- **Upgradability** = Events avoid heavy storage; you can later move to EAS/NFTs without breaking history.

---

## 🧩 Repo layout (delta)
This ETH overlay is delivered as a drop‑in folder: **`FoodGenius-eth-overlay`**  
Key files you’ll merge into the existing project:

- `app/onchain.tsx` – new screen for publishing and viewing attestations.
- `utils/onchain.ts` – hash + client helpers.
- `server/` – Node relay with `/attest` and `/events`.
- `contracts/` – `RecipeProof.sol` + Hardhat deploy script.

> The original FoodGenius code (Expo + AI recipe generation) remains unchanged.

---

## 🚀 Setup & Run

### 1) Deploy the contract
**Remix (fastest)**
1. Open Remix → paste `contracts/RecipeProof.sol` (compiler 0.8.20, optimize 200).
2. Deploy to **Sepolia**.
3. Copy the address as `CONTRACT_ADDRESS` for the relay.

**Hardhat (optional)**
```bash
cd contracts/hardhat
cp .env.example .env   # fill SEPOLIA_RPC_URL + PRIVATE_KEY
npm i
npx hardhat compile
npx hardhat run scripts/deploy.ts --network sepolia
```

### 2) Start the relay
```bash
cd server
cp .env.example .env
# Fill: RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS, (optional) WEB3_STORAGE_TOKEN
npm i
npm run dev   # listens on :8787 by default
```

### 3) Wire the Expo app
- Copy `app/onchain.tsx` and `utils/onchain.ts` into your Expo project.
- Expose the relay URL to the client:
  - `EXPO_PUBLIC_RELAY_URL=http://<your-ip>:8787`
  - Optionally: `EXPO_PUBLIC_ETHERSCAN_TX_BASE=https://sepolia.etherscan.io/tx/`
- With Expo Router, open `/onchain` or link to it from your tabs/profile page.

---

## 🧪 Demo flow (2 minutes)
1. Generate a recipe in FoodGenius as usual (AI side unchanged).
2. Go to `/onchain`, paste/confirm the JSON (already prefilled example available).
3. Choose rating → **Publish on‑chain**.
4. Get **tx hash** + **Etherscan** link; refresh events to see recent proofs.

---

## 🛠️ Tech Stack
- **Mobile**: Expo (React Native), Expo Router
- **AI**: OpenAI API (unchanged from original)
- **Crypto**: Solidity (0.8.20), Sepolia, ethers v6
- **Relay**: Node + Express + Zod validation + CORS
- **Storage**: Events on Ethereum; optional IPFS via Web3.Storage
- **Build**: Hardhat (optional deploy)

---

## 🔐 Security & Privacy
- The relay account is **contract owner**; only it can call `attestAs`. You can rotate `owner` via `transferOwnership`.
- Users keep recipe JSON off-chain (privacy); only **hash** (and optional IPFS CID) is on-chain.
- The server validates inputs (Zod), rate limits are recommended (add e.g. `express-rate-limit`).

---

## 🧭 Roadmap (post‑hackathon)
- **WalletConnect** in Expo → call `attestSelf` from the device.
- **EAS** schema for richer attestations and queryability.
- **Reputation badges / NFT mints** for milestones (first 10 recipes, 5‑star chefs).
- **ZK privacy layer** (Semaphore‑style) to prove contributions without revealing identity.
- **On‑chain incentives** (tips, splits or streaming payments via Superfluid).

---

## 📄 License
MIT for the overlay; keep original FoodGenius license as is.
