import React, { memo } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { StyleSheet } from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated'
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler'
import {
  BUBBLE_BACKGROUND,
  BUBBLE_SIZE,
  BUBBLE_STROKE,
  BubbleGlyph,
} from './IslandGlyphs'
import { SPRING_PRESS_IN, SPRING_PRESS_OUT } from './constants/motion'
import { verticalScale } from '../../constants/scaling'
import type { BubbleWindow } from './windows/types'

const BUBBLE_HIT_SLOP = verticalScale(6)

export interface IslandBubbleProps {
  nextWindow: BubbleWindow
  onTrigger: () => void
  hidden?: boolean
  bubbleYielded: SharedValue<number>
  entranceOpacity: SharedValue<number>
  entranceScale: SharedValue<number>
  style?: StyleProp<ViewStyle>
}

const IslandBubbleBase: React.FC<IslandBubbleProps> = ({
  nextWindow,
  onTrigger,
  hidden = false,
  bubbleYielded,
  entranceOpacity,
  entranceScale,
  style,
}) => {
  const pressScale = useSharedValue(1)

  const motionStyle = useAnimatedStyle(() => ({
    opacity: bubbleYielded.value === 1 ? 0 : 1,
    transform: [{ scale: pressScale.value }],
  }))

  const entranceStyle = useAnimatedStyle(() => ({
    opacity: entranceOpacity.value,
    transform: [{ scale: entranceScale.value }],
  }))

  const tapGesture = useTapGesture({
    enabled: !hidden,
    hitSlop: {
      top:    BUBBLE_HIT_SLOP,
      bottom: BUBBLE_HIT_SLOP,
      left:   BUBBLE_HIT_SLOP,
      right:  BUBBLE_HIT_SLOP,
    },
    maxDuration: 10000,
    onBegin: () => {
      pressScale.value = withSpring(0.9, SPRING_PRESS_IN)
    },
    onActivate: () => {
      runOnJS(onTrigger)()
    },
    onFinalize: () => {
      pressScale.value = withSpring(1, SPRING_PRESS_OUT)
    },
  })

  return (
    <Animated.View
      style={[motionStyle, style]}
      pointerEvents={hidden ? 'none' : 'box-none'}
    >
      <Animated.View style={[styles.entrance, entranceStyle]}>
        <GestureDetector gesture={tapGesture}>
          <Animated.View
            pointerEvents={hidden ? 'none' : 'auto'}
            accessibilityElementsHidden={hidden}
            importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
            accessible
            accessibilityRole="button"
            accessibilityState={{ disabled: hidden }}
            accessibilityLabel={
              nextWindow === 'balance' ? 'Open balance' : 'Open history'
            }
            onAccessibilityAction={(event) => {
              if (event.nativeEvent.actionName === 'activate' && !hidden) {
                onTrigger()
              }
            }}
            style={styles.bubble}
          >
            <BubbleGlyph window={nextWindow} />
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </Animated.View>
  )
}

IslandBubbleBase.displayName = 'IslandBubble'

export const IslandBubble = memo(IslandBubbleBase)

const styles = StyleSheet.create({
  entrance: {
    transformOrigin: 'left center',
  },
  bubble: {
    width:           BUBBLE_SIZE,
    height:          BUBBLE_SIZE,
    borderRadius:    BUBBLE_SIZE / 2,
    backgroundColor: BUBBLE_BACKGROUND,
    ...BUBBLE_STROKE,
    borderCurve:    'continuous',
    alignItems:     'center',
    justifyContent: 'center',
  },
})
