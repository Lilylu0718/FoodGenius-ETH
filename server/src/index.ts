// server/src/index.ts
import express from 'express'
import cors from 'cors'
import { z } from 'zod'
import { ABI, CORS_ORIGIN, PORT, provider, wallet, CONTRACT_ADDRESS } from './config.js'
import { ethers } from 'ethers'
import { Web3Storage, File } from 'web3.storage'

const app = express()
app.use(express.json({ limit: '1mb' }))
app.use(cors({ origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN }))

const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet)

const bodySchema = z.object({
  userAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  recipeId: z.string().min(1).max(128),
  contentHash: z.string().regex(/^0x[a-f0-9]{64}$/i),
  rating: z.number().int().min(0).max(5),
  ipfsCid: z.string().optional().default('')
})

function getWeb3Storage() {
  const token = process.env.WEB3_STORAGE_TOKEN
  if (!token) return null
  return new Web3Storage({ token })
}

app.get('/health', (_req, res) => res.json({ ok: true }))

app.post('/attest', async (req, res) => {
  try {
    const body = bodySchema.parse(req.body)

    // Optionally pin a minimal metadata JSON to IPFS and use the CID
    let cid = body.ipfsCid || ''
    if (!cid) {
      const client = getWeb3Storage()
      if (client) {
        const metadata = new File([JSON.stringify({
          recipeId: body.recipeId,
          contentHash: body.contentHash,
          rating: body.rating
        })], 'metadata.json', { type: 'application/json' })
        cid = await client.put([metadata], { wrapWithDirectory: false })
      }
    }

    const tx = await contract.attestAs(body.userAddress, body.recipeId, body.contentHash, body.rating, cid)
    const receipt = await tx.wait()
    res.json({ txHash: receipt?.hash || tx.hash, ipfsCid: cid })
  } catch (e: any) {
    console.error(e)
    res.status(400).send(e?.message || 'bad request')
  }
})

app.get('/events', async (req, res) => {
  try {
    const user = (req.query.user as string | undefined) || undefined
    const iface = new ethers.Interface(ABI)
    // Fetch past events (last ~10k blocks default); tweak for production.
    const latest = await provider.getBlockNumber()
    const fromBlock = Math.max(0, latest - 20000)
    const filter = {
      address: CONTRACT_ADDRESS,
      fromBlock,
      toBlock: 'latest'
    } as any
    const logs = await provider.getLogs(filter)
    const decoded = logs
      .map(l => {
        try {
          const parsed = iface.parseLog(l)
          if (parsed?.name !== 'RecipeCooked') return null
          const [attester, userAddr, recipeId, contentHash, rating, ipfsCid, timestamp] = parsed.args as any[]
          if (user && userAddr.toLowerCase() !== user.toLowerCase()) return null
          return {
            blockNumber: l.blockNumber,
            txHash: l.transactionHash,
            attester,
            user: userAddr,
            recipeId,
            contentHash,
            rating: Number(rating),
            ipfsCid,
            timestamp: Number(timestamp)
          }
        } catch { return null }
      })
      .filter(Boolean)
      .slice(-50) // keep it light
    res.json({ events: decoded })
  } catch (e: any) {
    console.error(e)
    res.status(400).send(e?.message || 'bad request')
  }
})

app.listen(PORT, () => {
  console.log(`Relay server listening on :${PORT}`)
})
