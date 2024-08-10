import React, { useState, useEffect } from 'react'
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { ref, onValue, off } from 'firebase/database'
import { useAuth } from '@/contexts/AuthContext'
import { db } from '@/services/firebase/config'
import { Href, router } from 'expo-router'

interface UserAvatarProps {
  size?: number
  userId?: string
  addBorder?: boolean
  isLink?: boolean
}

const UserAvatar = ({
  size = 100,
  userId,
  addBorder = false,
  isLink = false,
}: UserAvatarProps) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    const targetUserId = userId || (user && user.uid)

    if (!targetUserId) {
      setIsLoading(false)
      return
    }

    const avatarRef = ref(db, `users/${targetUserId}/profilePhoto`)
    const unsubscribe = onValue(
      avatarRef,
      (snapshot) => {
        const photoUrl = snapshot.val()
        setAvatarUrl(photoUrl)
        setIsLoading(false)
      },
      (error) => {
        console.error('Błąd podczas pobierania zdjęcia profilowego:', error)
        setIsLoading(false)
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

  const handlePress = () => {
    if (isLink && avatarUrl) {
      router.navigate(`/profile/${userId}` as Href)
    }
  }

  const AvatarComponent = isLink ? TouchableOpacity : View

  return (
    // @ts-ignore
    <AvatarComponent
      style={[styles.avatarContainer, addBorder && styles.borderIndicator]}
      onPress={handlePress}
    >
      {isLoading ? (
        <ActivityIndicator size='small' color='#0000ff' />
      ) : avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={styles.avatarImage}
          resizeMode='cover'
        />
      ) : null}
    </AvatarComponent>
  )
}

export default UserAvatar
