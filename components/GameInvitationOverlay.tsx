import React, { useEffect } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useGameInvitations } from '../hooks/useGameInvitations'
import Button from './Button'
import { getOtherUserData } from '@/hooks/getOtherUserData'
import { router } from 'expo-router'
import { ref, update } from 'firebase/database'
import { db } from '@/app/_layout'
import UserAvatar from './UserAvatar'

export function GameInvitationOverlay(): JSX.Element | null {
  const invitation = useGameInvitations()
  const [creatorName, setCreatorName] = React.useState('')
  const { userData, loading } = getOtherUserData(invitation?.creatorId)
  useEffect(() => {
    if (loading) return
    if (!invitation) return

    setCreatorName(userData?.nickname)
  }, [loading, userData, invitation])

  if (!invitation && !userData) return null

  const handleJoinGame = async () => {
    try {
      const gameRef = ref(db, `games/${invitation.id}`)

      await update(gameRef, {
        started: true,
        invitation: 'seen',
      })
      // Po pomyślnym zaktualizowaniu, możesz nawigować do strony gry
      router.navigate(`/(game)/[${invitation.id}]`)
    } catch (error) {
      console.error('Błąd podczas dołączania do gry:', error)
      // Tutaj możesz dodać obsługę błędów, np. wyświetlenie komunikatu dla użytkownika
    }
  }
  return (
    <View style={styles.overlay}>
      <UserAvatar size={200} userId={invitation?.creatorId} />
      <Text style={styles.invitatorText}>{creatorName && creatorName}</Text>
      <Text style={styles.invitationText}>Zaprasza do gry!</Text>
      <View style={styles.buttonsContainer}>
        <Button theme='red' text='Anuluj' onPress={() => router.back()} />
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
