import { useState, useEffect } from 'react'
import { ref, onValue, off } from 'firebase/database'
import { db } from '@/services/firebase/config'

const useGetAchievements = () => {
  const [achievements, setAchievements] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const achievementsRef = ref(db, 'achievements')

    // @ts-ignore
    const handleData = (snapshot) => {
      const data = snapshot.val()
      if (data) {
        setAchievements(data)
      } else {
        setAchievements(null)
      }
      setLoading(false)
    }

    const handleError = (err: any) => {
      setError(err)
      setLoading(false)
    }

    onValue(achievementsRef, handleData, handleError)

    // Cleanup function
    return () => off(achievementsRef)
  }, [])

  return { achievements, loading, error }
}

export default useGetAchievements
