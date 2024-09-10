import { Stack } from 'expo-router'
import { GameProvider } from '@/contexts/GameContext'
import React from 'react'

export default function GameLayout() {
  return (
    <GameProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name='index' />
        <Stack.Screen name='gameScreen/[id]' />
        <Stack.Screen name='gameScreen/singleScreen/[id]' />
        <Stack.Screen name='invitation' />
      </Stack>
    </GameProvider>
  )
}
