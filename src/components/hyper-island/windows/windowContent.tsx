import React from 'react'
import { BalanceWindow } from './BalanceWindow'
import { ControlsWindow } from './ControlsWindow'
import { HistoryWindow } from './HistoryWindow'
import type { IslandWindow } from './types'

export const renderWindowContent = (window: IslandWindow): React.ReactNode => {
  switch (window) {
    case 'controls':
      return <ControlsWindow />
    case 'balance':
      return <BalanceWindow />
    case 'history':
      return <HistoryWindow />
    default:
      return null
  }
}
