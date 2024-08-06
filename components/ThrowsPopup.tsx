import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'

interface ThrowsPopupProps {
  onSelect: (num: number) => void
}

const ThrowsPopup = ({ onSelect }: ThrowsPopupProps) => (
  <View style={styles.popupOverlay}>
    <View style={styles.popup}>
      <Text style={styles.popupText}>
        Ile rzutów potrzebowałeś, by skończyć lega?
      </Text>
      <View style={styles.buttonsContainer}>
        {[1, 2, 3].map((num) => (
          <TouchableOpacity
            key={num}
            style={styles.popupButton}
            onPress={() => onSelect(num)}
          >
            <Text style={styles.popupButtonText}>{num}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  </View>
)

const styles = StyleSheet.create({
  popupOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popup: {
    backgroundColor: '#161616',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  popupText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Inter-Medium',
    width: 300,
  },
  popupButton: {
    backgroundColor: '#15BE77',
    padding: 10,
    paddingVertical: 20,
    borderRadius: 5,
    marginVertical: 5,
    width: 80,
    alignItems: 'center',
  },
  popupButtonText: {
    color: '#FFF',
    fontSize: 20,
    fontFamily: 'Inter-Bold',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
})

export default ThrowsPopup
