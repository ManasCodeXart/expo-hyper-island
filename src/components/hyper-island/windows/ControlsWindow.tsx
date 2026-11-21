import type { ReactNode } from 'react'
import React, { memo } from 'react'
import { Text, View } from 'react-native'
import {
  CONTROLS_LABEL,
  CONTROL_IMAGES,
  RECIPIENT_AMOUNT,
  RECIPIENT_AVATAR,
  RECIPIENT_AVATAR_SIZE,
  RECIPIENT_AVATAR_STROKE,
  RECIPIENT_HANDLE,
  RECIPIENT_NAME,
} from './controlsActions'
import { WindowAction, WindowAvatar } from './primitives'
import { controlsStyles, windowStyles } from './styles'

export interface ControlsContentProps {
  wrapAction?: (index: number, node: ReactNode) => ReactNode
}

export const ControlsContent: React.FC<ControlsContentProps> = ({ wrapAction }) => (
  <>
    <Text style={controlsStyles.label}>{CONTROLS_LABEL}</Text>

    <View style={controlsStyles.recipientRow}>
      <WindowAvatar
        source={RECIPIENT_AVATAR}
        size={RECIPIENT_AVATAR_SIZE}
        strokeColor={RECIPIENT_AVATAR_STROKE}
      />
      <View style={controlsStyles.recipientText}>
        <Text style={controlsStyles.name}>{RECIPIENT_NAME}</Text>
        <Text style={controlsStyles.identifier}>{RECIPIENT_HANDLE}</Text>
      </View>
      <Text style={controlsStyles.amount}>{RECIPIENT_AMOUNT}</Text>
    </View>

    <View style={windowStyles.actionsRow}>
      {CONTROL_IMAGES.map((image, index) => {
        const node = (
          <WindowAction
            source={image.source}
            accessibilityLabel={image.accessibilityLabel}
          />
        )
        return (
          <View key={image.accessibilityLabel} style={controlsStyles.actionSlot}>
            {wrapAction ? wrapAction(index, node) : node}
          </View>
        )
      })}
    </View>
  </>
)

const ControlsWindowBase: React.FC = () => <ControlsContent />

ControlsWindowBase.displayName = 'ControlsWindow'

export const ControlsWindow = memo(ControlsWindowBase)
