import { Alert, SafeAreaView, StyleSheet, Text, View } from 'react-native'
import BackButton from '@/components/BackButton'
import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ref, onValue, update, get, remove } from 'firebase/database'
import NumericKeyboard from '@/components/NumericKeyboard'
import { useAuth } from '@/contexts/AuthContext'
import LegResultNotification from '@/components/LegResultNotification'
import ThrowsPopup from '@/components/ThrowsPopup'
import MatchResultNotification from '@/components/MatchResultNotification'
import { db } from '@/services/firebase/config'

export default function GameScreen() {
  const [gameData, setGameData] = useState(null)
  const { id } = useLocalSearchParams()
  const [currentPlayer, setCurrentPlayer] = useState(null)
  const [scores, setScores] = useState([])
  const [legs, setLegs] = useState([0, 0])
  const [input, setInput] = useState('')
  const [legStarter, setLegStarter] = useState(null)
  const cleanId = id.replace(/[\[\]]/g, '')
  const [notification, setNotification] = useState(null)
  const { user } = useAuth()
  const [throws, setThrows] = useState([0, 0])
  const [averages, setAverages] = useState([0, 0])
  const [totalScores, setTotalScores] = useState([0, 0])
  const [showThrowsPopup, setShowThrowsPopup] = useState(false)
  const [tempGameState, setTempGameState] = useState(null)
  const [throwsHistory, setThrowsHistory] = useState([[], []])
  const [scoresHistory, setScoresHistory] = useState([[], []])
  const [matchEndNotification, setMatchEndNotification] = useState(null)
  const [checkouts, setCheckouts] = useState([[], []])

  useEffect(() => {
    const gameRef = ref(db, `games/${cleanId}`)

    const initializeGame = async () => {
      const snapshot = await get(gameRef)
      if (snapshot.exists()) {
        const data = snapshot.val()
        if (data.legStarter === undefined) {
          const randomStarter = Math.round(Math.random())
          await update(gameRef, {
            legStarter: randomStarter,
            throws: [0, 0],
            totalScores: [0, 0],
            averages: [0, 0],
            throwsHistory: [[], []],
            scoresHistory: [[], []],
            checkouts: [[], []],
          })
          setLegStarter(randomStarter)
          setCurrentPlayer(randomStarter)
          setThrows([0, 0])
          setTotalScores([0, 0])
          setAverages([0, 0])
          setThrowsHistory([[], []])
          setScoresHistory([[], []])
        } else {
          setLegStarter(data.legStarter)
          setCurrentPlayer(
            data.currentPlayer !== undefined
              ? data.currentPlayer
              : data.legStarter,
          )
          setThrows(data.throws || [0, 0])
          setTotalScores(data.totalScores || [0, 0])
          setAverages(data.averages || [0, 0])
          setThrowsHistory(data.throwsHistory || [[], []])
          setScoresHistory(data.scoresHistory || [[], []])
        }
      }
    }

    initializeGame()

    const unsubscribe = onValue(gameRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val()
        setGameData(data)
        setScores(data.scores || [data.startingScore, data.startingScore])
        setLegs(data.legs || [0, 0])
        setLegStarter(data.legStarter)
        setCurrentPlayer(
          data.currentPlayer !== undefined
            ? data.currentPlayer
            : data.legStarter,
        )
        setThrows(data.throws || [0, 0])
        setTotalScores(data.totalScores || [0, 0])
        setAverages(data.averages || [0, 0])
        setThrowsHistory(data.throwsHistory || [[], []])
        setScoresHistory(data.scoresHistory || [[], []])
        setCheckouts(data.checkouts || [[], []])

        if (data.finished) {
          if (data.notification) {
            const { message, forPlayer } = data.notification
            if (forPlayer === user?.uid) {
              setMatchEndNotification(message)
              update(gameRef, { notification: null })
            }
          }
        } else if (data.notification) {
          const { message, forPlayer } = data.notification
          if (forPlayer === user?.uid) {
            setNotification(message)
            update(gameRef, { notification: null })
          }
        }
      }
    })

    return () => unsubscribe()
  }, [id, user?.uid])

  const updateGameState = (newState) => {
    const gameRef = ref(db, `games/${cleanId}`)
    update(gameRef, newState)
  }

  const handleKeyPress = (key) => {
    if (isCurrentUserActive() && input.length < 3) {
      setInput(input + key)
    }
  }

  const handleClear = () => {
    if (isCurrentUserActive()) {
      setInput('')
    }
  }

  const handleSubmit = () => {
    if (!isCurrentUserActive()) {
      Alert.alert('Błąd', 'To nie jest twoja kolej!')
      return
    }

    const score = parseInt(input)
    if (isNaN(score) || score < 0 || score > 180) {
      Alert.alert('Błąd', 'Nieprawidłowy wynik. Wprowadź liczbę od 0 do 180.')
      return
    }

    const newScores = [...scores]
    newScores[currentPlayer] -= score

    let newLegs = [...legs]
    let newCurrentPlayer = 1 - currentPlayer
    let newThrows = [...throws]
    let newTotalScores = [...totalScores]
    let newAverages = [...averages]
    let newThrowsHistory = throwsHistory.map((arr) => [...arr])
    let newScoresHistory = scoresHistory.map((arr) => [...arr])

    if (!newThrowsHistory[0]) newThrowsHistory[0] = []
    if (!newThrowsHistory[1]) newThrowsHistory[1] = []
    if (!newScoresHistory[0]) newScoresHistory[0] = []
    if (!newScoresHistory[1]) newScoresHistory[1] = []

    newThrows[currentPlayer] += 3
    newTotalScores[currentPlayer] += score

    if (newScores[currentPlayer] === 0) {
      setTempGameState({
        newScores,
        newLegs,
        newCurrentPlayer,
        newThrows,
        newTotalScores,
        newAverages,
        newThrowsHistory,
        newScoresHistory,
      })
      setShowThrowsPopup(true)
    } else {
      if (newThrowsHistory[currentPlayer].length <= newLegs[currentPlayer]) {
        newThrowsHistory[currentPlayer].push(3)
        newScoresHistory[currentPlayer].push(score)
      } else {
        newThrowsHistory[currentPlayer][newLegs[currentPlayer]] += 3
        newScoresHistory[currentPlayer][newLegs[currentPlayer]] += score
      }

      const totalThrowsAllLegs = newThrowsHistory[currentPlayer].reduce(
        (a, b) => a + b,
        0,
      )
      const totalScoreAllLegs = newScoresHistory[currentPlayer].reduce(
        (a, b) => a + b,
        0,
      )
      newAverages[currentPlayer] = totalScoreAllLegs / (totalThrowsAllLegs / 3)

      if (newScores[currentPlayer] < 0) {
        Alert.alert('Bust!', 'Przekroczono wynik. Kolej następnego gracza.')
        newScores[currentPlayer] += score
        newThrows[currentPlayer] -= 3
        newTotalScores[currentPlayer] -= score
        newThrowsHistory[currentPlayer][newLegs[currentPlayer]] -= 3
        newScoresHistory[currentPlayer][newLegs[currentPlayer]] -= score
      }

      updateGameState({
        currentPlayer: newCurrentPlayer,
        scores: newScores,
        throws: newThrows,
        totalScores: newTotalScores,
        averages: newAverages,
        throwsHistory: newThrowsHistory,
        scoresHistory: newScoresHistory,
      })
    }

    setInput('')
  }

  const handleThrowsSelection = (selectedThrows) => {
    const {
      newScores,
      newLegs,
      newThrows,
      newTotalScores,
      newAverages,
      newThrowsHistory,
      newScoresHistory,
    } = tempGameState

    const totalThrows = newThrows[currentPlayer] - (3 - selectedThrows)

    if (newThrowsHistory[currentPlayer].length <= newLegs[currentPlayer]) {
      newThrowsHistory[currentPlayer].push(totalThrows)
      newScoresHistory[currentPlayer].push(
        gameData.startingScore - newScores[currentPlayer],
      )
    } else {
      newThrowsHistory[currentPlayer][newLegs[currentPlayer]] = totalThrows
      newScoresHistory[currentPlayer][newLegs[currentPlayer]] =
        gameData.startingScore - newScores[currentPlayer]
    }

    const totalThrowsAllLegs = newThrowsHistory[currentPlayer].reduce(
      (a, b) => a + b,
      0,
    )
    const totalScoreAllLegs = newScoresHistory[currentPlayer].reduce(
      (a, b) => a + b,
      0,
    )
    const newAverage = totalScoreAllLegs / (totalThrowsAllLegs / 3)

    newLegs[currentPlayer]++

    const checkout = gameData.startingScore

    let newCheckouts = [...checkouts]
    if (!newCheckouts[currentPlayer]) {
      newCheckouts[currentPlayer] = []
    }
    newCheckouts[currentPlayer].push(checkout)

    const isGameFinished = newLegs[currentPlayer] >= gameData.gameLength

    let updatedCurrentPlayer, newLegStarter

    if (!isGameFinished) {
      newScores[0] = gameData.startingScore
      newScores[1] = gameData.startingScore
      newLegStarter = 1 - legStarter
      updatedCurrentPlayer = newLegStarter

      newThrows[0] = 0
      newThrows[1] = 0
    } else {
      updatedCurrentPlayer = currentPlayer
      newLegStarter = legStarter
    }

    const winnerNickname = gameData.players[currentPlayer].nickname
    const loserId = gameData.players[1 - currentPlayer].id

    let winnerMessage, loserMessage

    if (isGameFinished) {
      winnerMessage = `Gratulacje! Wygrałeś całą grę! `
      loserMessage = `Koniec gry! ${winnerNickname} wygrał`
    } else {
      winnerMessage = `Rozjebałeś w ${totalThrows} rzutach`
      loserMessage = `Nie zapisuj! ${winnerNickname} rozjebał w ${totalThrows} rzutach`
    }

    const notifications = {
      [`${gameData.players[currentPlayer].id}`]: {
        message: winnerMessage,
        forPlayer: gameData.players[currentPlayer].id,
      },
      [`${loserId}`]: {
        message: loserMessage,
        forPlayer: loserId,
      },
    }

    const newGameState = {
      currentPlayer: updatedCurrentPlayer,
      scores: newScores,
      legs: newLegs,
      legStarter: newLegStarter,
      throws: newThrows,
      totalScores: newTotalScores,
      averages: [
        currentPlayer === 0 ? newAverage : newAverages[0],
        currentPlayer === 1 ? newAverage : newAverages[1],
      ],
      throwsHistory: newThrowsHistory,
      scoresHistory: newScoresHistory,
      checkouts: newCheckouts,
    }

    if (isGameFinished) {
      newGameState.finished = true
      newGameState.gameJustEnded = true
    }

    updateGameState(newGameState)

    Object.entries(notifications).forEach(([playerId, notificationData]) => {
      update(ref(db, `games/${cleanId}`), {
        notification: notificationData,
      })
    })

    setShowThrowsPopup(false)
    setTempGameState(null)

    if (isGameFinished) {
      if (gameData.players[currentPlayer].id === user?.uid) {
        setMatchEndNotification(winnerMessage)
      } else {
        setMatchEndNotification(loserMessage)
      }
    }
  }

  const isCurrentUserActive = () => {
    if (!gameData || !user) return false
    const playerIndex = gameData.players.findIndex(
      (player) => player.id === user.uid,
    )
    return playerIndex === currentPlayer
  }

  const closeNotification = () => {
    setNotification(null)
  }

  const closeMatchEndNotification = () => {
    setMatchEndNotification(null)
  }

  const interruptGame = async () => {
    const gameRef = ref(db, `games/${cleanId}`)

    await remove(gameRef)

    const interruptionNotification = {
      message: 'Gra została przerwana przez jednego z graczy.',
      isGameEnd: true,
    }

    gameData.players.forEach((player) => {
      update(ref(db, `users/${player.id}/notifications`), {
        gameInterrupted: interruptionNotification,
      })
    })
  }

  const handleBackPress = () => {
    Alert.alert(
      'Przerwanie gry',
      'Czy na pewno chcesz przerwać grę? Ta akcja jest nieodwracalna.',
      [
        {
          text: 'Anuluj',
          style: 'cancel',
        },
        {
          text: 'Przerwij grę',
          onPress: interruptGame,
          style: 'destructive',
        },
      ],
    )
  }

  return (
    <SafeAreaView style={styles.gameScreen}>
      <BackButton onPress={handleBackPress} />
      <View style={styles.innerContainer}>
        <View style={styles.playersTileContainer}>
          {gameData?.players.map((player, index) => (
            <View
              key={index}
              style={[
                styles.playerTile,
                currentPlayer === index && styles.activePlayer,
              ]}
            >
              <Text style={styles.playerNickname}>{player.nickname}</Text>
              <Text style={styles.remainingScoreText}>{scores[index]}</Text>
              <Text style={styles.throwsText}>
                Rzuty: <Text style={styles.throwsScore}>{throws[index]}</Text>
              </Text>
              <Text style={styles.averageText}>
                Średnia:{' '}
                <Text style={styles.averageScore}>
                  {averages[index].toFixed(2)}
                </Text>
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.legsScoreContainer}>
          <View style={styles.innerLegScoreContainer}>
            <View>
              <Text style={styles.subtitleText}>KULE</Text>
            </View>
            <Text style={styles.winLegCounter}>{legs[0]}</Text>
          </View>
          <View style={styles.innerLegScoreContainer}>
            <Text style={styles.winLegCounter}>{legs[1]}</Text>
            <View>
              <Text style={styles.subtitleText}>KULE</Text>
            </View>
          </View>
        </View>
        <NumericKeyboard
          onKeyPress={handleKeyPress}
          onSubmit={handleSubmit}
          onClear={handleClear}
          input={input}
          isDisabled={!isCurrentUserActive()}
        />
      </View>
      {showThrowsPopup && <ThrowsPopup onSelect={handleThrowsSelection} />}
      {notification && (
        <LegResultNotification
          message={notification}
          onClose={closeNotification}
        />
      )}
      {matchEndNotification && (
        <MatchResultNotification
          message={matchEndNotification}
          onClose={closeMatchEndNotification}
          gameId={cleanId}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  innerContainer: {
    width: '100%',
    height: '100%',
    paddingTop: 70,
    alignItems: 'center',
  },
  gameScreen: {
    flex: 1,
    paddingTop: 70,
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
    width: '100%',
    height: '100%',
  },
  subtitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    letterSpacing: 1,
    marginTop: 5,
  },
  playerTile: {
    backgroundColor: '#161616',
    width: '45%',
    paddingVertical: 20,
    alignItems: 'center',
    minHeight: 170,
    maxHeight: 210,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginVertical: 10,
    borderColor: '#252525',
  },
  playersTileContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  playerNickname: {
    color: '#FFF',
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 10,
  },
  legsScoreContainer: {
    flexDirection: 'row',
    gap: 10,
  },

  remainingScoreText: {
    fontSize: 52,
    letterSpacing: 0.5,
    fontFamily: 'Viga-Regular',
    color: '#FFF',
  },
  innerLegScoreContainer: {
    flexDirection: 'row',
    alignContent: 'center',
    alignItems: 'center',
    gap: 30,
  },
  winLegCounter: {
    color: '#15BE77',
    fontFamily: 'Viga-Regular',
    fontSize: 48,
    letterSpacing: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  activePlayer: {
    borderColor: '#15BE77',
    borderWidth: 2,
  },
  throwsText: {
    color: '#FFF',
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    marginTop: 5,
  },
  averageText: {
    color: '#FFF',
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    marginTop: 5,
  },
  averageScore: {
    color: '#FEAD1D',
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    marginTop: 5,
  },
  throwsScore: {
    color: '#FEAD1D',
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    marginTop: 5,
  },
})
