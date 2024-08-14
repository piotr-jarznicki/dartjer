import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useState } from 'react'
import Button from '@/components/Button'
import CustomLink from '@/components/Link'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { ref, set } from 'firebase/database'
import { auth, db } from '@/services/firebase/config'

interface FormErrors {
  nickname?: string
  email?: string
  password?: string
}

export default function RegisterForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)

  const validate = () => {
    let isValid = true
    let newErrors: FormErrors = {}

    if (!nickname.trim()) {
      newErrors.nickname = 'Pseudonim jest wymagany'
      isValid = false
    }

    if (!email.trim()) {
      newErrors.email = 'Email jest wymagany'
      isValid = false
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email jest nieprawidłowy'
      isValid = false
    }

    if (!password.trim()) {
      newErrors.password = 'Hasło jest wymagane'
      isValid = false
    } else if (password.length < 6) {
      newErrors.password = 'Hasło musi mieć co najmniej 6 znaków'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleRegister = () => {
    if (validate()) {
      setIsLoading(true)
      createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          const user = userCredential.user

          set(ref(db, 'users/' + user.uid), {
            nickname: nickname,
            id: user.uid,
            gamesPlayed: 0,
            gamesWon: 0,
            userStatus: {
              currentGameId: null,
              lastFinishedGameId: null,
              hasNewInvitation: null,
              gameId: null,
            },
          })
            .then(() => {
              setEmail('')
              setPassword('')
              setNickname('')
              setErrors({})
              Alert.alert(
                'Sukces',
                'Rejestracja przebiegła pomyślnie, zostałeś automatycznie zalogowany',
              )
            })
            .catch((error) => {
              console.error('Błąd podczas zapisywania pseudonimu: ', error)
              Alert.alert(
                'Błąd',
                'Rejestracja udana, ale wystąpił problem z zapisem pseudonimu',
              )
            })
        })
        .catch((error) => {
          const errorCode = error.code
          let errorMessage = 'Wystąpił błąd podczas rejestracji'

          switch (errorCode) {
            case 'auth/email-already-in-use':
              errorMessage = 'Ten adres email jest już używany'
              break
            case 'auth/invalid-email':
              errorMessage = 'Nieprawidłowy adres email'
              break
            case 'auth/weak-password':
              errorMessage = 'Hasło jest za słabe'
              break
          }
          setIsLoading(false)
          Alert.alert('Błąd', errorMessage)
        })
    }
  }

  return (
    <KeyboardAwareScrollView>
      <SafeAreaView style={styles.registerFormContainer}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            onChangeText={setNickname}
            value={nickname}
            placeholder='Wpisz swój pseudonim'
            keyboardType='default'
            placeholderTextColor='#666666'
            editable={!isLoading}
          />
          {errors.nickname && (
            <Text style={styles.errorText}>{errors.nickname}</Text>
          )}
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            onChangeText={setEmail}
            value={email}
            placeholder='Wpisz swój e-mail'
            keyboardType='email-address'
            placeholderTextColor='#666666'
            editable={!isLoading}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            onChangeText={setPassword}
            value={password}
            placeholder='Wpisz swoje hasło'
            keyboardType='default'
            secureTextEntry={true}
            placeholderTextColor='#666666'
            editable={!isLoading}
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}
        </View>

        <View style={styles.loginButtonContainer}>
          <CustomLink href='/(auth)'>Masz już konto? Zaloguj się</CustomLink>
        </View>
        {isLoading ? (
          <ActivityIndicator size='large' color='#15BE77' />
        ) : (
          <Button text='Zarejestruj' onPress={handleRegister} />
        )}
      </SafeAreaView>
    </KeyboardAwareScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  registerFormContainer: {
    gap: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  pageContainer: {
    marginTop: 70,
  },
  input: {
    borderRadius: 15,
    backgroundColor: '#252525',
    paddingLeft: 28,
    height: 62,
    width: 352,
    fontFamily: 'BentonSansRegular',
    fontSize: 14,
    fontWeight: '400',
    color: '#666666',
  },
  loginButtonContainer: {
    marginVertical: 20,
  },
  errorText: {
    color: '#FF4B4B',
    textAlign: 'left',
    fontSize: 12,
    marginTop: 4,
  },
  inputContainer: {
    width: '100%',
  },
})
