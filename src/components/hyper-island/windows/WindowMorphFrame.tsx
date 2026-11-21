import React, { useCallback, useEffect, useRef } from 'react'
import { StyleSheet } from 'react-native'
import Animated, {
  cancelAnimation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { SPRING_SWAP, SWAP } from '../constants/motion'
import { easedSegment, windowRadius } from './motion'
import { renderWindowContent } from './windowContent'
import { WindowGradient } from './WindowGradient'
import {
  WINDOW_BORDER_COLOR,
  WINDOW_BORDER_WIDTH,
  WINDOW_COLORS,
  WINDOW_CONTENT_GAP,
  WINDOW_PADDING,
  WINDOW_SHADOW,
} from './styles'
import type { IslandWindow } from './types'
import { verticalScale } from '../../../constants/scaling'

const CONTENT_OFFSET = verticalScale(6)

export interface WindowMorphFrameProps {
  from: IslandWindow
  to: IslandWindow
  cardWidth: number
  fromHeight: number
  toHeight: number
  onComplete: () => void
}

export const WindowMorphFrame: React.FC<WindowMorphFrameProps> = ({
  from,
  to,
  cardWidth,
  fromHeight,
  toHeight,
  onComplete,
}) => {
  const fromRadius = windowRadius(from)
  const toRadius = windowRadius(to)

  const progress = useSharedValue(0)
  const mountedRef = useRef(true)
  const startedRef = useRef(false)

  const innerWidth = Math.max(0, cardWidth - WINDOW_BORDER_WIDTH * 2)
  const fromInnerHeight = Math.max(
    0,
    fromHeight - WINDOW_BORDER_WIDTH * 2,
  )
  const toInnerHeight = Math.max(0, toHeight - WINDOW_BORDER_WIDTH * 2)

  const shellStyle = useAnimatedStyle(() => {
    const p = Math.min(Math.max(progress.value, 0), 1)
    return {
      height:       interpolate(p, [0, 1], [fromHeight, toHeight]),
      borderRadius: interpolate(p, [0, 1], [fromRadius, toRadius]),
    }
  })

  const outgoingContentStyle = useAnimatedStyle(() => {
    const p = progress.value
    const fade = 1 - easedSegment(p, 0, 0.48, SWAP.fadeEasing)
    return {
      opacity:   fade,
      transform: [
        { translateY: interpolate(p, [0, 0.48], [0, -CONTENT_OFFSET]) },
        { scale:      interpolate(p, [0, 0.48], [1, 0.99]) },
      ],
    }
  })

  const incomingContentStyle = useAnimatedStyle(() => {
    const p = progress.value
    const fade = easedSegment(p, 0.34, 1, SWAP.fadeEasing)
    return {
      opacity:   fade,
      transform: [
        { translateY: interpolate(p, [0.34, 1], [CONTENT_OFFSET, 0]) },
        { scale:      interpolate(p, [0.34, 1], [0.99, 1]) },
      ],
    }
  })

  const handleSettled = useCallback(() => {
    if (!mountedRef.current) return
    onComplete()
  }, [onComplete])

  useEffect(() => {
    if (startedRef.current) return
    mountedRef.current = true
    startedRef.current = true
    progress.value = 0
    progress.value = withSpring(1, SPRING_SWAP, (finished) => {
      'worklet'
      if (finished) runOnJS(handleSettled)()
    })

    return () => {
      mountedRef.current = false
      startedRef.current = false
      cancelAnimation(progress)
    }
  }, [handleSettled, progress])

  const restStyle = {
    height:          fromHeight,
    borderRadius:    fromRadius,
    backgroundColor: WINDOW_COLORS.surface,
  }

  return (
    <Animated.View
      style={[styles.frame, { width: cardWidth }, restStyle, shellStyle]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <WindowGradient />
      <Animated.View
        style={[
          styles.content,
          { width: innerWidth, height: fromInnerHeight },
          outgoingContentStyle,
        ]}
      >
        {renderWindowContent(from)}
      </Animated.View>

      <Animated.View
        style={[
          styles.content,
          { width: innerWidth, height: toInnerHeight },
          styles.contentHidden,
          incomingContentStyle,
        ]}
      >
        {renderWindowContent(to)}
      </Animated.View>
    </Animated.View>
  )
}

WindowMorphFrame.displayName = 'WindowMorphFrame'

const styles = StyleSheet.create({
  frame: {
    position:     'absolute',
    top:          0,
    left:         0,
    overflow:     'hidden',
    borderWidth:  WINDOW_BORDER_WIDTH,
    borderColor:  WINDOW_BORDER_COLOR,
    boxShadow:    WINDOW_SHADOW,
    borderCurve:  'continuous',
  },
  content: {
    position: 'absolute',
    top:      0,
    left:     0,
    padding:  WINDOW_PADDING,
    gap:      WINDOW_CONTENT_GAP,
  },
  contentHidden: {
    opacity: 0,
  },
})
