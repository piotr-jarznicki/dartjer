import { Pressable, StyleSheet } from 'react-native'
import { Text, View } from 'react-native'
import IconPlus from '@/assets/icons/icon-plus.svg'
import IconMinus from '@/assets/icons/icon-minus.svg'

interface CustomGameLengthControlProps {
  gameLength: string
  onIncrease: () => void
  onDecrease: () => void
}

const CustomGameLengthControl: React.FC<CustomGameLengthControlProps> = ({
  gameLength,
  onIncrease,
  onDecrease,
}) => {
  return (
    <View style={styles.customGameLengthContainer}>
      <View style={styles.customGameLengthButtons}>
        <Pressable onPress={onDecrease}>
          <IconMinus width={32} height={32} />
        </Pressable>
        <Text style={styles.customGameLengthText}> {gameLength || '1'}</Text>
        <Pressable onPress={onIncrease}>
          <IconPlus width={32} height={32} />
        </Pressable>
      </View>
    </View>
  )
}
export default CustomGameLengthControl

const styles = StyleSheet.create({
  customGameLengthContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  customGameLengthText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'BentonSansMedium',
    opacity: 0.7,
  },
  customGameLengthButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
})
