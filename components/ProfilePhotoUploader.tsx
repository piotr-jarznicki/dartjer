import React, { useState } from 'react'
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { ref as dbRef, set } from 'firebase/database'
import { useAuth } from '@/contexts/AuthContext'
import { db } from '@/services/firebase/config'

const ProfilePhotoUploader = () => {
  const [uploading, setUploading] = useState(false)
  const { user } = useAuth()

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    })

    if (!result.canceled) {
      await uploadImage(result.assets[0].uri)
    }
  }

  const uploadImage = async (uri: string) => {
    setUploading(true)
    const response = await fetch(uri)
    const blob = await response.blob()

    const storage = getStorage()
    const storageRef = ref(storage, `profilePhotos/${user?.uid}`)

    try {
      await uploadBytes(storageRef, blob)
      const downloadURL = await getDownloadURL(storageRef)
      await set(dbRef(db, `users/${user?.uid}/profilePhoto`), downloadURL)
      console.log('Zdjęcie zostało przesłane i zapisane w bazie danych')
    } catch (error) {
      console.error('Błąd podczas przesyłania zdjęcia:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={pickImage}
        style={styles.button}
        disabled={uploading}
      >
        <Text style={styles.buttonText}>
          {uploading ? 'Przesyłanie...' : 'Dodaj zdjęcie'}
        </Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#2C2C2C',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4A4A4A',
  },
  buttonText: {
    color: '#E0E0E0',
    fontSize: 14,
    fontWeight: 'bold',
  },
})

export default ProfilePhotoUploader
