// utils/onchain.ts
import { keccak_256 } from 'js-sha3'

export type AttestationInput = {
  userAddress: string
  recipeId: string
  recipeJson: any
  rating: number // 0-5
  ipfsCid?: string
}

export function keccakRecipe(json: any): `0x${string}` {
  const s = typeof json === 'string' ? json : JSON.stringify(json)
  const hex = keccak_256(s)
  return ('0x' + hex) as `0x${string}`
}

const RELAY_URL = process.env.EXPO_PUBLIC_RELAY_URL || ''

export async function postAttestation(input: AttestationInput) {
  if (!RELAY_URL) throw new Error('Missing EXPO_PUBLIC_RELAY_URL')
  const contentHash = keccakRecipe(input.recipeJson)
  const res = await fetch(`${RELAY_URL}/attest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userAddress: input.userAddress,
      recipeId: input.recipeId,
      contentHash,
      rating: input.rating,
      ipfsCid: input.ipfsCid || ''
    })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json() as Promise<{ txHash: string }>
}

export async function fetchEvents(userAddress: string) {
  if (!RELAY_URL) throw new Error('Missing EXPO_PUBLIC_RELAY_URL')
  const url = new URL(`${RELAY_URL}/events`)
  if (userAddress) url.searchParams.set('user', userAddress)
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(await res.text())
  return res.json() as Promise<{ events: any[] }>
}
