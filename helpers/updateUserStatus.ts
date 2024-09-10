import { db } from '@/services/firebase/config'
import { ref, update } from 'firebase/database'

interface UserStatusUpdate {
  currentGameId?: string | null
  lastFinishedGameId?: string | null
  hasNewInvitation?: boolean
  gameId?: string | null
  screenType?: 'singleScreen' | 'doubleScreen'
}

export async function updateUserStatus(
  userId: string,
  updates: UserStatusUpdate,
) {
  if (!userId) {
    console.error('No user ID provided')
    return
  }

  const userStatusRef = ref(db, `users/${userId}/userStatus`)

  try {
    await update(userStatusRef, updates)
  } catch (error) {
    console.error('Error updating user status:', error)
    throw error
  }
}
