import React, {
  createContext,
  useContext,
  useState,
  Dispatch,
  SetStateAction,
  useEffect,
} from 'react'

import {
  UserInfo,
  UserMetadata,
  MultiFactorUser,
  onAuthStateChanged,
} from 'firebase/auth'
import { ActivityIndicator } from 'react-native'
import { auth } from '@/services/firebase/config'

type User = {
  displayName: string | null
  email: string | null
  emailVerified: boolean
  isAnonymous: boolean
  metadata: UserMetadata
  multiFactor: MultiFactorUser
  phoneNumber: string | null
  photoURL: string | null
  providerData: UserInfo[]
  providerId: string
  refreshToken: string
  tenantId: string | null
  uid: string
} | null
interface AuthContextType {
  user: User
  setUser: Dispatch<SetStateAction<User>>
  isLoading?: boolean
}

const defaultContextValue: AuthContextType = {
  user: null,
  setUser: () => null,
}

export const AuthContext = createContext<AuthContextType>(defaultContextValue)

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthContextProvider')
  }

  return context
}

interface AuthContextProviderProps {
  children: React.ReactNode
}

const AuthContextProvider: React.FC<AuthContextProviderProps> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // @ts-ignore
        setUser(firebaseUser)
      } else {
        setUser(null)
      }
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const value = {
    user,
    setUser,
    isLoading,
  }

  if (isLoading) {
    return <ActivityIndicator size='large' />
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContextProvider
