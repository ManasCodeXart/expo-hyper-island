import { DotsThree, Plus } from 'phosphor-react-native'
import React, { memo } from 'react'
import type { ImageSourcePropType } from 'react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { verticalScale } from '../../../constants/scaling'
import { WindowAvatar } from './primitives'
import { WINDOW_COLORS, WINDOW_FONT_FAMILY } from './styles'

const ACCOUNT_AVATAR = require('../../../../assets/images/avatar1.png')

const BALANCE_LABEL = 'Your current balance'
const BALANCE_AMOUNT = '$5674'
const ADD_MONEY_LABEL = 'add money'
const MORE_LABEL = 'more'

const BALANCE_AVATAR_SIZE = verticalScale(54)
const BALANCE_ACTION_SIZE = verticalScale(40)
const BALANCE_ICON_SIZE = verticalScale(18)
const BALANCE_ACTION_GAP = verticalScale(4)
const ICON_COLOR = '#FFFFFF'
const BALANCE_VALUE_WIDTH = verticalScale(100)
const BALANCE_VALUE_GAP = verticalScale(38)

const ADD_MONEY_COLOR = '#60A5FA'
const MORE_COLOR = WINDOW_COLORS.chip

const NOOP = () => {}

export interface BalanceWindowProps {
  source?: ImageSourcePropType
}

const BalanceWindowBase: React.FC<BalanceWindowProps> = ({ source = ACCOUNT_AVATAR }) => (
  <View style={balanceStyles.root}>
    <WindowAvatar size={BALANCE_AVATAR_SIZE} source={source} />

    <View style={balanceStyles.content}>
      <View style={balanceStyles.row}>
        <Text style={balanceStyles.label} numberOfLines={1}>
          {BALANCE_LABEL}
        </Text>

        <View style={balanceStyles.actionPair}>
          <Text style={balanceStyles.actionLabel} numberOfLines={1}>
            {ADD_MONEY_LABEL}
          </Text>
          <Text style={balanceStyles.actionLabel} numberOfLines={1}>
            {MORE_LABEL}
          </Text>
        </View>
      </View>

      <View style={balanceStyles.row}>
        <Text style={balanceStyles.amount} numberOfLines={1}>
          {BALANCE_AMOUNT}
        </Text>

        <View style={balanceStyles.actionPair}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ADD_MONEY_LABEL}
            onPress={NOOP}
            style={[balanceStyles.actionButton, { backgroundColor: ADD_MONEY_COLOR }]}
          >
            <Plus size={BALANCE_ICON_SIZE} weight="bold" color={ICON_COLOR} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={MORE_LABEL}
            onPress={NOOP}
            style={[balanceStyles.actionButton, { backgroundColor: MORE_COLOR }]}
          >
            <DotsThree size={BALANCE_ICON_SIZE} weight="bold" color={ICON_COLOR} />
          </Pressable>
        </View>
      </View>
    </View>
  </View>
)

BalanceWindowBase.displayName = 'BalanceWindow'

const balanceStyles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems:    'center',
    alignSelf:     'stretch',
    minHeight:     BALANCE_AVATAR_SIZE,
    gap:           verticalScale(18),
  },
  content: {
    flex:            1,
    flexShrink:      1,
    minWidth:        0,
    justifyContent:  'center',
    gap:             verticalScale(0),
  },
  row: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'flex-start',
    gap:            BALANCE_VALUE_GAP,
  },
  label: {
    width:      BALANCE_VALUE_WIDTH,
    flexShrink: 0,
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(9),
    fontWeight: '400',
  },
  amount: {
    width:      BALANCE_VALUE_WIDTH,
    flexShrink: 0,
    color:      WINDOW_COLORS.textPrimary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(22),
    fontWeight: '600',
  },
  actionPair: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           BALANCE_ACTION_GAP,
    flexShrink:    0,
  },
  actionLabel: {
    width:      BALANCE_ACTION_SIZE,
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(8),
    fontWeight: '500',
    textAlign:  'center',
  },
  actionButton: {
    width:          BALANCE_ACTION_SIZE,
    height:         BALANCE_ACTION_SIZE,
    borderRadius:   BALANCE_ACTION_SIZE / 2,
    alignItems:     'center',
    justifyContent: 'center',
  },
})

export const BalanceWindow = memo(BalanceWindowBase)
