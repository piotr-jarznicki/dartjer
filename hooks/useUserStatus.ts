import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '@/services/firebase/config'

interface UserStatus {
  currentGameId: string | null
  lastFinishedGameId: string | null
  hasNewInvitation: boolean
  screenType: 'singleScreen' | 'doubleScreen'
}

export function useUserStatus(userId: string | undefined) {
  const [userStatus, setUserStatus] = useState<UserStatus | null>(null)

  useEffect(() => {
    if (!userId) return

    const userStatusRef = ref(db, `users/${userId}/userStatus`)
    const unsubscribe = onValue(userStatusRef, (snapshot) => {
      setUserStatus(snapshot.val())
    })

    return () => unsubscribe()
  }, [userId])

  return userStatus
}
