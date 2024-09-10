import {
  SafeAreaView,
  View,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native'
import BackButton from '@/components/BackButton'
import { useLocalSearchParams } from 'expo-router'
import React, { useCallback, useEffect, useState } from 'react'
import {
  ref,
  onValue,
  update,
  get,
  serverTimestamp,
  set,
} from 'firebase/database'
import NumericKeyboard from '@/components/NumericKeyboard'
import { useAuth } from '@/contexts/AuthContext'
import LegResultNotification from '@/components/LegResultNotification'
import ThrowsPopup from '@/components/ThrowsPopup'
import MatchResultNotification from '@/components/MatchResultNotification'
import { db } from '@/services/firebase/config'
import PlayerTile from '@/components/game/PlayerTile'
import LegsScore from '@/components/game/LegsScore'
import { updateUserStatus } from '@/helpers/updateUserStatus'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { findDartFinishes } from '@/helpers/findDartFinishes'

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')
export default function GameScreen() {
  const [isLoading, setIsLoading] = useState(true)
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
  const [throwHistory, setThrowHistory] = useState({})
  const insets = useSafeAreaInsets()
  const [possibleFinishes, setPossibleFinishes] = useState([[], []])
  const [legNotification, setLegNotification] = useState(null)
  const [matchNotification, setMatchNotification] = useState(null)

  const updatePossibleFinishesInDB = useCallback(
    (newScores) => {
      const newPossibleFinishes = [
        findDartFinishes(newScores[0]),
        findDartFinishes(newScores[1]),
      ]

      const gameRef = ref(db, `games/${cleanId}`)
      update(gameRef, {
        possibleFinishes: newPossibleFinishes,
        scores: newScores,
      })
    },
    [cleanId],
  )

  useEffect(() => {
    const gameRef = ref(db, `games/${cleanId}`)

    const initializeGame = async () => {
      setIsLoading(true)
      try {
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
              throwHistory: {},
            })
            setLegStarter(randomStarter)
            setCurrentPlayer(randomStarter)
            setThrows([0, 0])
            setTotalScores([0, 0])
            setAverages([0, 0])
            setThrowsHistory([[], []])
            setScoresHistory([[], []])
            setThrowHistory({})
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
            setThrowHistory(data.throwHistory || {})
          }
        }
      } catch (error) {
        console.error('Error initializing game:', error)
        Alert.alert('Error', 'Failed to initialize the game. Please try again.')
      } finally {
        setIsLoading(false)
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
        setThrowHistory(data.throwHistory || {})
        setPossibleFinishes(data.possibleFinishes || [[], []])
        if (data.finished) {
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

  const isCurrentUserActive = useCallback(() => {
    if (!gameData || !user) return false
    const playerIndex = gameData.players.findIndex(
      (player) => player.id === user.uid,
    )
    return playerIndex === currentPlayer
  }, [gameData, user, currentPlayer])

  const handleKeyPress = (key) => {
    if (input.length < 3) {
      setInput(input + key)
    }
  }

  const handleClear = () => {
    setInput('')
  }

  const handleSubmit = useCallback(() => {
    const score = parseInt(input)
    if (isNaN(score) || score < 0 || score > 180) {
      Alert.alert('Błąd', 'Nieprawidłowy wynik. Wprowadź liczbę od 0 do 180.')
      return
    }

    const newScores = [...scores]
    newScores[currentPlayer] -= score

    updatePossibleFinishesInDB(newScores)

    let newLegs = [...legs]
    let newCurrentPlayer = 1 - currentPlayer
    let newThrows = [...throws]
    let newTotalScores = [...totalScores]
    let newAverages = [...averages]
    let newThrowsHistory = throwsHistory.map((arr) =>
      Array.isArray(arr) ? [...arr] : [],
    )
    let newScoresHistory = scoresHistory.map((arr) =>
      Array.isArray(arr) ? [...arr] : [],
    )
    let newThrowHistory = JSON.parse(JSON.stringify(throwHistory))

    const currentPlayerId = gameData.players[currentPlayer].id
    const currentLeg = newLegs[0] + newLegs[1] // Total number of completed legs

    if (!newThrowHistory[currentPlayerId]) {
      newThrowHistory[currentPlayerId] = {}
    }
    if (!newThrowHistory[currentPlayerId][currentLeg]) {
      newThrowHistory[currentPlayerId][currentLeg] = []
    }

    newThrows[currentPlayer] += 3
    newTotalScores[currentPlayer] += score
    newThrowHistory[currentPlayerId][currentLeg].push({
      score: score,
      timestamp: Date.now(),
    })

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
        newThrowHistory,
      })
      setShowThrowsPopup(true)
    } else {
      if (!Array.isArray(newThrowsHistory[currentPlayer])) {
        newThrowsHistory[currentPlayer] = []
      }
      if (!Array.isArray(newScoresHistory[currentPlayer])) {
        newScoresHistory[currentPlayer] = []
      }

      if (newThrowsHistory[currentPlayer].length <= currentLeg) {
        newThrowsHistory[currentPlayer].push(3)
        newScoresHistory[currentPlayer].push(score)
      } else {
        newThrowsHistory[currentPlayer][currentLeg] += 3
        newScoresHistory[currentPlayer][currentLeg] += score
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
        if (newThrowsHistory[currentPlayer][currentLeg] !== undefined) {
          newThrowsHistory[currentPlayer][currentLeg] -= 3
        }
        if (newScoresHistory[currentPlayer][currentLeg] !== undefined) {
          newScoresHistory[currentPlayer][currentLeg] -= score
        }
        newThrowHistory[currentPlayerId][currentLeg].pop()
        // Update possible finishes after 'Bust'
        updatePossibleFinishesInDB(newScores)
      }

      updateGameState({
        currentPlayer: newCurrentPlayer,
        scores: newScores,
        throws: newThrows,
        totalScores: newTotalScores,
        averages: newAverages,
        throwsHistory: newThrowsHistory,
        scoresHistory: newScoresHistory,
        throwHistory: newThrowHistory,
      })
    }
    setInput('')
  }, [
    isCurrentUserActive,
    input,
    scores,
    legs,
    throws,
    totalScores,
    averages,
    throwsHistory,
    scoresHistory,
    throwHistory,
    currentPlayer,
    gameData,
    updatePossibleFinishesInDB,
  ])

  const handleThrowsSelection = (selectedThrows) => {
    const {
      newScores,
      newLegs,
      newThrows,
      newTotalScores,
      newAverages,
      newThrowsHistory,
      newScoresHistory,
      newThrowHistory,
    } = tempGameState

    const currentPlayerId = gameData.players[currentPlayer].id
    const currentLeg = newLegs[0] + newLegs[1] // Total number of completed legs

    const totalThrows = newThrows[currentPlayer] - (3 - selectedThrows)

    if (!newThrowHistory[currentPlayerId][currentLeg]) {
      newThrowHistory[currentPlayerId][currentLeg] = []
    }
    const lastThrow =
      newThrowHistory[currentPlayerId][currentLeg][
        newThrowHistory[currentPlayerId][currentLeg].length - 1
      ]
    if (lastThrow) {
      lastThrow.finalThrow = true
      lastThrow.actualThrows = selectedThrows
    }

    if (newThrowsHistory[currentPlayer].length <= currentLeg) {
      newThrowsHistory[currentPlayer].push(totalThrows)
      newScoresHistory[currentPlayer].push(
        gameData.startingScore - newScores[currentPlayer],
      )
    } else {
      newThrowsHistory[currentPlayer][currentLeg] = totalThrows
      newScoresHistory[currentPlayer][currentLeg] =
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

    const isGameFinished = newLegs[currentPlayer] >= gameData.gameLength

    let updatedCurrentPlayer, newLegStarter, winner, finishedAt

    if (!isGameFinished) {
      newScores[0] = gameData.startingScore
      newScores[1] = gameData.startingScore
      newLegStarter = 1 - legStarter
      updatedCurrentPlayer = newLegStarter

      newThrows[0] = 0
      newThrows[1] = 0

      // Initialize the next leg for both players
      const nextLeg = currentLeg + 1
      gameData.players.forEach((player) => {
        if (!newThrowHistory[player.id]) {
          newThrowHistory[player.id] = {}
        }
        newThrowHistory[player.id][nextLeg] = []
      })

      let newPossibleFinishes = [
        findDartFinishes(newScores[0]),
        findDartFinishes(newScores[1]),
      ]

      // Aktualizujemy possibleFinishes w bazie danych
      const gameRef = ref(db, `games/${cleanId}`)
      update(gameRef, {
        possibleFinishes: newPossibleFinishes,
      })
    } else {
      updatedCurrentPlayer = currentPlayer
      newLegStarter = legStarter
      winner = {
        id: currentPlayerId,
        nickname: gameData.players[currentPlayer].nickname,
      }
      finishedAt = serverTimestamp() // Add end date
    }

    const winnerNickname = gameData.players[currentPlayer].nickname
    const loserId = gameData.players[1 - currentPlayer].id

    let endMatchMessage, endLegMessage

    if (isGameFinished) {
      endMatchMessage = `${winnerNickname} rozjebał całą grę!`
    } else {
      endLegMessage = `${winnerNickname} rozjebał w ${totalThrows} rzutach`
    }

    setLegNotification(endLegMessage)
    // const notifications = {
    //   [`${gameData.players[currentPlayer].id}`]: {
    //     message: winnerMessage,
    //     forPlayer: gameData.players[currentPlayer].id,
    //   },
    //   [`${loserId}`]: {
    //     message: loserMessage,
    //     forPlayer: loserId,
    //   },
    // }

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
      throwHistory: newThrowHistory,
      possibleFinishes: [[], []],
    }

    if (isGameFinished) {
      newGameState.finished = true
      newGameState.gameJustEnded = true
      newGameState.winner = winner
      newGameState.finishedAt = finishedAt // Add end date to game state
    }

    updateGameState(newGameState)

    if (isGameFinished) {
      // Update the game result in the database
      update(ref(db, `games/${cleanId}`), {
        winner: winner,
        finishedAt: finishedAt, // Add end date to database
      })

      gameData.players.forEach((player, index) => {
        const playerRef = ref(db, `users/${player.id}`)
        get(playerRef).then((snapshot) => {
          if (snapshot.exists()) {
            const userData = snapshot.val()
            const gamesPlayed = (userData.gamesPlayed || 0) + 1
            const gamesWon =
              (userData.gamesWon || 0) + (index === currentPlayer ? 1 : 0)
            update(playerRef, {
              gamesPlayed: gamesPlayed,
              gamesWon: gamesWon,
            })
          }
        })
      })
    }

    // Object.entries(notifications).forEach(([playerId, notificationData]) => {
    //   update(ref(db, `games/${cleanId}`), {
    //     notification: notificationData,
    //   })
    // })

    setShowThrowsPopup(false)
    setTempGameState(null)

    if (isGameFinished) {
      setMatchNotification(endMatchMessage)
    }
  }

  const closeNotification = () => {
    setLegNotification(null)
  }

  const closeMatchEndNotification = () => {
    setMatchNotification(null)
  }

  const interruptGame = async (cleanId: string, gameData: any) => {
    try {
      // Aktualizacja statusu dla obu graczy
      for (const player of gameData.players) {
        await updateUserStatus(player.id, {
          currentGameId: null,
          lastFinishedGameId: null,
          hasNewInvitation: false,
          gameId: null,
        })
      }

      // Dodanie powiadomienia o przerwaniu gry
      const interruptionNotification = {
        message: 'Gra została przerwana przez jednego z graczy.',
        isGameEnd: true,
        gameId: cleanId,
      }

      for (const player of gameData.players) {
        const notificationRef = ref(db, `users/${player.id}/notifications`)
        await update(notificationRef, {
          gameInterrupted: interruptionNotification,
        })
      }
    } catch (error) {
      console.error('Błąd podczas przerywania gry:', error)
      Alert.alert(
        'Błąd',
        'Wystąpił problem podczas przerywania gry. Spróbuj ponownie.',
      )
    }
  }

  const handleBackPress = () => {
    Alert.alert(
      'Przerwanie gry',
      'Czy na pewno chcesz przerwać grę? Będziesz mógł wznowić ją później.',
      [
        {
          text: 'Anuluj',
          style: 'cancel',
        },
        {
          text: 'Przerwij grę',
          onPress: () => interruptGame(cleanId, gameData),
          style: 'destructive',
        },
      ],
    )
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size='large' color='#15BE77' />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={[styles.gameScreen, { paddingTop: insets.top }]}>
      <BackButton top={50} onPress={handleBackPress} />
      <View style={styles.innerContainer}>
        <View style={styles.playersTileContainer}>
          {gameData?.players.map((player, index) => (
            <PlayerTile
              key={index}
              player={player}
              isActive={currentPlayer === index}
              score={scores[index]}
              throws={throws[index]}
              average={averages[index]}
              possibleFinishes={possibleFinishes[index]}
            />
          ))}
        </View>
        <LegsScore legs={legs} />
        <NumericKeyboard
          onKeyPress={handleKeyPress}
          onSubmit={handleSubmit}
          onClear={handleClear}
          input={input}
          isDisabled={false}
        />
      </View>
      {showThrowsPopup && <ThrowsPopup onSelect={handleThrowsSelection} />}
      {legNotification && (
        <LegResultNotification
          message={legNotification!}
          onClose={closeNotification}
        />
      )}
      {matchNotification && (
        <MatchResultNotification
          message={matchNotification}
          onClose={closeMatchEndNotification}
          gameId={gameData?.id}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  gameScreen: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    width: '100%',
    height: '100%',
  },
  innerContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_WIDTH * 0.04,
  },
  playersTileContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: SCREEN_HEIGHT * 0.06,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
  },
})
