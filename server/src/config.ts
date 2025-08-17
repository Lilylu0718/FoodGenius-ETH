// server/src/config.ts
import 'dotenv/config'
import { ethers } from 'ethers'

export const RPC_URL = process.env.RPC_URL!
export const PRIVATE_KEY = process.env.PRIVATE_KEY!
export const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS!
export const PORT = Number(process.env.PORT || 8787)
export const CORS_ORIGIN = process.env.CORS_ORIGIN || '*'

if (!RPC_URL) throw new Error('Missing RPC_URL')
if (!PRIVATE_KEY) throw new Error('Missing PRIVATE_KEY')
if (!CONTRACT_ADDRESS) throw new Error('Missing CONTRACT_ADDRESS')

export const provider = new ethers.JsonRpcProvider(RPC_URL)
export const wallet = new ethers.Wallet(PRIVATE_KEY, provider)

// Minimal ABI (only what we use)
export const ABI = [
  'event RecipeCooked(address indexed attester,address indexed user,string recipeId,bytes32 contentHash,uint8 rating,string ipfsCid,uint256 timestamp)',
  'function owner() view returns (address)',
  'function attestAs(address user,string recipeId,bytes32 contentHash,uint8 rating,string ipfsCid) external',
]
