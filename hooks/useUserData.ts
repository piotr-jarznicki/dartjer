import { useState, useEffect } from 'react'
import { ref, onValue, off } from 'firebase/database'
import { useAuth } from '@/contexts/AuthContext'
import { db } from '@/services/firebase/config'

interface UserData {
  nickname: string
  id: string
}

export const useUserData = () => {
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) {
      setUserData(null)
      setLoading(false)
      return
    }

    const userRef = ref(db, 'users/' + user.uid)

    const handleData = (snapshot: any) => {
      if (snapshot.exists()) {
        setUserData(snapshot.val())
      } else {
        setUserData(null)
      }
      setLoading(false)
    }

    const handleError = (err: Error) => {
      setError(err.message)
      setLoading(false)
    }

    onValue(userRef, handleData, handleError)

    return () => {
      off(userRef, 'value', handleData)
    }
  }, [user])

  return { userData, loading, error }
}
