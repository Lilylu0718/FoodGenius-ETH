# Contracts for FoodGenius On‑Chain

## Option A: Remix (easiest)

1. Open https://remix.ethereum.org
2. Create a file `RecipeProof.sol` and paste the contents from this repo.
3. Set compiler to **0.8.20**, enable optimization (200).
4. Deploy to **Sepolia** using your wallet.
5. Copy the deployed address into your server `.env` as `CONTRACT_ADDRESS`.

## Option B: Hardhat (included)

```
cd contracts/hardhat
cp .env.example .env      # fill SEPOLIA_RPC_URL + PRIVATE_KEY
npm install
npx hardhat compile
npx hardhat run scripts/deploy.ts --network sepolia
```
