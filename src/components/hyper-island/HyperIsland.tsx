import React, { useCallback, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { ISLAND } from './constants/island'
import { verticalScale } from '../../constants/scaling'
import { useIslandAnimation } from './hooks/useIslandAnimation'
import { IslandBubble } from './IslandBubble'
import { BUBBLE_MARGIN } from './IslandGlyphs'
import { IslandPill } from './IslandPill'
import { IslandWindowHost } from './windows/IslandWindowHost'
import type {
  IslandInteractionState,
  IslandWindow,
  WindowTrigger,
} from './windows/types'
import { nextBubbleWindow, windowForPillPress } from './windows/types'

const WINDOW_WIDTH = verticalScale(320)
const WINDOW_GAP = verticalScale(10)

const PILL_WIDTH = ISLAND.PILL.width
const PILL_HEIGHT = ISLAND.PILL.height

const HOST_STYLE = {
  top:  PILL_HEIGHT + WINDOW_GAP,
  left: (PILL_WIDTH - WINDOW_WIDTH) / 2,
} as const

export interface HyperIslandProps {
  visible?: boolean
  onTrigger?: () => void
  onBubbleTrigger?: () => void
  onExited?: () => void

  recipientName?: string
  amount?: string
  durationMs?: number
  paused?: boolean
  onExpire?: () => void
}

export const HyperIsland: React.FC<HyperIslandProps> = ({
  visible = true,
  onTrigger,
  onBubbleTrigger,
  onExited,
  recipientName,
  amount,
  durationMs = 60000,
  paused = false,
  onExpire,
}) => {
  const { pillWidth, containerStyle, bubbleOpacity, bubbleScale } =
    useIslandAnimation({
      visible,
      onExited,
    })

  const [activeWindow, setActiveWindow] = useState<IslandWindow | null>(null)
  const [lastTrigger, setLastTrigger] = useState<WindowTrigger | null>(null)
  const [overlayActive, setOverlayActive] = useState(false)
  const [controlsMorphLock, setControlsMorphLock] = useState(false)

  const applyPillPress = useCallback(() => {
    setLastTrigger('pill')
    setActiveWindow((current) => windowForPillPress(current))
  }, [])

  const handlePillPress = useCallback(() => {
    if (!visible || overlayActive) return
    applyPillPress()
    onTrigger?.()
  }, [applyPillPress, onTrigger, overlayActive, visible])

  const bubbleNextWindow = nextBubbleWindow(activeWindow)

  const bubbleLocked = overlayActive || controlsMorphLock

  const handleBubblePress = useCallback(() => {
    if (!visible || bubbleLocked) return
    setLastTrigger('bubble')
    setActiveWindow((current) => nextBubbleWindow(current))
    onBubbleTrigger?.()
  }, [bubbleLocked, onBubbleTrigger, visible])

  const handleBackdropPress = useCallback(() => {
    if (!visible || overlayActive) return
    if (activeWindow === null) return

    if (activeWindow === 'controls') {
      applyPillPress()
      return
    }

    setLastTrigger('dismiss')
    setActiveWindow(null)
  }, [activeWindow, applyPillPress, overlayActive, visible])

  const bubbleYielded = useSharedValue(0)

  const handleInteractionChange = useCallback(
    (state: IslandInteractionState) => {
      setOverlayActive(state.overlay)
      setControlsMorphLock(state.bubbleLocked)
    },
    [],
  )

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={visible ? 'box-none' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
    >
      {visible && activeWindow !== null && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleBackdropPress}
          accessible={false}
          importantForAccessibility="no"
        />
      )}

      <Animated.View
        style={[styles.islandWrapper, containerStyle]}
        pointerEvents="box-none"
      >
        <IslandWindowHost
          activeWindow={activeWindow}
          lastTrigger={lastTrigger}
          width={WINDOW_WIDTH}
          pillWidth={PILL_WIDTH}
          pillHeight={PILL_HEIGHT}
          cardGap={WINDOW_GAP}
          bubbleYielded={bubbleYielded}
          onInteractionChange={handleInteractionChange}
          style={HOST_STYLE}
        />

        <IslandPill
          pillWidth={pillWidth}
          onPress={handlePillPress}
          expanded={activeWindow === 'controls'}
          disabled={!visible}
          recipientName={recipientName}
          amount={amount}
          durationMs={durationMs}
          paused={paused || !visible}
          onExpire={onExpire}
        />

        <IslandBubble
          nextWindow={bubbleNextWindow}
          onTrigger={handleBubblePress}
          hidden={bubbleLocked}
          bubbleYielded={bubbleYielded}
          entranceOpacity={bubbleOpacity}
          entranceScale={bubbleScale}
          style={styles.bubbleSlot}
        />
      </Animated.View>
    </View>
  )
}

HyperIsland.displayName = 'HyperIsland'

const styles = StyleSheet.create({
  islandWrapper: {
    position:  'absolute',
    alignSelf: 'center',
    top:       ISLAND.HEADER_OFFSET,
    zIndex:    999,
  },
  bubbleSlot: {
    position:   'absolute',
    top:        0,
    left:       '100%',
    marginLeft: BUBBLE_MARGIN,
  },
})
