import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet } from 'react-native'
import { SCREEN_GRADIENT } from '../../../constants/gradient'
import { WINDOW_BACKGROUND_OPACITY } from './styles'

export const WindowGradient: React.FC = () => (
  <LinearGradient
    colors={SCREEN_GRADIENT.colors}
    start={SCREEN_GRADIENT.start}
    end={SCREEN_GRADIENT.end}
    style={[StyleSheet.absoluteFill, styles.background]}
    pointerEvents="none"
  />
)

WindowGradient.displayName = 'WindowGradient'

const styles = StyleSheet.create({
  background: {
    opacity: WINDOW_BACKGROUND_OPACITY,
  },
})
