import React, { useState } from 'react'
import { View, Button, Image, StyleSheet } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { ref as dbRef, set } from 'firebase/database'
import { useAuth } from '@/contexts/AuthContext' // Załóżmy, że masz taki hook
import { db } from '@/app/_layout'

const ProfilePhotoUploader = () => {
  const [image, setImage] = useState(null)
  const { user } = useAuth()

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    })

    if (!result.canceled) {
      setImage(result.assets[0].uri)
      await uploadImage(result.assets[0].uri)
    }
  }

  const uploadImage = async (uri) => {
    const response = await fetch(uri)
    const blob = await response.blob()

    const storage = getStorage()
    const storageRef = ref(storage, `profilePhotos/${user?.uid}`)

    try {
      // Przesyłanie zdjęcia do Firebase Storage
      await uploadBytes(storageRef, blob)

      // Pobieranie URL przesłanego zdjęcia
      const downloadURL = await getDownloadURL(storageRef)

      // Zapisywanie URL zdjęcia w Realtime Database

      await set(dbRef(db, `users/${user?.uid}/profilePhoto`), downloadURL)

      console.log('Zdjęcie zostało przesłane i zapisane w bazie danych')
    } catch (error) {
      console.error('Błąd podczas przesyłania zdjęcia:', error)
    }
  }

  return (
    <View style={styles.container}>
      {image && <Image source={{ uri: image }} style={styles.image} />}
      <Button title='Wybierz zdjęcie profilowe' onPress={pickImage} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 100,
    marginBottom: 20,
  },
})

export default ProfilePhotoUploader
