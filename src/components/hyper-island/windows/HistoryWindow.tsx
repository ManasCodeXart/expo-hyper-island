import { Check, ClockCounterClockwise } from 'phosphor-react-native'
import React, { memo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { verticalScale } from '../../../constants/scaling'
import {
  RECIPIENT_AVATAR_STROKE,
  RECIPIENT_HANDLE,
  RECIPIENT_NAME,
} from './controlsActions'
import { WindowAvatar } from './primitives'
import { WINDOW_COLORS, WINDOW_FONT_FAMILY } from './styles'

const HISTORY_AVATAR = require('../../../../assets/images/profile1.png')

type TransactionStatus = 'Scheduled' | 'Completed'

interface Transaction {
  id: string
  date: string
  status: TransactionStatus
  amount: string
}

const TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', date: 'Today', status: 'Scheduled', amount: '$120.00' },
  { id: 'tx-2', date: '12 Nov', status: 'Completed', amount: '$329.00' },
  { id: 'tx-3', date: '10 Nov', status: 'Completed', amount: '$85.00' },
]

const TOTAL_SENT = '$1,840'
const TRANSACTION_COUNT = '11'

const AVATAR_SIZE = verticalScale(44)
const AVATAR_STROKE_WIDTH = verticalScale(2)
const STATUS_CIRCLE_SIZE = verticalScale(32)
const STATUS_ICON_SIZE = verticalScale(16)
const ICON_COLOR = '#FFFFFF'

const StatusIcon: React.FC<{ status: TransactionStatus }> = ({ status }) => {
  const scheduled = status === 'Scheduled'
  return (
    <View
      style={[
        historyStyles.statusCircle,
        {
          backgroundColor: scheduled
            ? WINDOW_COLORS.actionBlue
            : WINDOW_COLORS.actionGreen,
        },
      ]}
    >
      {scheduled ? (
        <ClockCounterClockwise
          size={STATUS_ICON_SIZE}
          weight="bold"
          color={ICON_COLOR}
        />
      ) : (
        <Check size={STATUS_ICON_SIZE} weight="bold" color={ICON_COLOR} />
      )}
    </View>
  )
}

const HistoryWindowBase: React.FC = () => (
  <View style={historyStyles.root}>
    <View style={historyStyles.topRow}>
      <WindowAvatar
        size={AVATAR_SIZE}
        source={HISTORY_AVATAR}
        strokeColor={RECIPIENT_AVATAR_STROKE}
        strokeWidth={AVATAR_STROKE_WIDTH}
      />

      <View style={historyStyles.recipient}>
        <Text style={historyStyles.name}>{RECIPIENT_NAME}</Text>
        <Text style={historyStyles.handle}>{RECIPIENT_HANDLE}</Text>
      </View>

      <View style={historyStyles.stats}>
        <View style={historyStyles.stat}>
          <Text style={historyStyles.statLabel}>Total sent</Text>
          <Text style={historyStyles.statValue}>{TOTAL_SENT}</Text>
        </View>
        <View style={historyStyles.stat}>
          <Text style={historyStyles.statLabel}>Transactions</Text>
          <Text style={historyStyles.statValue}>{TRANSACTION_COUNT}</Text>
        </View>
      </View>
    </View>

    <Text style={historyStyles.sectionLabel}>Recent</Text>

    <View style={historyStyles.transactionList}>
      {TRANSACTIONS.map((transaction) => (
        <View key={transaction.id} style={historyStyles.transactionRow}>
          <StatusIcon status={transaction.status} />

          <View style={historyStyles.transactionMeta}>
            <Text style={historyStyles.date}>{transaction.date}</Text>
            <Text style={historyStyles.dot}>·</Text>
            <Text style={historyStyles.statusText}>{transaction.status}</Text>
          </View>

          <Text style={historyStyles.amount}>{transaction.amount}</Text>
        </View>
      ))}
    </View>
  </View>
)

HistoryWindowBase.displayName = 'HistoryWindow'

const historyStyles = StyleSheet.create({
  root: {
    gap: verticalScale(14),
  },
  topRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           verticalScale(10),
  },
  recipient: {
    flex:    1,
    minWidth: 0,
    gap:     verticalScale(2),
  },
  name: {
    color:      WINDOW_COLORS.textPrimary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(12),
    fontWeight: '700',
  },
  handle: {
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(9),
  },
  stats: {
    flexDirection: 'row',
    gap:           verticalScale(14),
    marginLeft:    'auto',
    flexShrink:    0,
  },
  stat: {
    gap: verticalScale(2),
  },
  statLabel: {
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(9),
  },
  statValue: {
    color:      WINDOW_COLORS.textPrimary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(16),
    fontWeight: '700',
  },
  sectionLabel: {
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(10),
  },
  transactionList: {
    gap: verticalScale(16),
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           verticalScale(10),
  },
  statusCircle: {
    width:          STATUS_CIRCLE_SIZE,
    height:         STATUS_CIRCLE_SIZE,
    borderRadius:   STATUS_CIRCLE_SIZE / 2,
    alignItems:     'center',
    justifyContent: 'center',
  },
  transactionMeta: {
    flex:          1,
    minWidth:      0,
    flexDirection: 'row',
    alignItems:    'center',
    gap:           verticalScale(5),
  },
  date: {
    color:      WINDOW_COLORS.textPrimary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(13),
    fontWeight: '700',
  },
  dot: {
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(12),
  },
  statusText: {
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(10),
  },
  amount: {
    color:      WINDOW_COLORS.textPrimary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(18),
    fontWeight: '700',
    marginLeft: 'auto',
    flexShrink: 0,
  },
})

export const HistoryWindow = memo(HistoryWindowBase)
