import React, { memo, useCallback, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { MorphContentLayer } from '../../../components/MorphContentLayer'
import { MorphStaggerItem } from '../../../components/MorphStaggerItem'
import { useMorphBox } from '../../../hooks/useMorphBox'
import type {
  MorphMeasure,
  MorphSize,
  MorphSizeMap,
} from '../../../constants/morphTypes'
import { ControlsContent } from './ControlsWindow'
import { WindowGradient } from './WindowGradient'
import {
  WINDOW_BORDER_COLOR,
  WINDOW_BORDER_WIDTH,
  WINDOW_COLORS,
  WINDOW_CONTENT_GAP,
  WINDOW_PADDING,
  WINDOW_RADIUS,
  WINDOW_SHADOW,
} from './styles'

export type ControlsMorphMode = 'opening' | 'closing' | 'settled'

const CONTROLS_KEY = 'controls'

const COLLAPSED_SIZE: MorphSize = { w: 1, h: 1 }

export interface ControlsMorphCardProps {
  mode: ControlsMorphMode
  open: boolean
  pillHeight: number
  cardWidth: number
  sizes: MorphSizeMap
  onMeasure: MorphMeasure
  onOpened: () => void
  onClosed: () => void
  onAnimatingChange?: (animating: boolean) => void
}

const ControlsMorphCardBase: React.FC<ControlsMorphCardProps> = ({
  mode,
  open,
  pillHeight,
  cardWidth,
  sizes,
  onMeasure,
  onOpened,
  onClosed,
  onAnimatingChange,
}) => {
  const [mountedSettled] = useState(mode === 'settled' && open)

  const [armed, setArmed] = useState(mode !== 'opening')

  useEffect(() => {
    if (armed) return
    const frame = requestAnimationFrame(() => setArmed(true))
    return () => cancelAnimationFrame(frame)
  }, [armed])

  const activeKey = open && armed ? CONTROLS_KEY : null
  const active = activeKey !== null

  const handleCollapseComplete = useCallback(() => {
    onClosed()
  }, [onClosed])

  const { boxStyle, openProgress } = useMorphBox({
    activeKey,
    collapsedSize: COLLAPSED_SIZE,
    mode: 'replace',
    minWidth: cardWidth,
    onCollapseComplete: mode === 'closing' ? handleCollapseComplete : undefined,
    seedOpen: mode === 'settled' && open,
    sizes,
  })

  useEffect(() => {
    if (mountedSettled) openProgress.value = 1
  }, [mountedSettled, openProgress])

  const openNotified = useSharedValue(false)

  useAnimatedReaction(
    () => openProgress.value,
    (value) => {
      if (value <= 0) {
        openNotified.value = false
        return
      }
      if (value < 1 || openNotified.value) return
      openNotified.value = true
      runOnJS(onOpened)()
    },
  )

  const lastAnimating = useSharedValue(false)
  const notifyAnimating = useCallback(
    (animating: boolean) => {
      onAnimatingChange?.(animating)
    },
    [onAnimatingChange],
  )

  useAnimatedReaction(
    () => openProgress.value > 0.001 && openProgress.value < 0.999,
    (animating) => {
      if (lastAnimating.value === animating) return
      lastAnimating.value = animating
      runOnJS(notifyAnimating)(animating)
    },
  )

  useEffect(
    () => () => notifyAnimating(false),
    [notifyAnimating],
  )

  const radiusStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      openProgress.value,
      [0, 0.06],
      [0, 1],
      Extrapolation.CLAMP,
    ),
    borderRadius: interpolate(
      openProgress.value,
      [0, 1],
      [pillHeight / 2, WINDOW_RADIUS],
    ),
  }))

  const handleMeasure = useCallback(
    (key: string, w: number, h: number) => {
      const measuredW = w + WINDOW_BORDER_WIDTH * 2
      const measuredH = h + WINDOW_BORDER_WIDTH * 2
      onMeasure(key, measuredW, measuredH)
    },
    [onMeasure],
  )

  const contentWidth = Math.max(0, cardWidth - WINDOW_BORDER_WIDTH * 2)

  const wrapAction = useCallback(
    (index: number, node: React.ReactNode) =>
      mountedSettled ? (
        node
      ) : (
        <MorphStaggerItem active={active} index={index}>
          {node}
        </MorphStaggerItem>
      ),
    [active, mountedSettled],
  )

  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={[styles.card, boxStyle, radiusStyle]}
    >
      <WindowGradient />
      <MorphContentLayer
        active={active}
        contentKey={CONTROLS_KEY}
        onMeasure={handleMeasure}
      >
        <View style={[styles.content, { width: contentWidth }]}>
          <ControlsContent wrapAction={wrapAction} />
        </View>
      </MorphContentLayer>
    </Animated.View>
  )
}

ControlsMorphCardBase.displayName = 'ControlsMorphCard'

export const ControlsMorphCard = memo(ControlsMorphCardBase)

const styles = StyleSheet.create({
  card: {
    alignSelf:       'center',
    backgroundColor: WINDOW_COLORS.surface,
    borderWidth:     WINDOW_BORDER_WIDTH,
    borderColor:     WINDOW_BORDER_COLOR,
    boxShadow:       WINDOW_SHADOW,
    borderRadius:    WINDOW_RADIUS,
    borderCurve:     'continuous',
    overflow:        'hidden',
  },
  content: {
    padding: WINDOW_PADDING,
    gap:     WINDOW_CONTENT_GAP,
  },
})
