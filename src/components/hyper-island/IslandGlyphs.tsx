import React, { memo } from 'react'
import { Image, StyleSheet } from 'react-native'
import { ISLAND } from './constants/island'
import { verticalScale } from '../../constants/scaling'
import type { BubbleWindow } from './windows/types'

export const BUBBLE_SIZE = ISLAND.PILL.height
export const BUBBLE_MARGIN = verticalScale(8)
export const BUBBLE_BACKGROUND = '#000000'
export const BUBBLE_BORDER = '#4f4f50'
export const BUBBLE_BORDER_WIDTH = verticalScale(1)

export const BUBBLE_STROKE = {
  borderWidth: BUBBLE_BORDER_WIDTH,
  borderColor: BUBBLE_BORDER,
} as const

const BALANCE_GLYPH = require('../../../assets/images/avatar1.png')
const HISTORY_GLYPH = require('../../../assets/images/profile1.png')
const AVATAR_GLYPH_SIZE = BUBBLE_SIZE * 0.9

const BalanceGlyph: React.FC = () => (
  <Image
    source={BALANCE_GLYPH}
    resizeMode="cover"
    fadeDuration={0}
    style={styles.avatarGlyph}
  />
)

const HistoryGlyph: React.FC = () => (
  <Image
    source={HISTORY_GLYPH}
    resizeMode="cover"
    fadeDuration={0}
    style={styles.avatarGlyph}
  />
)

const BubbleGlyphBase: React.FC<{ window: BubbleWindow }> = ({ window }) => {
  switch (window) {
    case 'balance':
      return <BalanceGlyph />
    case 'history':
      return <HistoryGlyph />
  }
}

BubbleGlyphBase.displayName = 'BubbleGlyph'

export const BubbleGlyph = memo(BubbleGlyphBase)

const styles = StyleSheet.create({
  avatarGlyph: {
    width:        AVATAR_GLYPH_SIZE,
    height:       AVATAR_GLYPH_SIZE,
    borderRadius: AVATAR_GLYPH_SIZE / 2,
  },
})
