import { LinearGradient } from 'expo-linear-gradient'
import { StatusBar } from 'expo-status-bar'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { HyperIsland } from '../components/hyper-island/HyperIsland'
import { SCREEN_GRADIENT } from '../constants/gradient'
import { verticalScale } from '../constants/scaling'

const Index = () => {
  const [islandVisible, setIslandVisible] = useState(true)

  const handleTriggerPress = () => {
    setIslandVisible((visible) => !visible)
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <LinearGradient
        colors={SCREEN_GRADIENT.colors}
        start={SCREEN_GRADIENT.start}
        end={SCREEN_GRADIENT.end}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="hyper island"
          accessibilityState={{ expanded: islandVisible }}
          onPress={handleTriggerPress}
          style={({ pressed }) => [
            styles.triggerButton,
            pressed && styles.triggerButtonPressed,
          ]}
        >
          <Text style={styles.triggerLabel}>hyper island</Text>
        </Pressable>
      </View>

      <HyperIsland
        visible={islandVisible}
        recipientName="James"
        amount="$329"
        durationMs={10000}
      />
    </View>
  )
}

export default Index

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
  },
  triggerButton: {
    paddingHorizontal: verticalScale(24),
    paddingVertical:   verticalScale(12),
    borderRadius:      verticalScale(999),
    backgroundColor:   '#2b2b2b',
  },
  triggerButtonPressed: {
    opacity: 0.7,
  },
  triggerLabel: {
    fontFamily: 'SpaceGrotesk',
    fontSize:   verticalScale(12),
    fontWeight: '500',
    color:      '#ffffff',
  },
})
