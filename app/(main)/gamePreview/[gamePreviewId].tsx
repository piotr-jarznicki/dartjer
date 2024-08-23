import React, { useEffect, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Animated,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useGameData } from '@/hooks/useGameData'
import { convertTimestampToPolishDate } from '@/helpers/convertToPolishTime'

const getScoreColor = (score: number) => {
  if (score >= 140) return '#FEAD1D'
  if (score >= 100) return '#53E88B'
  return '#e0e0e0'
}

const getHighestCheckout = (playerThrows: any) => {
  let highestCheckout = 0
  // @ts-ignore
  Object.values(playerThrows).forEach((leg: any[]) => {
    const lastThrow = leg[leg.length - 1]
    if (
      lastThrow &&
      lastThrow.finalThrow &&
      lastThrow.score > highestCheckout
    ) {
      highestCheckout = lastThrow.score
    }
  })
  return highestCheckout
}

interface FlamingTextProps {
  children: React.ReactNode
}

const FlamingText = ({ children }: FlamingTextProps) => {
  const fadeAnim = useRef(new Animated.Value(0.3)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ).start()
  }, [fadeAnim])

  return (
    <Animated.Text
      style={[
        styles.flamingText,
        {
          opacity: fadeAnim,
        },
      ]}
    >
      {children}
    </Animated.Text>
  )
}

export default function GamePreviewScreen() {
  const { gamePreviewId } = useLocalSearchParams()
  const { gameData, loading, error } = useGameData(gamePreviewId as string)

  if (loading) {
    return <ActivityIndicator size='large' color='#ffffff' />
  }

  if (error) {
    return <Text style={styles.errorText}>Błąd: {error.message}</Text>
  }

  if (!gameData) {
    return <Text style={styles.errorText}>Nie znaleziono danych gry.</Text>
  }

  const highestCheckouts = gameData.players.map((player) =>
    getHighestCheckout(gameData.throwHistory[player.id]),
  )

  const renderScore = (score: number) => {
    if (score === 180) {
      return <FlamingText>{score}</FlamingText>
    }
    return (
      <Text style={[styles.tableCell, { color: getScoreColor(score) }]}>
        {score}
      </Text>
    )
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>&#8592; Wróć</Text>
      </TouchableOpacity>
      <ScrollView>
        <Text style={styles.title}>Podgląd Gry</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gracze</Text>
          {gameData.players.map((player, index) => (
            <Text key={player.id} style={styles.text}>
              Gracz {index + 1}:{' '}
              <Text style={styles.highlight}>{player.nickname}</Text>
            </Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Szczegóły Gry</Text>
          <Text style={styles.text}>
            Wynik początkowy:{' '}
            <Text style={styles.highlight}>{gameData.startingScore}</Text>
          </Text>
          <Text style={styles.text}>
            Długość gry:{' '}
            <Text style={styles.highlight}>{gameData.gameLength} legów</Text>
          </Text>
          <Text style={styles.text}>
            Data rozpoczęcia:{' '}
            <Text style={styles.highlight}>
              {convertTimestampToPolishDate(gameData.createdAt as number, true)}
            </Text>
          </Text>
          <Text style={styles.text}>
            Data zakończenia:{' '}
            <Text style={styles.highlight}>
              {convertTimestampToPolishDate(
                gameData.finishedAt as number,
                true,
              )}
            </Text>
          </Text>
          {gameData.winner && (
            <Text style={styles.text}>
              Zwycięzca:{' '}
              <Text style={styles.highlight}>{gameData.winner.nickname}</Text>
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wyniki Końcowe</Text>
          {gameData.players.map((player, index) => (
            <Text key={player.id} style={styles.text}>
              {player.nickname}: Legi:{' '}
              <Text style={styles.highlight}>{gameData.legs[index]}</Text>,
              Najwyższy Checkout:{' '}
              <Text style={styles.highlight}>
                {highestCheckouts[index] || 'Brak'}
              </Text>
              , Średnia:{' '}
              <Text style={styles.highlight}>
                {gameData.averages[index].toFixed(2)}
              </Text>
            </Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historia Rzutów</Text>
          {gameData.players.map((player) => (
            <View key={player.id} style={styles.playerThrows}>
              <Text style={styles.playerName}>Rzuty {player.nickname}:</Text>
              {Object.entries(gameData.throwHistory[player.id] || {}).map(
                ([leg, throws]) => (
                  <View key={leg} style={styles.legThrows}>
                    <Text style={styles.legTitle}>Leg {parseInt(leg) + 1}</Text>
                    <View style={styles.table}>
                      <View style={styles.tableHeader}>
                        <Text style={styles.tableHeaderCell}>Rzut</Text>
                        <Text style={styles.tableHeaderCell}>Wynik</Text>
                      </View>
                      {throws.map((throwData, index) => {
                        const isLastThrow = index === throws.length - 1
                        const throwNumber =
                          isLastThrow && throwData.finalThrow
                            ? index * 3 + throwData.actualThrows!
                            : (index + 1) * 3

                        return (
                          <View key={index} style={styles.tableRow}>
                            <Text style={styles.tableCell}>{throwNumber}</Text>
                            {renderScore(throwData.score)}
                          </View>
                        )
                      })}
                    </View>
                  </View>
                ),
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#121212',
  },
  backButton: {
    padding: 10,
    marginTop: 40,
    marginLeft: 10,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#ffffff',
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
    backgroundColor: '#1e1e1e',
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#424242',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#ffffff',
  },
  text: {
    color: '#b0b0b0',
    fontSize: 16,
    marginBottom: 5,
  },
  highlight: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  playerThrows: {
    marginBottom: 20,
  },
  playerName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#ffffff',
  },
  legThrows: {
    marginBottom: 15,
  },
  legTitle: {
    fontWeight: 'bold',
    color: '#ffffff',
    fontSize: 16,
    marginBottom: 5,
  },
  table: {
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 5,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#333',
  },
  tableHeaderCell: {
    flex: 1,
    padding: 10,
    color: '#ffffff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  tableCell: {
    flex: 1,
    padding: 10,
    color: '#e0e0e0',
    textAlign: 'center',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
  },
  flamingText: {
    flex: 1,
    padding: 10,
    color: '#FF4500',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
})
