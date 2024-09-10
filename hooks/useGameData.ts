// hooks/useGameData.ts
import { useState, useEffect } from 'react'
import { ref, onValue, off } from 'firebase/database'
import { db } from '@/services/firebase/config'
import { Game } from '@/types'

// Hook for fetching specific game data

export type Player = {
  id: string
  nickname: string
}

export type ThrowData = {
  score: number
  timestamp: number
  finalThrow?: boolean
  actualThrows?: number
}

export type GameData = {
  players: Player[]
  startingScore: number
  gameLength: number
  winner?: {
    id: string
    nickname: string
  }
  endDate?: string
  throwHistory: {
    [playerId: string]: {
      [leg: string]: ThrowData[]
    }
  }
  scores: number[]
  legs: number[]
  averages: number[]
  screenType: 'singleScreen' | 'doubleScreen'
}

export const useGameData = (gameId: string) => {
  const [gameData, setGameData] = useState<Game | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const gameRef = ref(db, `games/${gameId}`)

    const handleData = (snapshot: any) => {
      if (snapshot.exists()) {
        setGameData(snapshot.val())
        setLoading(false)
      } else {
        setError(new Error('Game not found'))
        setLoading(false)
      }
    }

    const handleError = (error: Error) => {
      setError(error)
      setLoading(false)
    }

    onValue(gameRef, handleData, handleError)

    return () => {
      off(gameRef, 'value', handleData)
    }
  }, [gameId])

  return { gameData, loading, error }
}
