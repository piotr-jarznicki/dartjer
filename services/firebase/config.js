import { initializeApp } from 'firebase/app'
import { initializeAuth, getReactNativePersistence } from 'firebase/auth'
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage'

import { getDatabase } from 'firebase/database'

export const firebaseConfig = {
  apiKey: 'AIzaSyDkfowye80kom_2BBdXKQS-WnHOxwXSWJA',
  authDomain: 'dartjer.firebaseapp.com',
  projectId: 'dartjer',
  storageBucket: 'dartjer.appspot.com',
  messagingSenderId: '578954940363',
  appId: '1:578954940363:web:c037e1b3637d85888a304e',
  measurementId: 'G-4WB9HEDV43',
  databaseURL:
    'https://dartjer-default-rtdb.europe-west1.firebasedatabase.app/',
}

const app = initializeApp(firebaseConfig)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
})

export const db = getDatabase()
