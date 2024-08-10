import React from 'react'
import { View, Text, Dimensions } from 'react-native'
import { StyleSheet } from 'react-native'
import UserAvatar from '@/components/UserAvatar'
import PossibleFinishes from './PossibleFinishes'
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')
interface PlayerTileProps {
  player: {
    nickname: string
    id: string
  }
  isActive: boolean
  score: number
  throws: number
  average: number
  possibleFinishes: string[]
}

export default function PlayerTile({
  player,
  isActive,
  score,
  throws,
  average,
  possibleFinishes,
}: PlayerTileProps) {
  return (
    <View style={[styles.playerTile, isActive && styles.activePlayer]}>
      <View
        style={{
          flexDirection: 'row',
          gap: 15,
          alignItems: 'center',
        }}
      >
        <UserAvatar size={40} userId={player?.id} />
        <Text style={styles.playerNickname}>{player.nickname}</Text>
      </View>
      <Text style={styles.remainingScoreText}>{score}</Text>
      <Text style={styles.throwsText}>
        Rzuty: <Text style={styles.throwsScore}>{throws}</Text>
      </Text>
      <Text style={styles.averageText}>
        Średnia: <Text style={styles.averageScore}>{average.toFixed(2)}</Text>
      </Text>
      <PossibleFinishes finishes={possibleFinishes} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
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
  playerNickname: {
    color: '#FFF',
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 10,
  },
  remainingScoreText: {
    fontSize: 52,
    letterSpacing: 0.5,
    fontFamily: 'Viga-Regular',
    color: '#FFF',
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
  playerTile: {
    width: '48%',
    aspectRatio: 1,
    padding: SCREEN_WIDTH * 0.04,
    backgroundColor: '#161616',
    borderRadius: 12,
    marginBottom: SCREEN_HEIGHT * 0.03,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
})
