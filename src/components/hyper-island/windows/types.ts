export type IslandWindow = 'controls' | 'balance' | 'history'

export type WindowTrigger = 'pill' | 'bubble' | 'dismiss'

export interface IslandInteractionState {
  overlay: boolean
  bubbleLocked: boolean
}

export const windowForPillPress = (
  current: IslandWindow | null,
): IslandWindow | null => {
  if (current === null) return 'controls'
  if (current === 'controls') return null
  return 'controls'
}

export type BubbleWindow = 'balance' | 'history'

export const nextBubbleWindow = (
  current: IslandWindow | null,
): BubbleWindow => (current === 'balance' ? 'history' : 'balance')
