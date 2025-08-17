// app/onchain.tsx
import React, { useMemo, useState } from 'react'
import { View, Text, TextInput, Pressable, ScrollView, Alert, ActivityIndicator, Linking } from 'react-native'
import Constants from 'expo-constants'
import { postAttestation, fetchEvents, keccakRecipe } from '../utils/onchain'

const etherscanBase = (Constants.expoConfig?.extra?.etherscanTxBase ||
  process.env.EXPO_PUBLIC_ETHERSCAN_TX_BASE ||
  'https://sepolia.etherscan.io/tx/') as string

export default function OnChainScreen() {
  const [userAddress, setUserAddress] = useState('0xYourAddress')
  const [recipeId, setRecipeId] = useState('recipe-001')
  const [rating, setRating] = useState(5)
  const [recipeJson, setRecipeJson] = useState(JSON.stringify({
    title: 'Tomato Egg Stir-fry',
    ingredients: ['tomato', 'egg', 'salt', 'oil'],
    steps: ['beat eggs', 'stir-fry tomatoes', 'combine', 'season']
  }, null, 2))

  const hash = useMemo(() => keccakRecipe(recipeJson), [recipeJson])
  const [loading, setLoading] = useState(false)
  const [events, setEvents] = useState<any[]>([])

  async function onPublish() {
    setLoading(true)
    try {
      const tx = await postAttestation({
        userAddress,
        recipeId,
        recipeJson: JSON.parse(recipeJson),
        rating
      })
      Alert.alert('On-chain!', `Tx: ${tx.txHash}`, [
        { text: 'View on Etherscan', onPress: () => Linking.openURL(etherscanBase + tx.txHash) },
        { text: 'OK' }
      ])
    } catch (e: any) {
      Alert.alert('Error', e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  async function onRefresh() {
    try {
      const { events } = await fetchEvents(userAddress)
      setEvents(events)
    } catch (e: any) {
      Alert.alert('Error', e.message || String(e))
    }
  }

  return (
    <ScrollView style={{ padding: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 12 }}>FoodGenius On‑Chain</Text>
      <Text style={{ opacity: 0.7, marginBottom: 16 }}>
        Publish a proof that you cooked a recipe. Data is hashed (keccak256) and logged on Sepolia.
      </Text>

      <Text style={{ fontWeight: '600', marginTop: 8 }}>Your Address</Text>
      <TextInput value={userAddress} onChangeText={setUserAddress} placeholder='0x...' style={styles.input} autoCapitalize='none' />

      <Text style={{ fontWeight: '600', marginTop: 8 }}>Recipe ID</Text>
      <TextInput value={recipeId} onChangeText={setRecipeId} placeholder='recipe-001' style={styles.input} />

      <Text style={{ fontWeight: '600', marginTop: 8 }}>Rating (0-5)</Text>
      <TextInput value={String(rating)} onChangeText={(t)=>setRating(Number(t)||0)} keyboardType='number-pad' style={styles.input} />

      <Text style={{ fontWeight: '600', marginTop: 8 }}>Recipe JSON</Text>
      <TextInput
        value={recipeJson}
        onChangeText={setRecipeJson}
        placeholder='{}'
        multiline
        style={[styles.input, { minHeight: 160, fontFamily: 'Courier' }]}
        autoCapitalize='none'
      />

      <Text style={{ marginTop: 8 }}>Keccak256 Hash:</Text>
      <Text selectable style={{ fontFamily: 'Courier' }}>{hash}</Text>

      <Pressable onPress={onPublish} style={styles.button} disabled={loading}>
        {loading ? <ActivityIndicator /> : <Text style={{ color: 'white', fontWeight: '700' }}>Publish on‑chain (Sepolia)</Text>}
      </Pressable>

      <Pressable onPress={onRefresh} style={[styles.button, { backgroundColor: '#eee', marginTop: 8 }]}>
        <Text style={{ color: '#111', fontWeight: '700' }}>Refresh my on‑chain events</Text>
      </Pressable>

      {events.map((e, i) => (
        <View key={i} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
          <Text style={{ fontFamily: 'Courier' }}>{JSON.stringify(e)}</Text>
        </View>
      ))}
    </ScrollView>
  )
}

const styles = {
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginTop: 6 },
  button: { backgroundColor: '#111', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 16 }
} as const
