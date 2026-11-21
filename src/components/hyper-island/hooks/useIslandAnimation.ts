import { useCallback, useEffect, useRef } from 'react'
import {
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { ISLAND } from '../constants/island'
import {
  EASE_ARRIVE,
  EASE_IN_OUT,
  EASE_LEAVE,
  ENTRANCE,
  EXIT,
  SPRING_BUBBLE,
  SPRING_PILL,
  SPRING_SOFT,
} from '../constants/motion'

export interface UseIslandAnimationOptions {
  visible: boolean
  onEntered?: () => void
  onExited?: () => void
}

export const useIslandAnimation = ({
  visible,
  onEntered,
  onExited,
}: UseIslandAnimationOptions) => {
  const pillWidth = useSharedValue<number>(ISLAND.PILL.height)

  const containerOpacity = useSharedValue(0)
  const containerScale = useSharedValue<number>(ENTRANCE.scaleFrom)
  const containerTranslateY = useSharedValue<number>(ENTRANCE.translateYFrom)

  const bubbleOpacity = useSharedValue(0)
  const bubbleScale = useSharedValue<number>(ENTRANCE.bubbleScaleFrom)

  const mountedRef = useRef(true)
  const runIdRef = useRef(0)
  const shownRef = useRef(false)
  const onEnteredRef = useRef(onEntered)
  const onExitedRef = useRef(onExited)

  useEffect(() => {
    onEnteredRef.current = onEntered
    onExitedRef.current = onExited
  }, [onEntered, onExited])

  const notifyEntered = useCallback((runId: number) => {
    if (!mountedRef.current) return
    if (runId !== runIdRef.current) return
    onEnteredRef.current?.()
  }, [])

  const notifyExited = useCallback((runId: number) => {
    if (!mountedRef.current) return
    if (runId !== runIdRef.current) return
    onExitedRef.current?.()
  }, [])

  const enter = useCallback(() => {
    const runId = ++runIdRef.current

    cancelAnimation(containerOpacity)
    cancelAnimation(containerScale)
    cancelAnimation(containerTranslateY)
    cancelAnimation(pillWidth)
    cancelAnimation(bubbleOpacity)
    cancelAnimation(bubbleScale)

    containerOpacity.value = withTiming(1, {
      duration: ENTRANCE.opacityDuration,
      easing:   EASE_ARRIVE,
    })
    containerScale.value = withSpring(1, SPRING_SOFT)
    containerTranslateY.value = withSpring(0, SPRING_SOFT)

    pillWidth.value = withDelay(
      ENTRANCE.widthDelay,
      withSpring(ISLAND.PILL.width, SPRING_PILL, (finished) => {
        'worklet'
        if (finished) runOnJS(notifyEntered)(runId)
      }),
    )

    bubbleOpacity.value = withDelay(
      ENTRANCE.bubbleDelay,
      withTiming(1, {
        duration: ENTRANCE.bubbleOpacityDuration,
        easing:   EASE_ARRIVE,
      }),
    )
    bubbleScale.value = withDelay(
      ENTRANCE.bubbleDelay,
      withSpring(1, SPRING_BUBBLE),
    )
  }, [
    bubbleOpacity,
    bubbleScale,
    containerOpacity,
    containerScale,
    containerTranslateY,
    notifyEntered,
    pillWidth,
  ])

  const exit = useCallback(() => {
    const runId = ++runIdRef.current

    cancelAnimation(containerOpacity)
    cancelAnimation(containerScale)
    cancelAnimation(containerTranslateY)
    cancelAnimation(pillWidth)
    cancelAnimation(bubbleOpacity)
    cancelAnimation(bubbleScale)

    containerOpacity.value = withTiming(
      0,
      { duration: EXIT.duration, easing: EASE_LEAVE },
      (finished) => {
        'worklet'
        if (finished) runOnJS(notifyExited)(runId)
      },
    )
    containerScale.value = withTiming(EXIT.scaleTo, {
      duration: EXIT.duration,
      easing:   EASE_IN_OUT,
    })
    containerTranslateY.value = withTiming(EXIT.translateYTo, {
      duration: EXIT.duration,
      easing:   EASE_IN_OUT,
    })
    pillWidth.value = withTiming(ISLAND.PILL.height, {
      duration: EXIT.duration,
      easing:   EASE_IN_OUT,
    })
    bubbleOpacity.value = withTiming(0, {
      duration: EXIT.duration,
      easing:   EASE_LEAVE,
    })
    bubbleScale.value = withTiming(ENTRANCE.bubbleScaleFrom, {
      duration: EXIT.duration,
      easing:   EASE_IN_OUT,
    })
  }, [
    bubbleOpacity,
    bubbleScale,
    containerOpacity,
    containerScale,
    containerTranslateY,
    notifyExited,
    pillWidth,
  ])

  useEffect(() => {
    if (visible) {
      shownRef.current = true
      enter()
      return
    }

    if (!shownRef.current) return
    exit()
  }, [enter, exit, visible])

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      runIdRef.current += 1
      cancelAnimation(pillWidth)
      cancelAnimation(containerOpacity)
      cancelAnimation(containerScale)
      cancelAnimation(containerTranslateY)
      cancelAnimation(bubbleOpacity)
      cancelAnimation(bubbleScale)
    }
  }, [
    bubbleOpacity,
    bubbleScale,
    containerOpacity,
    containerScale,
    containerTranslateY,
    pillWidth,
  ])

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    transform: [
      { translateY: containerTranslateY.value },
      { scale: containerScale.value },
    ],
  }))

  return {
    pillWidth,
    containerStyle,
    bubbleOpacity,
    bubbleScale,
  }
}
