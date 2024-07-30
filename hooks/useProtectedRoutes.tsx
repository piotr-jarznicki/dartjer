import { useRouter, useSegments } from 'expo-router'
import { useEffect } from 'react'

interface User {
  email: string
  password: string
}

export const useProtectedRoutes = (user) => {
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    if (!user && segments[0] !== '(auth)') {
      router.navigate('(auth)')
    } else if (user && segments[0] === '(auth)') {
      router.navigate('/home')
    }
  }, [user, segments])
}
