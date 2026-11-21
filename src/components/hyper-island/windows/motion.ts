import type { EasingFunction } from 'react-native-reanimated'
import { BALANCE_WINDOW_RADIUS, WINDOW_RADIUS } from './styles'
import type { IslandWindow } from './types'

export const easedSegment = (
  value: number,
  from: number,
  to: number,
  easing: EasingFunction,
) => {
  'worklet'
  const t = Math.min(Math.max((value - from) / (to - from), 0), 1)
  return easing(t)
}

export const windowRadius = (window: IslandWindow) =>
  window === 'balance' ? BALANCE_WINDOW_RADIUS : WINDOW_RADIUS
