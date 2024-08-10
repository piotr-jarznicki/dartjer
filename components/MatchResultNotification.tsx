import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { ref, get } from 'firebase/database'
import { Game, Player } from '@/types'
import { db } from '@/services/firebase/config'
import { updateUserStatus } from '@/helpers/updateUserStatus'
import { router } from 'expo-router'

interface MatchResultNotificationProps {
  message: string
  onClose: () => void
  gameId: string
}

interface GameStats {
  averages: number[]
  bestLeg: (number | string)[]
  players: Player[]
}

type GameStatsState = GameStats | null

const MatchResultNotification = ({
  message,
  onClose,
  gameId,
}: MatchResultNotificationProps) => {
  const [gameStats, setGameStats] = useState<GameStatsState | null>(null)
  const [gameData, setGameData] = useState<Game | null>(null)
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    const fetchGameStats = async () => {
      const gameRef = ref(db, `games/${gameId}`)
      const snapshot = await get(gameRef)
      if (snapshot.exists()) {
        const gameData = snapshot.val() as Game | null

        if (!gameData) {
          return
        }
        setGameData(gameData)

        const bestLeg = gameData.players.map((_, index) => {
          const playerLegs = gameData.throwsHistory[index]
          const wonLegs = gameData.legs[index]
          const wonLegsThrows = playerLegs.slice(0, wonLegs)
          return wonLegsThrows.length > 0 ? Math.min(...wonLegsThrows) : '-'
        })

        setGameStats({
          averages: gameData.averages,
          bestLeg,
          players: gameData.players,
        })
      }
    }

    fetchGameStats()
  }, [gameId])

  const handleGoHome = async () => {
    setLoading(true)
    for (const player of gameData!.players) {
      await updateUserStatus(player.id, {
        currentGameId: null,
        lastFinishedGameId: null,
        hasNewInvitation: false,
        gameId: null,
      })
    }
    setLoading(false)
    router.navigate('/(main)/home')
    onClose()
  }

  if (!gameStats) {
    return null
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.message}>{message}</Text>
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Statystyki meczu:</Text>
          {gameStats.players.map((player, index) => (
            <View key={index} style={styles.playerStats}>
              <Text style={styles.playerName}>{player.nickname}:</Text>
              <Text style={styles.statItem}>
                Średnia: {gameStats.averages[index].toFixed(2)}
              </Text>
              <Text style={styles.statItem}>
                Najlepszy leg: {gameStats.bestLeg[index] || 'Brak'} rzutów
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleGoHome}>
          <Text style={styles.buttonText}>
            {loading ? 'Kończę grę...' : 'Powrót do strony głównej'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#1E1E1E',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: '90%',
    maxWidth: 400,
  },
  message: {
    color: '#FFF',
    fontSize: 18,
    fontFamily: 'Inter-Medium',
    textAlign: 'center',
    marginBottom: 20,
  },
  statsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  statsTitle: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    marginBottom: 10,
  },
  playerStats: {
    marginBottom: 10,
  },
  playerName: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  statItem: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  button: {
    backgroundColor: '#15BE77',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
})

export default MatchResultNotification
