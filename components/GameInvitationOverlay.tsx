import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import Button from './Button'
import { Href, router } from 'expo-router'
import UserAvatar from './UserAvatar'
import { updateUserStatus } from '@/helpers/updateUserStatus'
import { useUserData } from '@/hooks/useUserData'
import { useGameData } from '@/hooks/useGameData'
import { getOtherUserData } from '@/hooks/getOtherUserData'

export function GameInvitationOverlay() {
  const { userData, loading: userLoading } = useUserData()
  const { gameData, loading: gameLoading } = useGameData(
    userData?.userStatus?.gameId as string,
  )

  const creatorId = gameData?.creatorId
  const { userData: creatorData, loading: creatorLoading } =
    getOtherUserData(creatorId)

  if (
    userLoading ||
    gameLoading ||
    creatorLoading ||
    !userData?.userStatus?.hasNewInvitation
  )
    return null

  const handleJoinGame = async () => {
    console.log('userData', userData)
    try {
      await updateUserStatus(userData?.id, {
        hasNewInvitation: false,
        currentGameId: userData?.userStatus?.gameId,
        gameId: null,
      })
      console.log('creatorId', creatorId)
      await updateUserStatus(creatorId as string, {
        hasNewInvitation: false,
        currentGameId: userData?.userStatus?.gameId,
        gameId: null,
      })
    } catch (error) {
      console.error('Błąd podczas dołączania do gry:', error)
    }
  }

  const handleDeclineInvitation = async () => {
    try {
      await updateUserStatus(userData.id, {
        hasNewInvitation: false,
        gameId: null,
      })
      router.navigate('/(main)/home' as Href)
    } catch (error) {
      console.error('Błąd podczas odrzucania zaproszenia:', error)
    }
  }

  return (
    <View style={styles.overlay}>
      <UserAvatar size={200} userId={creatorId} />
      <Text style={styles.invitatorText}>{creatorData?.nickname}</Text>
      <Text style={styles.invitationText}>Zaprasza do gry!</Text>
      <View style={styles.buttonsContainer}>
        <Button theme='red' text='Odrzuć' onPress={handleDeclineInvitation} />
        <Button text='Akceptuj' onPress={handleJoinGame} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: '#0D0D0D',
    padding: 20,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tile: {
    backgroundColor: '#161616',
    width: '100%',
    paddingVertical: 20,
    alignItems: 'center',
    height: 200,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#252525',
  },
  invitationText: {
    color: '#FFF',
    fontFamily: 'Benton-SansBold',
    fontSize: 20,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '400',
  },

  avatar: {
    borderRadius: 100,
    width: 160,
    height: 160,
    backgroundColor: '#252525',
    borderWidth: 5,
    borderColor: '#15BE77',
  },
  invitatorText: {
    color: '#15BE77',
    fontFamily: 'Benton-SansBold',
    fontSize: 22,
    letterSpacing: 1,
    textAlign: 'center',
    marginVertical: 20,
    fontWeight: '400',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 20,
  },
})
