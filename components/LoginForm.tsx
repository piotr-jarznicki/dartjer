import { SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useRef, useState } from 'react'
import AuthenticationButton from '@/components/AuthenticationButton'
import CustomLink from '@/components/Link'
import Button from '@/components/Button'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { Href, router } from 'expo-router'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { auth } from '@/services/firebase/config'

export default function LoginForm() {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({ email: '', password: '' })
  const passwordInputRef = useRef<TextInput | null>(null)

  const validateEmail = (email: string) => {
    const re = /\S+@\S+\.\S+/
    return re.test(email)
  }

  const validatePassword = (password: string) => {
    return password.length >= 6
  }

  const handleInputChange = (name: string, value: string) => {
    setCredentials((prev) => ({ ...prev, [name]: value }))
  }

  const handleLogin = async () => {
    if (
      validateEmail(credentials.email) &&
      validatePassword(credentials.password)
    ) {
      try {
        await signInWithEmailAndPassword(
          auth,
          credentials.email,
          credentials.password,
        )
        setCredentials({ email: '', password: '' })
        router.navigate('/(main)/home' as Href)
      } catch (error: any) {
        console.error('Login error:', error.code, error.message)
        setErrors({
          email: 'Błąd logowania. Sprawdź dane i spróbuj ponownie.',
          password: '',
        })
      }
    } else {
      setErrors({
        email: validateEmail(credentials.email)
          ? ''
          : 'Nieprawidłowy adres e-mail',
        password: validatePassword(credentials.password)
          ? ''
          : 'Hasło musi mieć co najmniej 6 znaków',
      })
    }
  }

  return (
    <KeyboardAwareScrollView>
      <SafeAreaView style={styles.container}>
        <View style={styles.loginFormContainer}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              onChangeText={(value) => handleInputChange('email', value)}
              value={credentials.email}
              placeholder='Wpisz swój e-mail'
              keyboardType='email-address'
              autoComplete='email'
              textContentType='emailAddress'
              autoCapitalize='none'
              returnKeyType='next'
              onSubmitEditing={() => {
                if (passwordInputRef.current) {
                  passwordInputRef.current.focus()
                }
              }}
              blurOnSubmit={false}
              placeholderTextColor='#666666'
              accessibilityLabel='Pole wprowadzania adresu e-mail'
            />
            {errors.email ? (
              <Text style={styles.errorText}>{errors.email}</Text>
            ) : null}
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              ref={passwordInputRef}
              style={styles.input}
              onChangeText={(value) => handleInputChange('password', value)}
              value={credentials.password}
              placeholder='Wpisz swoje hasło'
              secureTextEntry
              textContentType='password'
              returnKeyType='done'
              onSubmitEditing={handleLogin}
              placeholderTextColor='#666666'
              accessibilityLabel='Pole wprowadzania hasła'
            />
            {errors.password ? (
              <Text style={styles.errorText}>{errors.password}</Text>
            ) : null}
          </View>
          <View style={styles.loginButtonContainer}>
            <CustomLink href='/register'>
              Nie masz konta? Zarejestruj się
            </CustomLink>
          </View>
          <Text style={styles.subtitleText}>Albo kontynuuj poprzez</Text>
          <View style={styles.authenticationButtonContainer}>
            {['Facebook', 'Google'].map((method) => (
              <AuthenticationButton
                key={method}
                onPress={() => console.log(method)}
                method={method}
                text={method}
              />
            ))}
          </View>

          <Button text='Zaloguj' onPress={handleLogin} />
        </View>
      </SafeAreaView>
    </KeyboardAwareScrollView>
  )
}

const styles = StyleSheet.create({
  loginFormContainer: {
    gap: 12,
    marginTop: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  inputContainer: {
    width: '100%',
  },
  label: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    marginBottom: 4,
  },
  errorText: {
    color: '#FF4B4B',
    fontSize: 12,
    marginTop: 4,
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
  subtitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    letterSpacing: 1,
    marginVertical: 20,
  },
  authenticationButtonContainer: {
    flexDirection: 'row',
    gap: 21,
    marginBottom: 20,
  },
  loginButtonContainer: {
    marginBottom: 20,
    marginTop: 10,
  },
})
