import { Href, Stack, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import Menu from '@/components/Menu'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { useUserStatus } from '@/hooks/useUserStatus'

interface MainAppLayoutProps {
  children: React.ReactNode
}

const MainAppLayout = ({ children }: MainAppLayoutProps) => {
  return <View style={{ flex: 1 }}>{children}</View>
}

const MainLayoutContent = () => {
  return (
    <MainAppLayout>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name='home' />
        <Stack.Screen name='profile' />
        <Stack.Screen name='games' />
        <Stack.Screen name='statistics' />
        <Stack.Screen name='(game)' />
        <Stack.Screen name='gamePreview/[gamePreviewId]' />
      </Stack>
      <Menu />
    </MainAppLayout>
  )
}

export default function MainLayout() {
  const { user } = useAuth()
  const userStatus = useUserStatus(user?.uid)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!user || !userStatus) {
      setLoading(false)
    }

    if (userStatus?.currentGameId) {
      if (userStatus?.screenType === 'doubleScreen') {
        router.navigate(
          `/(game)/gameScreen/${userStatus?.currentGameId}` as Href,
        )
      } else if (userStatus?.screenType === 'singleScreen') {
        router.navigate(
          `/(game)/gameScreen/singleScreen/${userStatus?.currentGameId}` as Href,
        )
      }
    } else if (userStatus?.hasNewInvitation) {
      router.navigate('/(main)/(game)/invitation' as Href)
    } else if (userStatus?.lastFinishedGameId) {
      router.navigate(
        `/(main)/(game)/${userStatus?.lastFinishedGameId}/summary` as Href,
      )
    } else {
      router.navigate('/(main)/home' as Href)
    }
    setLoading(false)
  }, [user, userStatus, router])

  if (loading) {
    return (
      <View style={styles.overlay}>
        <ActivityIndicator size='large' color='#15BE77' />
      </View>
    )
  }

  return <MainLayoutContent />
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
  },
})
