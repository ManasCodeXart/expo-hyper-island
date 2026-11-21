import React, { useCallback, useEffect, useRef, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { StyleSheet, View } from 'react-native'
import Animated, {
  cancelAnimation,
  Extrapolation,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import {
  BUBBLE_BACKGROUND,
  BUBBLE_BORDER,
  BUBBLE_BORDER_WIDTH,
  BUBBLE_SIZE,
  BUBBLE_STROKE,
  BubbleGlyph,
} from '../IslandGlyphs'
import type { MorphSizeMap } from '../../../constants/morphTypes'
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
  WINDOW_RADIUS,
  WINDOW_SHADOW,
  WINDOW_SHADOW_ALPHA,
  WINDOW_SHADOW_BLUR_RADIUS,
  WINDOW_SHADOW_OFFSET_Y,
} from './styles'
import { nextBubbleWindow } from './types'
import type { BubbleWindow, IslandWindow } from './types'

export interface BubbleSwapFrameProps {
  from: IslandWindow | null
  to: BubbleWindow | null
  cardWidth: number
  fromHeight: number
  sizes: MorphSizeMap
  pillWidth: number
  pillHeight: number
  gap: number
  bubbleMargin: number
  bubbleYielded: SharedValue<number>
  onComplete: () => void
}

export const BubbleSwapFrame: React.FC<BubbleSwapFrameProps> = ({
  from,
  to,
  cardWidth,
  fromHeight,
  sizes,
  pillWidth,
  pillHeight,
  gap,
  bubbleMargin,
  bubbleYielded,
  onComplete,
}) => {
  const outgoingRadius = from === null ? WINDOW_RADIUS : windowRadius(from)
  const incomingRadius = to === null ? WINDOW_RADIUS : windowRadius(to)

  const measuredHeight = to === null ? undefined : sizes[to]?.h
  const premeasuredHeight =
    typeof measuredHeight === 'number' &&
    Number.isFinite(measuredHeight) &&
    measuredHeight > 0
      ? measuredHeight
      : 0

  const measuredFromHeight = from === null ? undefined : sizes[from]?.h
  const fallbackFromHeight =
    typeof measuredFromHeight === 'number' &&
    Number.isFinite(measuredFromHeight) &&
    measuredFromHeight > 0
      ? measuredFromHeight
      : 0
  const effectiveFromHeight = fromHeight > 0 ? fromHeight : fallbackFromHeight
  const [contentHeight, setContentHeight] = useState(() =>
    premeasuredHeight > WINDOW_BORDER_WIDTH * 2
      ? premeasuredHeight - WINDOW_BORDER_WIDTH * 2
      : 0,
  )

  const startedRef = useRef(false)
  const mountedRef = useRef(true)
  const shapeSettledRef = useRef(false)
  const contentSettledRef = useRef(false)

  const progress = useSharedValue(0)
  const contentOpacity = useSharedValue(0)
  const contentY = useSharedValue<number>(SWAP.contentOffset)
  const contentStarted = useSharedValue(false)
  const toShared = useSharedValue(to)

  useEffect(() => {
    toShared.value = to
  }, [to, toShared])

  const contentWidth = Math.max(0, cardWidth - WINDOW_BORDER_WIDTH * 2)
  const toHeight =
    contentHeight > 0
      ? contentHeight + WINDOW_BORDER_WIDTH * 2
      : premeasuredHeight

  const bubbleX = (pillWidth + cardWidth) / 2 + bubbleMargin
  const bubbleY = -(pillHeight + gap)

  const geometry = useSharedValue({
    bubbleX,
    bubbleY,
    cardWidth,
    effectiveFromHeight,
    toHeight,
  })

  useEffect(() => {
    geometry.value = {
      bubbleX,
      bubbleY,
      cardWidth,
      effectiveFromHeight,
      toHeight,
    }
  }, [bubbleX, bubbleY, cardWidth, effectiveFromHeight, toHeight, geometry])

  const outgoingFrameStyle = useAnimatedStyle(() => {
    const p = Math.min(Math.max(progress.value, 0), 1)
    const {
      bubbleX: bx,
      bubbleY: by,
      cardWidth: width,
      effectiveFromHeight: fromValue,
    } = geometry.value
    return {
      width:           interpolate(p, [0, 1], [width, BUBBLE_SIZE]),
      height:          interpolate(p, [0, 1], [fromValue, BUBBLE_SIZE]),
      borderRadius:    interpolate(p, [0, 1], [outgoingRadius, BUBBLE_SIZE / 2]),
      backgroundColor: interpolateColor(
        p,
        [0, 1],
        [WINDOW_COLORS.surface, BUBBLE_BACKGROUND],
      ),
      borderWidth: interpolate(
        p,
        [0, 1],
        [WINDOW_BORDER_WIDTH, BUBBLE_BORDER_WIDTH],
      ),
      borderColor: interpolateColor(
        p,
        [0, 1],
        [WINDOW_BORDER_COLOR, BUBBLE_BORDER],
      ),
      boxShadow: `0px ${WINDOW_SHADOW_OFFSET_Y}px ${WINDOW_SHADOW_BLUR_RADIUS}px rgba(0, 0, 0, ${interpolate(p, [0, 1], [WINDOW_SHADOW_ALPHA, 0])})`,
      transform: [
        { translateX: interpolate(p, [0, 1], [0, bx]) },
        { translateY: interpolate(p, [0, 1], [0, by]) },
      ],
    }
  })

  const incomingFrameStyle = useAnimatedStyle(() => {
    const p = Math.min(Math.max(progress.value, 0), 1)
    const {
      bubbleX: bx,
      bubbleY: by,
      cardWidth: width,
      toHeight: toValue,
    } = geometry.value
    return {
      width:           interpolate(p, [0, 1], [BUBBLE_SIZE, width]),
      height:          interpolate(p, [0, 1], [BUBBLE_SIZE, toValue]),
      borderRadius:    interpolate(p, [0, 1], [BUBBLE_SIZE / 2, incomingRadius]),
      backgroundColor: interpolateColor(
        p,
        [0, 1],
        [BUBBLE_BACKGROUND, WINDOW_COLORS.surface],
      ),
      borderWidth: interpolate(
        p,
        [0, 1],
        [BUBBLE_BORDER_WIDTH, WINDOW_BORDER_WIDTH],
      ),
      borderColor: interpolateColor(
        p,
        [0, 1],
        [BUBBLE_BORDER, WINDOW_BORDER_COLOR],
      ),
      boxShadow: `0px ${WINDOW_SHADOW_OFFSET_Y}px ${WINDOW_SHADOW_BLUR_RADIUS}px rgba(0, 0, 0, ${interpolate(p, [0, 1], [0, WINDOW_SHADOW_ALPHA])})`,
      transform: [
        { translateX: interpolate(p, [0, 1], [bx, 0]) },
        { translateY: interpolate(p, [0, 1], [by, 0]) },
      ],
    }
  })

  const standInPositionStyle = useAnimatedStyle(() => {
    const { bubbleX: bx, bubbleY: by } = geometry.value
    return {
      transform: [
        { translateX: bx },
        { translateY: by },
      ],
    }
  })

  const openStandInGlyphStyle = useAnimatedStyle(() => ({
    opacity: easedSegment(progress.value, 0.25, 0.65, SWAP.fadeEasing),
  }))

  const dismissStandInStyle = useAnimatedStyle(() => ({
    opacity: 1 - easedSegment(progress.value, 0.82, 1, SWAP.fadeEasing),
  }))

  const outgoingContentStyle = useAnimatedStyle(() => ({
    opacity: 1 - easedSegment(progress.value, 0, 0.45, SWAP.fadeEasing),
  }))

  const outgoingGlyphStyle = useAnimatedStyle(() => ({
    opacity: easedSegment(progress.value, 0.8, 1, SWAP.fadeEasing),
  }))

  const incomingGlyphStyle = useAnimatedStyle(() => ({
    opacity: 1 - easedSegment(progress.value, 0, 0.35, SWAP.fadeEasing),
  }))

  const incomingContentStyle = useAnimatedStyle(() => ({
    opacity:   contentOpacity.value,
    transform: [{ translateY: contentY.value }],
  }))

  const outgoingGradientStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.45], [1, 0], Extrapolation.CLAMP),
  }))

  const incomingGradientStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.55, 1], [0, 1], Extrapolation.CLAMP),
  }))

  const handleContentLayout = useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout
    if (!Number.isFinite(height) || height < 0) return
    setContentHeight((prev) => (Math.abs(prev - height) < 0.5 ? prev : height))
  }, [])

  const finishSwap = useCallback(() => {
    if (!mountedRef.current) return
    if (!shapeSettledRef.current || !contentSettledRef.current) return
    onComplete()
  }, [onComplete])

  const notifyComplete = useCallback(() => {
    if (!mountedRef.current) return
    onComplete()
  }, [onComplete])

  const handleShapeSettled = useCallback(() => {
    shapeSettledRef.current = true
    finishSwap()
  }, [finishSwap])

  const handleContentSettled = useCallback(() => {
    contentSettledRef.current = true
    finishSwap()
  }, [finishSwap])

  useAnimatedReaction(
    () => progress.value,
    (value) => {
      if (toShared.value === null) return
      if (contentStarted.value || value < SWAP.contentStartAt) return
      contentStarted.value = true

      const config = {
        duration: SWAP.contentDuration,
        easing:   SWAP.contentEasing,
      }

      contentOpacity.value = withTiming(1, config)
      contentY.value = withTiming(0, config, (finished) => {
        'worklet'
        if (finished) runOnJS(handleContentSettled)()
      })
    },
  )

  const readyHeight = to === null ? effectiveFromHeight : toHeight

  useEffect(() => {
    if (startedRef.current) return
    if (readyHeight <= 0) return

    startedRef.current = true
    progress.value = 0
    contentOpacity.value = 0
    contentY.value = SWAP.contentOffset
    contentStarted.value = false

    progress.value = withSpring(1, SPRING_SWAP, (finished) => {
      'worklet'
      if (!finished) return
      bubbleYielded.value = 0
      if (to === null) runOnJS(notifyComplete)()
      else runOnJS(handleShapeSettled)()
    })
  }, [
    bubbleYielded,
    contentOpacity,
    contentStarted,
    contentY,
    handleShapeSettled,
    notifyComplete,
    progress,
    readyHeight,
    to,
  ])

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      startedRef.current = false
      cancelAnimation(progress)
      cancelAnimation(contentOpacity)
      cancelAnimation(contentY)
    }
  }, [contentOpacity, contentY, progress])

  const outgoingRestStyle = {
    width:           cardWidth,
    height:          effectiveFromHeight,
    borderRadius:    outgoingRadius,
    backgroundColor: WINDOW_COLORS.surface,
    borderWidth:     WINDOW_BORDER_WIDTH,
    borderColor:     WINDOW_BORDER_COLOR,
    boxShadow:       WINDOW_SHADOW,
  }
  const incomingRestStyle = {
    width:           BUBBLE_SIZE,
    height:          BUBBLE_SIZE,
    borderRadius:    BUBBLE_SIZE / 2,
    backgroundColor: BUBBLE_BACKGROUND,
    ...BUBBLE_STROKE,
    transform: [
      { translateX: bubbleX },
      { translateY: bubbleY },
    ],
  }
  const standInRestStyle = {
    width:           BUBBLE_SIZE,
    height:          BUBBLE_SIZE,
    borderRadius:    BUBBLE_SIZE / 2,
    backgroundColor: BUBBLE_BACKGROUND,
    ...BUBBLE_STROKE,
    transform: [
      { translateX: bubbleX },
      { translateY: bubbleY },
    ],
  }

  return (
    <>
      {from === null && to !== null && (
        <Animated.View
          style={[styles.frame, standInRestStyle, standInPositionStyle]}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View style={styles.glyphCenter} pointerEvents="none">
            <Animated.View style={[styles.glyphHidden, openStandInGlyphStyle]}>
              <BubbleGlyph window={nextBubbleWindow(to)} />
            </Animated.View>
          </View>
        </Animated.View>
      )}

      {from !== null && to === null && (
        <Animated.View
          style={[
            styles.frame,
            standInRestStyle,
            standInPositionStyle,
            dismissStandInStyle,
          ]}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View style={styles.glyphCenter} pointerEvents="none">
            <BubbleGlyph window={nextBubbleWindow(from)} />
          </View>
        </Animated.View>
      )}

      {from !== null && (
        <Animated.View
          style={[styles.frame, outgoingRestStyle, outgoingFrameStyle]}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Animated.View
            style={[StyleSheet.absoluteFill, outgoingGradientStyle]}
            pointerEvents="none"
          >
            <WindowGradient />
          </Animated.View>
          <Animated.View
            style={[
              styles.content,
              {
                width:  contentWidth,
                height:
                  effectiveFromHeight > WINDOW_BORDER_WIDTH * 2
                    ? effectiveFromHeight - WINDOW_BORDER_WIDTH * 2
                    : undefined,
              },
              outgoingContentStyle,
            ]}
          >
            {renderWindowContent(from)}
          </Animated.View>

          <View style={styles.glyphCenter} pointerEvents="none">
            <Animated.View style={[styles.glyphHidden, outgoingGlyphStyle]}>
              <BubbleGlyph window={nextBubbleWindow(to)} />
            </Animated.View>
          </View>
        </Animated.View>
      )}

      {to !== null && (
        <Animated.View
          style={[styles.frame, incomingRestStyle, incomingFrameStyle]}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Animated.View
            style={[StyleSheet.absoluteFill, incomingGradientStyle]}
            pointerEvents="none"
          >
            <WindowGradient />
          </Animated.View>
          <Animated.View
            style={[
              styles.content,
              {
                width:  contentWidth,
                height: contentHeight > 0 ? contentHeight : undefined,
              },
              styles.contentHidden,
              incomingContentStyle,
            ]}
            onLayout={handleContentLayout}
          >
            {renderWindowContent(to)}
          </Animated.View>

          <View style={styles.glyphCenter} pointerEvents="none">
            <Animated.View style={incomingGlyphStyle}>
              <BubbleGlyph window={to} />
            </Animated.View>
          </View>
        </Animated.View>
      )}
    </>
  )
}

BubbleSwapFrame.displayName = 'BubbleSwapFrame'

const styles = StyleSheet.create({
  frame: {
    position:    'absolute',
    top:         0,
    left:        0,
    overflow:    'hidden',
    borderCurve: 'continuous',
    borderColor: BUBBLE_BORDER,
  },
  content: {
    position: 'absolute',
    top:      0,
    left:     0,
    padding:  WINDOW_PADDING,
    gap:      WINDOW_CONTENT_GAP,
  },
  glyphCenter: {
    position:       'absolute',
    top:            0,
    left:           0,
    right:          0,
    bottom:         0,
    alignItems:     'center',
    justifyContent: 'center',
  },
  glyphHidden: {
    opacity: 0,
  },
  contentHidden: {
    opacity: 0,
  },
})
