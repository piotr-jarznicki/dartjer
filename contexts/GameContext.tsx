import React, { createContext, useContext, useState, useEffect } from 'react'
import { ref, set, push, serverTimestamp } from 'firebase/database'
import { useUserData } from '@/hooks/useUserData'
import { Game, Player } from '@/types'
import { db } from '@/services/firebase/config'

interface GameContextType {
  game: StepOneGame | null
  invitePlayer: (player: Player) => void
  removePlayer: (playerId: string) => void
  createGame: (gameData: Partial<Game>) => Promise<string>
  gameJustEnded: boolean
  setGameJustEnded: (value: boolean) => void
}

export interface UserDataHookResult {
  userData: Player | null
  loading: boolean
}

export interface GameCreationError extends Error {
  code?: string
}

export interface GameProviderProps {
  children: React.ReactNode
}

interface StepOneGame {
  id: string
  creatorId: string
  players: Player[]
  createdAt: any
  started: boolean
  finished: boolean
  invitation: string
}

const GameContext = createContext<GameContextType | undefined>(undefined)

export const useGame = (): GameContextType => {
  const context = useContext(GameContext)
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}
export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const { userData, loading } = useUserData() as UserDataHookResult
  const [game, setGame] = useState<StepOneGame | null>({
    id: '',
    creatorId: '',
    players: [],
    createdAt: null,
    started: false,
    finished: false,
    invitation: 'not-seen',
  })
  const [gameJustEnded, setGameJustEnded] = useState<boolean>(false)

  const invitePlayer = (player: Player) => {
    if (game) {
      setGame({
        ...game,
        players: [
          ...game.players,
          { id: player.id, nickname: player.nickname },
        ],
      })
    }
  }

  const removePlayer = (playerId: string) => {
    if (game) {
      setGame({
        ...game,
        players: game.players.filter((player) => player.id !== playerId),
      })
    }
  }

  const createGame = async (gameData: Partial<Game>): Promise<string> => {
    try {
      if (!userData) {
        throw new Error('Użytkownik nie jest zalogowany')
      }

      const gameRef = ref(db, 'games')
      const newGameRef = push(gameRef)

      if (!newGameRef.key) {
        throw new Error('Nie udało się utworzyć nowej gry')
      }

      const newGameKey = newGameRef.key

      const newGame: StepOneGame = {
        id: newGameKey,
        creatorId: userData.id,
        players: game?.players ?? [],
        createdAt: serverTimestamp(),
        started: false,
        finished: false,
        invitation: 'not-seen',
        ...gameData,
      }

      await set(newGameRef, newGame)

      setGame(newGame)

      return newGameKey
    } catch (error) {
      console.error('Błąd podczas tworzenia gry:', error)
      throw error as GameCreationError
    }
  }

  useEffect(() => {
    if (loading || !userData) return

    // @ts-ignore
    setGame((prevGame) => ({
      ...prevGame,
      players: [{ ...userData }],
    }))
  }, [loading, userData])

  return (
    <GameContext.Provider
      value={{
        game,
        invitePlayer,
        removePlayer,
        createGame,
        gameJustEnded,
        setGameJustEnded,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}
