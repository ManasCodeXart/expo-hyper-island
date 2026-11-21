import React, {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { StyleSheet } from 'react-native'
import Animated, {
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { BUBBLE_MARGIN } from '../IslandGlyphs'
import {
  CROSSFADE,
  EASE_ARRIVE,
  EASE_LEAVE,
  SPRING_SOFT,
} from '../constants/motion'
import { useMorphSizeMap } from '../../../hooks/useMorphSizeMap'
import { BubbleSwapFrame } from './BubbleSwapFrame'
import { ControlsMorphCard } from './ControlsMorphCard'
import type { ControlsMorphMode } from './ControlsMorphCard'
import { WindowContentPreload } from './WindowContentPreload'
import { WindowMorphFrame } from './WindowMorphFrame'
import type { MorphSizeMap } from '../../../constants/morphTypes'
import type {
  BubbleWindow,
  IslandInteractionState,
  IslandWindow,
  WindowTrigger,
} from './types'

const swapFromHeight = (from: IslandWindow | null, sizes: MorphSizeMap) => {
  const sized = from === null ? undefined : sizes[from]?.h
  return typeof sized === 'number' && Number.isFinite(sized) && sized > 0
    ? sized
    : 0
}

interface SwapState {
  from: IslandWindow | null
  to: BubbleWindow | null
  fromHeight: number
}

interface WindowMorphState {
  from: IslandWindow
  to: IslandWindow
  fromHeight: number
  toHeight: number
}

export interface IslandWindowHostProps {
  activeWindow: IslandWindow | null
  lastTrigger: WindowTrigger | null
  width: number
  pillWidth: number
  pillHeight: number
  cardGap: number
  bubbleYielded: SharedValue<number>
  onInteractionChange?: (state: IslandInteractionState) => void
  style?: StyleProp<ViewStyle>
}

const IslandWindowHostBase: React.FC<IslandWindowHostProps> = ({
  activeWindow,
  lastTrigger,
  width,
  pillWidth,
  pillHeight,
  cardGap,
  bubbleYielded,
  onInteractionChange,
  style,
}) => {
  const [rendered, setRendered] = useState<IslandWindow | null>(null)
  const [enterToken, setEnterToken] = useState(0)
  const [swap, setSwap] = useState<SwapState | null>(null)
  const [windowMorph, setWindowMorph] = useState<WindowMorphState | null>(null)
  const [controlsAnimating, setControlsAnimating] = useState(false)

  const { measure, sizes } = useMorphSizeMap()

  const targetRef = useRef<IslandWindow | null>(activeWindow)
  const exitingRef = useRef(false)
  const swapRef = useRef<SwapState | null>(null)
  const windowMorphRef = useRef<WindowMorphState | null>(null)
  const skipEnterRef = useRef(false)

  const mountedRef = useRef(true)
  const crossfadeIdRef = useRef(0)

  const opacity = useSharedValue(1)
  const translateY = useSharedValue(0)
  const scale = useSharedValue(1)

  const visible = rendered ?? activeWindow
  const overlayActive = swap !== null || windowMorph !== null

  const isOpeningControls = rendered === null && activeWindow === 'controls'
  const isClosingControls = rendered === 'controls' && activeWindow === null

  const controlsMorphMode: ControlsMorphMode = isOpeningControls
    ? 'opening'
    : isClosingControls
      ? 'closing'
      : 'settled'

  const openingControlsRef = useRef(false)

  useEffect(() => {
    openingControlsRef.current = isOpeningControls
  }, [isOpeningControls])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }))

  const resetCrossfade = useCallback(() => {
    crossfadeIdRef.current += 1
    opacity.value = 1
    translateY.value = 0
    scale.value = 1
  }, [opacity, scale, translateY])

  const handleEntered = useCallback((runId: number) => {
    if (!mountedRef.current) return
    if (runId !== crossfadeIdRef.current) return
    if (exitingRef.current) return
    if (swapRef.current || windowMorphRef.current) return
    const target = targetRef.current
    if (target !== null) setRendered(target)
  }, [])

  const handleMorphOpened = useCallback(() => {
    if (!mountedRef.current) return
    if (swapRef.current || windowMorphRef.current) return
    if (targetRef.current !== 'controls') return
    setRendered('controls')
  }, [])

  const handleMorphClosed = useCallback(() => {
    if (!mountedRef.current) return
    if (swapRef.current || windowMorphRef.current) return
    if (targetRef.current !== null) return
    setRendered(null)
  }, [])

  const handleSwapComplete = useCallback(() => {
    if (!mountedRef.current) return
    const active = swapRef.current
    if (!active) return

    swapRef.current = null
    skipEnterRef.current = active.from !== null && active.to !== null
    setSwap(null)
    setRendered(active.to)
  }, [])

  const handleWindowMorphComplete = useCallback(() => {
    if (!mountedRef.current) return
    const morph = windowMorphRef.current
    if (!morph) return

    windowMorphRef.current = null
    skipEnterRef.current = true
    setWindowMorph(null)
    setRendered(morph.to)
  }, [])

  const runExit = useCallback(
    (onDone: () => void) => {
      const runId = crossfadeIdRef.current + 1
      crossfadeIdRef.current = runId

      const finish = () => {
        if (runId !== crossfadeIdRef.current) return
        onDone()
      }

      const config = { duration: CROSSFADE.outDuration, easing: EASE_LEAVE }
      opacity.value = withTiming(0, config, (finished) => {
        'worklet'
        if (finished) runOnJS(finish)()
      })
      translateY.value = withTiming(CROSSFADE.outOffset, config)
      scale.value = withTiming(CROSSFADE.outScale, config)
    },
    [opacity, scale, translateY],
  )

  useEffect(() => {
    if (!isOpeningControls) return
    resetCrossfade()
  }, [isOpeningControls, resetCrossfade])

  useLayoutEffect(() => {
    if (swap === null) return
    bubbleYielded.value = 1

    return () => {
      bubbleYielded.value = 0
    }
  }, [bubbleYielded, swap])

  useEffect(() => {
    targetRef.current = activeWindow

    if (swapRef.current || windowMorphRef.current) return
    if (rendered === activeWindow) return
    if (isOpeningControls || isClosingControls) return

    const fromHeight = swapFromHeight(rendered, sizes)

    const beginSwap = (to: BubbleWindow | null) => {
      cancelAnimation(opacity)
      cancelAnimation(translateY)
      cancelAnimation(scale)
      exitingRef.current = false
      resetCrossfade()

      skipEnterRef.current = false

      const nextSwap: SwapState = {
        from: rendered,
        to,
        fromHeight,
      }
      swapRef.current = nextSwap
      setSwap(nextSwap)
    }

    if (lastTrigger === 'bubble' && activeWindow !== null) {
      const incomingHeight = sizes[activeWindow]?.h ?? 0
      if ((rendered === null || fromHeight > 0) && incomingHeight > 0) {
        beginSwap(activeWindow as BubbleWindow)
        return
      }
    }

    if (
      lastTrigger === 'dismiss' &&
      activeWindow === null &&
      rendered !== null &&
      rendered !== 'controls' &&
      fromHeight > 0
    ) {
      beginSwap(null)
      return
    }

    if (rendered === null) return

    const targetHeight =
      activeWindow === null ? 0 : (sizes[activeWindow]?.h ?? 0)
    if (activeWindow !== null && targetHeight > 0 && fromHeight > 0) {
      cancelAnimation(opacity)
      cancelAnimation(translateY)
      cancelAnimation(scale)
      exitingRef.current = false
      resetCrossfade()
      skipEnterRef.current = false

      const nextMorph: WindowMorphState = {
        from: rendered,
        to: activeWindow,
        fromHeight,
        toHeight: targetHeight,
      }
      windowMorphRef.current = nextMorph
      setWindowMorph(nextMorph)
      return
    }

    if (exitingRef.current) return
    exitingRef.current = true
    skipEnterRef.current = false
    runExit(() => {
      if (!mountedRef.current) return
      exitingRef.current = false
      const next = targetRef.current
      setRendered(next)
      if (next !== null) setEnterToken((token) => token + 1)
    })
  }, [
    activeWindow,
    rendered,
    lastTrigger,
    isOpeningControls,
    isClosingControls,
    runExit,
    resetCrossfade,
    opacity,
    scale,
    sizes,
    translateY,
  ])

  useEffect(() => {
    if (swapRef.current || windowMorphRef.current) return
    if (openingControlsRef.current) return
    if (visible === null) return
    if (exitingRef.current) return

    if (skipEnterRef.current) {
      skipEnterRef.current = false
      resetCrossfade()
      return
    }

    const runId = crossfadeIdRef.current + 1
    crossfadeIdRef.current = runId

    opacity.value = 0
    translateY.value = CROSSFADE.inOffset
    scale.value = CROSSFADE.inScale

    opacity.value = withTiming(
      1,
      { duration: CROSSFADE.inDuration, easing: EASE_ARRIVE },
      (finished) => {
        'worklet'
        if (finished) runOnJS(handleEntered)(runId)
      },
    )
    translateY.value = withSpring(0, SPRING_SOFT)
    scale.value = withSpring(1, SPRING_SOFT)
  }, [
    visible,
    enterToken,
    handleEntered,
    opacity,
    scale,
    translateY,
    resetCrossfade,
  ])

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      crossfadeIdRef.current += 1
      cancelAnimation(opacity)
      cancelAnimation(translateY)
      cancelAnimation(scale)
      bubbleYielded.value = 0
    }
  }, [bubbleYielded, opacity, scale, translateY])

  const preloadKey: BubbleWindow | null = overlayActive
    ? null
    : visible === 'balance' || visible === 'history'
      ? visible
      : null

  const showControlsCard =
    !overlayActive &&
    (visible === 'controls' || (rendered === null && activeWindow === null))

  const controlsCardOpen = visible === 'controls' && !isClosingControls

  const bubbleLocked =
    showControlsCard &&
    (controlsAnimating || controlsMorphMode !== 'settled')

  useLayoutEffect(() => {
    onInteractionChange?.({ bubbleLocked, overlay: overlayActive })
  }, [bubbleLocked, onInteractionChange, overlayActive])

  return (
    <Animated.View
      style={[
        styles.host,
        { width },
        style,
        overlayActive && styles.overlayLayer,
        animatedStyle,
      ]}
    >
      <WindowContentPreload
        activeKey={preloadKey}
        cardWidth={width}
        interactive={!overlayActive}
        onMeasure={measure}
      />

      {swap !== null ? (
        <BubbleSwapFrame
          from={swap.from}
          to={swap.to}
          cardWidth={width}
          fromHeight={swap.fromHeight}
          sizes={sizes}
          pillWidth={pillWidth}
          pillHeight={pillHeight}
          gap={cardGap}
          bubbleMargin={BUBBLE_MARGIN}
          bubbleYielded={bubbleYielded}
          onComplete={handleSwapComplete}
        />
      ) : windowMorph !== null ? (
        <WindowMorphFrame
          from={windowMorph.from}
          to={windowMorph.to}
          cardWidth={width}
          fromHeight={windowMorph.fromHeight}
          toHeight={windowMorph.toHeight}
          onComplete={handleWindowMorphComplete}
        />
      ) : showControlsCard ? (
        <ControlsMorphCard
          mode={controlsMorphMode}
          open={controlsCardOpen}
          pillHeight={pillHeight}
          cardWidth={width}
          sizes={sizes}
          onMeasure={measure}
          onOpened={handleMorphOpened}
          onClosed={handleMorphClosed}
          onAnimatingChange={setControlsAnimating}
        />
      ) : null}
    </Animated.View>
  )
}

IslandWindowHostBase.displayName = 'IslandWindowHost'

export const IslandWindowHost = memo(IslandWindowHostBase)

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
  },
  overlayLayer: {
    zIndex: 2,
  },
})
