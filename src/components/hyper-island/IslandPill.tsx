import React, { memo } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated'
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler'
import { IslandProgressStroke } from './IslandProgressStroke'
import { ISLAND } from './constants/island'
import { SPRING_PRESS_IN, SPRING_PRESS_OUT } from './constants/motion'
import { verticalScale } from '../../constants/scaling'
import { usePaymentCountdown } from './hooks/usePaymentCountdown'
import { useReduceMotion } from './hooks/useReduceMotion'

const PILL_HIT_SLOP = verticalScale(6)

const PILL_WIDTH = ISLAND.PILL.width
const PILL_HEIGHT = ISLAND.PILL.height

const DEFAULT_DURATION_MS = 60000
const SWITCH_PERIOD_MS = 3000
const CROSSFADE_MS = 250
const CROSSFADE_OFFSET = verticalScale(8)
const EASE_OUT_CUBIC = Easing.out(Easing.cubic)

const FONT_FAMILY = 'SpaceGrotesk'
const TEXT_PRIMARY = '#FFFFFF'
const TEXT_SECONDARY = '#8E8E93'

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput)

const clamp01 = (n: number): number => {
  'worklet'
  return n < 0 ? 0 : n > 1 ? 1 : n
}

const elapsedMs = (progress: number, durationMs: number): number => {
  'worklet'
  return Math.round(progress * durationMs)
}

