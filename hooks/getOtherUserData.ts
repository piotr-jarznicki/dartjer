import { useState, useEffect } from 'react'
import { ref, onValue, off, DataSnapshot } from 'firebase/database'
import { db } from '@/app/_layout' // Zakładam, że masz taki import dla inicjalizacji Firebase

// Interfejs reprezentujący strukturę danych użytkownika
interface UserData {
  id: string
  name: string
  email: string
  avatarUrl?: string
  // Dodaj inne pola według potrzeb
}

// Typ dla stanu hooka
type UserDataState = {
  userData: UserData | null
  loading: boolean
  error: Error | null
}

export const getOtherUserData = (userId: string): UserDataState => {
  const [state, setState] = useState<UserDataState>({
    userData: null,
    loading: true,
    error: null,
  })

  useEffect(() => {
    const userRef = ref(db, `users/${userId}`)

    const handleData = (snapshot: DataSnapshot) => {
      if (snapshot.exists()) {
        const userData: UserData = {
          id: userId,
          ...snapshot.val(),
        }
        setState({ userData, loading: false, error: null })
      } else {
        setState({
          userData: null,
          loading: false,
          error: new Error('User not found'),
        })
      }
    }

    const handleError = (error: Error) => {
      setState({ userData: null, loading: false, error })
    }

    setState((prev) => ({ ...prev, loading: true }))

    const unsubscribe = onValue(userRef, handleData, handleError)

    // Cleanup function
    return () => {
      off(userRef, 'value', handleData)
      unsubscribe()
    }
  }, [userId])

  return state
}
