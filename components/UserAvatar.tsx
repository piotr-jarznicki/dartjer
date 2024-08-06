import React, { useState, useEffect } from 'react'
import { View, Image, StyleSheet } from 'react-native'
import { ref, onValue, off } from 'firebase/database'
import { useAuth } from '@/contexts/AuthContext'
import { db } from '@/services/firebase/config'

interface UserAvatarProps {
  size?: number
  userId?: string
  addBorder?: boolean
}

const UserAvatar = ({
  size = 100,
  userId,
  addBorder = false,
}: UserAvatarProps) => {
  const [avatarUrl, setAvatarUrl] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    const targetUserId = userId || (user && user.uid)

    if (!targetUserId) return

    const avatarRef = ref(db, `users/${targetUserId}/profilePhoto`)

    const unsubscribe = onValue(
      avatarRef,
      (snapshot) => {
        const photoUrl = snapshot.val()
        setAvatarUrl(photoUrl)
      },
      (error) => {
        console.error('Błąd podczas pobierania zdjęcia profilowego:', error)
      },
    )

    return () => off(avatarRef, 'value', unsubscribe)
  }, [userId, user])

  const styles = StyleSheet.create({
    avatarContainer: {
      width: size,
      height: size,
      borderRadius: size / 2,
      overflow: 'hidden',
      backgroundColor: '#E1E1E1',
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
    },
    borderIndicator: {
      position: 'absolute',
      width: size,
      height: size,
      borderRadius: size / 2,
      borderWidth: 3,
      borderColor: '#4CAF50',
    },
  })

  return (
    <View style={[styles.avatarContainer, addBorder && styles.borderIndicator]}>
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={styles.avatarImage}
          resizeMode='cover'
        />
      ) : null}
    </View>
  )
}

export default UserAvatar