const formatClock = (totalSeconds: number): string => {
  'worklet'
  const s = totalSeconds < 0 ? 0 : Math.floor(totalSeconds)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec < 10 ? '0' : ''}${sec}`
}

interface CrossfadeStyle {
  opacity: number
  transform: [{ translateY: number }]
}

const groupStyle = (
  activeState: number,
  fade: number,
  group: number,
  reduceMotion: boolean,
): CrossfadeStyle => {
  'worklet'
  const shown = activeState === group

  if (fade >= 1) {
    return { opacity: shown ? 1 : 0, transform: [{ translateY: 0 }] }
  }

  let opacity = shown ? 1 : 0
  let translateY = 0

  if (shown) {
    opacity = fade
    translateY = reduceMotion ? 0 : (1 - fade) * CROSSFADE_OFFSET
  } else {
    opacity = 1 - fade
    translateY = reduceMotion ? 0 : -fade * CROSSFADE_OFFSET
  }

  return { opacity, transform: [{ translateY }] }
}

export interface IslandPillProps {
  pillWidth: SharedValue<number>
  onPress: () => void
  expanded: boolean
  disabled?: boolean

  recipientName?: string
  amount?: string
  durationMs?: number
  paused?: boolean
  onExpire?: () => void
}

const IslandPillBase: React.FC<IslandPillProps> = ({
  pillWidth,
  onPress,
  expanded,
  disabled = false,
  recipientName,
  amount,
  durationMs = DEFAULT_DURATION_MS,
  paused = false,
  onExpire,
}) => {
  const pressScale = useSharedValue(1)

  const surfaceStyle = useAnimatedStyle(() => ({
    width: pillWidth.value,
    transform: [{ scale: pressScale.value }],
  }))

  const tapGesture = useTapGesture({
    enabled: !disabled,
    hitSlop: {
      top:    PILL_HIT_SLOP,
      bottom: PILL_HIT_SLOP,
      left:   PILL_HIT_SLOP,
      right:  PILL_HIT_SLOP,
    },
    maxDuration: 10000,
    onBegin: () => {
      pressScale.value = withSpring(0.965, SPRING_PRESS_IN)
    },
    onActivate: () => {
      runOnJS(onPress)()
    },
    onFinalize: () => {
      pressScale.value = withSpring(1, SPRING_PRESS_OUT)
    },
  })

  const paymentMode = recipientName !== undefined

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[styles.surface, surfaceStyle]}
        accessible
        accessibilityRole="button"
        accessibilityState={{ expanded, disabled }}
        accessibilityLabel={
          expanded ? 'Close payment controls' : 'Open payment controls'
        }
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'activate' && !disabled) {
            onPress()
          }
        }}
      >
        {paymentMode && (
          <PaymentInterventionContent
            pillWidth={pillWidth}
            recipientName={recipientName}
            amount={amount ?? ''}
            durationMs={durationMs}
            paused={paused}
            onExpire={onExpire}
          />
        )}
      </Animated.View>
    </GestureDetector>
  )
}

IslandPillBase.displayName = 'IslandPill'

export const IslandPill = memo(IslandPillBase)

interface PaymentInterventionContentProps {
  pillWidth: SharedValue<number>
  recipientName: string
  amount: string
  durationMs: number
  paused: boolean
  onExpire?: () => void
}

const PaymentInterventionContentBase: React.FC<PaymentInterventionContentProps> = ({
  pillWidth,
  recipientName,
  amount,
  durationMs,
  paused,
  onExpire,
}) => {
  const { progress, durationMs: durationShared } = usePaymentCountdown({
    durationMs,
    paused,
    onExpire,
  })
  const reduceMotion = useReduceMotion()

  const activeState = useDerivedValue(() => {
    if (progress.value >= 1) return 1
    const elapsed = elapsedMs(progress.value, durationShared.value)
    return Math.floor(elapsed / SWITCH_PERIOD_MS) % 2
  })

  const fadeProgress = useDerivedValue(() => {
    if (progress.value >= 1) return 1
    const elapsed = elapsedMs(progress.value, durationShared.value)
    const boundaryIndex = Math.floor(elapsed / SWITCH_PERIOD_MS)
    if (boundaryIndex < 1) return 1
    const sinceBoundary = elapsed - boundaryIndex * SWITCH_PERIOD_MS
    return EASE_OUT_CUBIC(clamp01(sinceBoundary / CROSSFADE_MS))
  })

  const remainingSeconds = useDerivedValue(() =>
    Math.ceil(Math.round((1 - progress.value) * durationShared.value) / 1000),
  )

  const countdownProps = useAnimatedProps(() => {
    const text = formatClock(remainingSeconds.value)
    return { text, defaultValue: text }
  })

  const amountStyle = useAnimatedStyle(() =>
    groupStyle(activeState.value, fadeProgress.value, 0, reduceMotion.value),
  )
  const timerStyle = useAnimatedStyle(() =>
    groupStyle(activeState.value, fadeProgress.value, 1, reduceMotion.value),
  )

  return (
    <>
      <IslandProgressStroke
        width={PILL_WIDTH}
        height={PILL_HEIGHT}
        progress={progress}
        liveWidth={pillWidth}
      />

      <View style={styles.content} pointerEvents="none">
        <Animated.View style={[styles.textGroup, amountStyle]}>
          <Text style={styles.label} numberOfLines={1}>
            {`to ${recipientName}`}
          </Text>
          <Text style={styles.value} numberOfLines={1}>
            {amount}
          </Text>
        </Animated.View>

        <Animated.View style={[styles.textGroup, timerStyle]}>
          <Text style={styles.label} numberOfLines={1}>
            Remaining
          </Text>
          <AnimatedTextInput
            style={styles.countdown}
            animatedProps={countdownProps}
            editable={false}
            scrollEnabled={false}
            caretHidden
            selectTextOnFocus={false}
            underlineColorAndroid="transparent"
            pointerEvents="none"
            numberOfLines={1}
          />
        </Animated.View>
      </View>
    </>
  )
}

PaymentInterventionContentBase.displayName = 'PaymentInterventionContent'

const PaymentInterventionContent = memo(PaymentInterventionContentBase)

const styles = StyleSheet.create({
  surface: {
    height:          PILL_HEIGHT,
    borderRadius:    ISLAND.PILL.radius,
    backgroundColor: '#000000',
    borderCurve:     'continuous',
    overflow:        'hidden',
  },

  content: {
    position:       'absolute',
    top:            0,
    left:           0,
    right:          0,
    bottom:         0,
    alignItems:     'center',
    justifyContent: 'center',
  },

  textGroup: {
    position:       'absolute',
    top:            0,
    left:           verticalScale(14),
    right:          verticalScale(14),
    bottom:         0,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },

  label: {
    color:      TEXT_SECONDARY,
    fontFamily: FONT_FAMILY,
    fontSize:   verticalScale(11),
    fontWeight: '400',
  },

  value: {
    color:      TEXT_PRIMARY,
    fontFamily: FONT_FAMILY,
    fontSize:   verticalScale(15),
    fontWeight: '600',
  },

  countdown: {
    color:             TEXT_PRIMARY,
    fontFamily:        FONT_FAMILY,
    fontSize:          verticalScale(15),
    fontWeight:        '600',
    fontVariant:       ['tabular-nums'],
    textAlign:         'right',
    padding:           0,
    margin:            0,
    includeFontPadding: false,
  },
})
