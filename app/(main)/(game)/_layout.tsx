import { Stack } from 'expo-router'
import { GameProvider } from '@/contexts/GameContext'
import React from 'react'

export default function GameLayout() {
  return (
    <GameProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name='index' />
        <Stack.Screen name='invitation' />
      </Stack>
    </GameProvider>
  )
}
