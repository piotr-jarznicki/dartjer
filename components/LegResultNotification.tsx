import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import TrophyIcon from '@/assets/icons/trophy (1).svg'
import LoserIcon from '@/assets/icons/skull.svg'

interface LegResultNotificationProps {
  message: string
  onClose: () => void
}

const LegResultNotification: React.FC<LegResultNotificationProps> = ({
  message,
  onClose,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.notification}>
        {message.includes('Nie zapisuj!') ? (
          <LoserIcon width={100} height={100} />
        ) : (
          <TrophyIcon width={100} height={100} />
        )}
        <Text style={styles.message}>{message}</Text>
        <TouchableOpacity style={styles.button} onPress={onClose}>
          <Text style={styles.buttonText}>Rozumiem</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  notification: {
    backgroundColor: '#161616',
    padding: 40,
    borderRadius: 10,
    alignItems: 'center',
    width: '80%',
  },
  message: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    marginVertical: 20,
    fontFamily: 'Inter-Medium',
  },
  button: {
    backgroundColor: '#15BE77',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
})

export default LegResultNotification
