import React, { useEffect, useState } from 'react'
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  FlatList,
} from 'react-native'
import { ref, onValue } from 'firebase/database'
import Label from './Label'
import BackButton from './BackButton'
import { getAuth } from 'firebase/auth'
import { db } from '@/app/_layout'
import SolidButton from './SolidButton'
import { useGame } from '@/contexts/GameContext'
import UserAvatar from './UserAvatar'

interface PlayersModalProps {
  setModalVisible: (value: boolean) => void
  modalVisible: boolean
}

interface User {
  id: string
  nickname: string
}

const PlayersModal = ({ setModalVisible, modalVisible }: PlayersModalProps) => {
  const [users, setUsers] = useState<User[]>([])
  const auth = getAuth()
  const { invitePlayer } = useGame()
  const currentUserId = auth.currentUser?.uid

  useEffect(() => {
    const usersRef = ref(db, '/users')

    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val()
      const userList: User[] = []
      for (let id in data) {
        if (id !== currentUserId) {
          userList.push({ id, ...data[id] })
        }
      }
      setUsers(userList)
    })

    return () => unsubscribe()
  }, [])

  if (!modalVisible) {
    return null
  }

  const renderUserTile = ({ item }: { item: User }) => (
    <View style={styles.userTile}>
      <View style={styles.userInfo}>
        <UserAvatar size={60} userId={item.id} />
        <Text style={styles.userName}>{item.nickname}</Text>
      </View>

      <SolidButton
        containerStyle={{ backgroundColor: '#15BE77' }}
        textStyle={{ color: 'white' }}
        text='Dodaj'
        onPress={() => {
          invitePlayer(item)
          setModalVisible(false)
        }}
      />
    </View>
  )

  return (
    <Modal
      animationType='slide'
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => {
        Alert.alert('Modal has been closed.')
        setModalVisible(false)
      }}
    >
      <SafeAreaView style={styles.centeredView}>
        <View style={styles.modalView}>
          <BackButton
            top={30}
            left={30}
            onPress={() => setModalVisible(false)}
          />
          <Label text='Lista graczy' />
          <FlatList
            data={users}
            renderItem={renderUserTile}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.userList}
          />
        </View>
      </SafeAreaView>
    </Modal>
  )
}

export default PlayersModal

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  modalView: {
    margin: 20,
    backgroundColor: '#161616',
    borderTopEndRadius: 50,
    borderTopStartRadius: 50,
    width: '100%',
    bottom: 0,
    height: '100%',
    position: 'absolute',
    padding: 30,
  },
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
  },
  buttonClose: {
    backgroundColor: '#2196F3',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
  userList: {
    paddingTop: 20,
  },

  userName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginTop: 5,
  },
  userTile: {
    backgroundColor: '#1b1b1b',
    padding: 15,
    marginVertical: 14,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 15,
    minHeight: 100,

    flexDirection: 'row', // Dodane
    justifyContent: 'space-between',
    alignItems: 'center', // Dodane
  },
  userInfo: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
})
