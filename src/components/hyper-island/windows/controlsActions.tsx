import type { ImageSourcePropType } from 'react-native'
import { verticalScale } from '../../../constants/scaling'

export const CONTROLS_LABEL = "You're sending to"
export const RECIPIENT_NAME = 'James cole'
export const RECIPIENT_HANDLE = '@jamespoee'
export const RECIPIENT_AMOUNT = '$329'

export const RECIPIENT_AVATAR = require('../../../../assets/images/profile1.png')
export const RECIPIENT_AVATAR_SIZE = verticalScale(70)
export const RECIPIENT_AVATAR_STROKE = '#8E8E93'

export interface ControlImage {
  source: ImageSourcePropType
  accessibilityLabel: string
}

export const CONTROL_IMAGES: readonly ControlImage[] = [
  {
    accessibilityLabel: 'Bitcoin',
    source: require('../../../../assets/images/Bitcoin.png'),
  },
  {
    accessibilityLabel: 'Ethereum',
    source: require('../../../../assets/images/UTH.png'),
  },
  {
    accessibilityLabel: 'Solana',
    source: require('../../../../assets/images/sol.png'),
  },
  {
    accessibilityLabel: 'Polygon',
    source: require('../../../../assets/images/poly.png'),
  },
]
