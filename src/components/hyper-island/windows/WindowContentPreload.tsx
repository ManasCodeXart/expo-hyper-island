import React, { memo } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { StyleSheet, View } from 'react-native'
import type { MorphMeasure } from '../../../constants/morphTypes'
import { BalanceWindow } from './BalanceWindow'
import { HistoryWindow } from './HistoryWindow'
import { BALANCE_WINDOW_RADIUS, windowStyles } from './styles'
import { WindowGradient } from './WindowGradient'
import type { BubbleWindow } from './types'

interface WindowContentPreloadProps {
  activeKey: BubbleWindow | null
  cardWidth: number
  interactive: boolean
  onMeasure: MorphMeasure
}

const PRELOAD_KEYS: readonly BubbleWindow[] = ['balance', 'history']

const renderContent = (window: BubbleWindow) => {
  switch (window) {
    case 'balance':
      return <BalanceWindow />
    case 'history':
      return <HistoryWindow />
  }
}

const WindowContentPreloadBase: React.FC<WindowContentPreloadProps> = ({
  activeKey,
  cardWidth,
  interactive,
  onMeasure,
}) => (
  <>
    {PRELOAD_KEYS.map((key) => {
      const active = key === activeKey
      const inert = !active || !interactive

      return (
        <View
          key={key}
          pointerEvents={inert ? 'none' : 'auto'}
          accessibilityElementsHidden={inert}
          importantForAccessibility={inert ? 'no-hide-descendants' : 'auto'}
          style={[
            styles.layer,
            active ? styles.activeLayer : styles.hiddenLayer,
            { width: cardWidth, opacity: active ? 1 : 0 },
          ]}
        >
          <View
            style={[
              windowStyles.card,
              key === 'balance' && { borderRadius: BALANCE_WINDOW_RADIUS },
            ]}
            onLayout={(event: LayoutChangeEvent) => {
              const { width, height } = event.nativeEvent.layout
              onMeasure(key, Math.ceil(width), Math.ceil(height))
            }}
          >
            <WindowGradient />
            {renderContent(key)}
          </View>
        </View>
      )
    })}
  </>
)

WindowContentPreloadBase.displayName = 'WindowContentPreload'

export const WindowContentPreload = memo(WindowContentPreloadBase)

const styles = StyleSheet.create({
  layer: {
    left: 0,
    top:  0,
  },
  activeLayer: {
    position: 'relative',
  },
  hiddenLayer: {
    position: 'absolute',
  },
})
