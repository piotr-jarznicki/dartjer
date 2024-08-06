import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Modal,
} from 'react-native'

interface ResponseLoadingProps {
  color?: string
  size?: number | 'small' | 'large'
  textStyle?: object
  backgroundColor?: string
  visible: boolean
  timeout?: number
}

const ResponseLoading: React.FC<ResponseLoadingProps> = ({
  color = '#53E88B',
  size = 'large',
  textStyle = {},
  backgroundColor = 'rgba(22, 22, 22, 0.4)',
  visible,
  timeout = 30000, // 30 sekund domyślnie
}) => {
  const [isVisible, setIsVisible] = useState(visible)

  const hide = useCallback(() => {
    setIsVisible(false)
  }, [])

  useEffect(() => {
    setIsVisible(visible)

    if (visible) {
      const timer = setTimeout(() => {
        hide()
      }, timeout)

      return () => clearTimeout(timer)
    }
  }, [visible, timeout, hide])

  return (
    <Modal
      transparent
      animationType='fade'
      visible={isVisible}
      onRequestClose={hide}
    >
      <View style={[styles.container, { backgroundColor }]}>
        <View style={styles.content}>
          <ActivityIndicator size={size} color={color} />
          <Text style={[styles.text, textStyle]}>Czekam...</Text>
        </View>
      </View>
    </Modal>
  )
}

const { width, height } = Dimensions.get('window')

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: width,
    height: height,
  },
  content: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    borderRadius: 10,
    backgroundColor: '#161616',
    // shadowColor: '#53E88B',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  text: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
})

export default ResponseLoading
