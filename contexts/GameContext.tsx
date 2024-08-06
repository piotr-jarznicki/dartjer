import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  getDatabase,
  ref,
  set,
  onValue,
  push,
  serverTimestamp,
} from 'firebase/database'
import { getAuth } from 'firebase/auth'
import { useUserData } from '@/hooks/useUserData'
import { db } from '@/app/_layout'

interface Player {
  id: string
  name: string
  // Add other player properties as needed
}

interface Game {
  id: string
  players: { [key: string]: Player }
  // Add other game properties as needed
}

interface GameContextType {
  game: Game | null
  joinGame: (gameId: string) => Promise<void>
  leaveGame: () => Promise<void>
}

const GameContext = createContext<GameContextType | undefined>(undefined)

export const useGame = () => {
  const context = useContext(GameContext)
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}

interface GameProviderProps {
  children: React.ReactNode
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const { userData, loading } = useUserData()
  const [game, setGame] = useState<Game | null>({ players: [] })
  const [gameJustEnded, setGameJustEnded] = useState(false)

  const invitePlayer = (player) => {
    setGame({
      ...game,
      players: [...game.players, { id: player.id, nickname: player.nickname }],
    })
  }

  const removePlayer = (playerId) => {
    setGame({
      ...game,
      players: game.players.filter((player) => player.id !== playerId),
    })
  }

  const createGame = async (gameData: Partial<Game>) => {
    try {
      // Sprawdź, czy użytkownik jest zalogowany
      if (!userData) {
        throw new Error('Użytkownik nie jest zalogowany')
      }

      // Utwórz referencję do kolekcji gier
      const gameRef = ref(db, 'games')
      const newGameRef = push(gameRef)

      // Sprawdź, czy udało się utworzyć nową referencję
      if (!newGameRef.key) {
        throw new Error('Nie udało się utworzyć nowej gry')
      }

      const newGameKey = newGameRef.key

      // Przygotuj dane nowej gry
      const newGame: Game = {
        id: newGameKey,
        creatorId: userData.id,
        players: [game?.players[0], game?.players[1]],
        createdAt: serverTimestamp(),
        started: false,
        finished: false,
        invitation: 'not-seen',
        ...gameData,
      }

      // Zapisz nową grę w bazie danych
      await set(newGameRef, newGame)

      // Zaktualizuj stan lokalny
      setGame(newGame)

      return newGameKey
    } catch (error) {
      // Obsłuż błędy
      if (error instanceof Error) {
        console.error('Błąd podczas tworzenia gry:', error.message)
        // Możesz tutaj dodać kod do wyświetlenia komunikatu o błędzie użytkownikowi
      } else {
        console.error('Wystąpił nieznany błąd podczas tworzenia gry')
      }
      throw error // Przekaż błąd dalej, aby mógł być obsłużony przez komponent wywołujący
    }
  }

  useEffect(() => {
    if (loading || !userData) return

    setGame({ players: [{ ...userData }] })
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
