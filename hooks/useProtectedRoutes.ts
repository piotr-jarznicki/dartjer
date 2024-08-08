import { useEffect, useState } from 'react'
import { Href, useRouter, useSegments } from 'expo-router'
import { onAuthStateChanged, getAuth } from 'firebase/auth'
import { auth } from '@/services/firebase/config'
export function useProtectedRoutes() {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setIsLoading(false)
    })

    // Czyszczenie subskrypcji przy odmontowaniu komponentu
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (isLoading) return

    const inAuthGroup = segments[0] === '(auth)'

    if (!user && !inAuthGroup) {
      // Użytkownik nie jest zalogowany i próbuje dostać się do chronionej trasy
      router.navigate('/login')
    } else if (user && inAuthGroup) {
      // Użytkownik jest zalogowany, ale próbuje dostać się do trasy autoryzacji
      router.navigate('(main)/home' as Href)
    }
  }, [user, segments, isLoading])

  return { user, isLoading }
}
