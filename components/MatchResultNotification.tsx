import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { ref, get, update } from 'firebase/database'
import { db } from '@/app/_layout'

const MatchResultNotification = ({ message, onClose, gameId }) => {
  const [gameStats, setGameStats] = useState(null)

  useEffect(() => {
    const fetchGameStats = async () => {
      const gameRef = ref(db, `games/${gameId}`)
      const snapshot = await get(gameRef)
      if (snapshot.exists()) {
        const gameData = snapshot.val()

        // Oblicz najlepszy leg dla każdego gracza (tylko wygrane legi)
        const bestLeg = gameData.players.map((player, index) => {
          const playerLegs = gameData.throwsHistory[index]
          const wonLegs = gameData.legs[index]
          const wonLegsThrows = playerLegs.slice(0, wonLegs)
          return wonLegsThrows.length > 0 ? Math.min(...wonLegsThrows) : '-'
        })

        // Znajdź najwyższy checkout dla każdego gracza
        const highestCheckouts = gameData.checkouts.map((playerCheckouts) =>
          playerCheckouts.length > 0 ? Math.max(...playerCheckouts) : 0,
        )

        // Znajdź najwyższy checkout w całej grze
        const overallHighestCheckout = Math.max(...highestCheckouts)

        setGameStats({
          averages: gameData.averages,
          bestLeg,
          highestCheckouts,
          overallHighestCheckout,
          players: gameData.players,
        })
      }
    }

    fetchGameStats()
  }, [gameId])

  const handleGoHome = () => {
    onClose()
    const gameRef = ref(db, `games/${gameId}`)
    update(gameRef, { gameJustEnded: false })
    router.replace('/home')
  }

  if (!gameStats) {
    return null // lub jakiś komponent ładowania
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
                Najlepszy leg: {gameStats.bestLeg[index]} rzutów
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleGoHome}>
          <Text style={styles.buttonText}>Powrót do strony głównej</Text>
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
