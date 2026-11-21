import type { ReactNode } from 'react'
import React, { memo } from 'react'
import type { ImageSourcePropType } from 'react-native'
import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native'
import { verticalScale } from '../../../constants/scaling'
import { windowStyles } from './styles'

const NOOP = () => {}

const ACTION_HIT_SLOP = { top: verticalScale(4), bottom: verticalScale(4) }
const BUTTON_HIT_SLOP = { top: verticalScale(6), bottom: verticalScale(6) }

const WindowLabelBase: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Text style={windowStyles.label}>{children}</Text>
)

WindowLabelBase.displayName = 'WindowLabel'
export const WindowLabel = memo(WindowLabelBase)

interface WindowAvatarProps {
  size?: number
  source?: ImageSourcePropType
  strokeColor?: string
  strokeWidth?: number
}

const WindowAvatarBase: React.FC<WindowAvatarProps> = ({
  size = verticalScale(44),
  source,
  strokeColor,
  strokeWidth = verticalScale(1),
}) => {
  const strokeStyle = strokeColor !== undefined
    ? { borderWidth: strokeWidth, borderColor: strokeColor }
    : null

  if (source !== undefined) {
    return (
      <Image
        source={source}
        fadeDuration={0}
        style={{
          width:        size,
          height:       size,
          borderRadius: size / 2,
          overflow:     'hidden',
          ...(strokeStyle ?? {}),
        }}
      />
    )
  }

  return (
    <View
      style={{
        width:           size,
        height:          size,
        borderRadius:    size / 2,
        backgroundColor: '#1A1A1D',
        borderWidth:     strokeColor !== undefined ? strokeWidth : verticalScale(1),
        borderColor:     strokeColor ?? '#2C2C30',
        alignItems:      'center',
        justifyContent:  'center',
      }}
    >
      <View
        style={{
          width:           size * 0.3,
          height:          size * 0.3,
          borderRadius:    size * 0.15,
          backgroundColor: '#ffffff33',
        }}
      />
    </View>
  )
}

WindowAvatarBase.displayName = 'WindowAvatar'
export const WindowAvatar = memo(WindowAvatarBase)

interface WindowActionProps {
  label?: string
  accessibilityLabel?: string
  source?: ImageSourcePropType
  icon?: ReactNode
  backgroundColor?: string
  strokeColor?: string
  onPress?: () => void
}

const WindowActionBase: React.FC<WindowActionProps> = ({
  label,
  accessibilityLabel,
  source,
  icon,
  backgroundColor,
  strokeColor,
  onPress,
}) => (
  <Pressable
    onPress={onPress ?? NOOP}
    hitSlop={ACTION_HIT_SLOP}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel ?? label}
    style={({ pressed }) => [windowStyles.action, pressed && windowStyles.pressed]}
  >
    {source !== undefined ? (
      <Image
        source={source}
        fadeDuration={0}
        resizeMode="cover"
        style={windowStyles.actionImage}
      />
    ) : (
      <>
        <View style={windowStyles.actionLabelSlot}>
          <Text style={windowStyles.actionLabel} numberOfLines={2}>
            {label}
          </Text>
        </View>
        <View
          style={[
            windowStyles.actionIcon,
            backgroundColor !== undefined && { backgroundColor },
            strokeColor !== undefined && { borderWidth: verticalScale(4), borderColor: strokeColor },
          ]}
        >
          {icon}
        </View>
      </>
    )}
  </Pressable>
)

WindowActionBase.displayName = 'WindowAction'
export const WindowAction = memo(WindowActionBase)

interface WindowButtonProps {
  label: string
  onPress?: () => void
}

const WindowButtonBase: React.FC<WindowButtonProps> = ({ label, onPress }) => (
  <Pressable
    onPress={onPress ?? NOOP}
    hitSlop={BUTTON_HIT_SLOP}
    accessibilityRole="button"
    style={({ pressed }) => [windowStyles.button, pressed && windowStyles.pressed]}
  >
    <Text style={windowStyles.buttonLabel}>{label}</Text>
  </Pressable>
)

WindowButtonBase.displayName = 'WindowButton'
export const WindowButton = memo(WindowButtonBase)
