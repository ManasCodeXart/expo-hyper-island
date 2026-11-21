import { StyleSheet } from 'react-native'
import { verticalScale } from '../../../constants/scaling'

export const WINDOW_FONT_FAMILY = 'SpaceGrotesk'

export const WINDOW_COLORS = {
  surface:       '#0B0B0CCC',
  textPrimary:   '#FFFFFF',
  textSecondary: '#8E8E93',
  chip:          '#161618',
  chipBorder:    '#2A2A2E',
  glyph:         '#E5E5EA',
  actionGreen:   '#118849',
  actionBlue:    '#4452B0',
} as const

export const WINDOW_RADIUS = verticalScale(35)
export const BALANCE_WINDOW_RADIUS = WINDOW_RADIUS + verticalScale(14)
export const WINDOW_PADDING = verticalScale(16)
export const WINDOW_CONTENT_GAP = verticalScale(18)
export const WINDOW_BORDER_WIDTH = verticalScale(1)
export const WINDOW_BORDER_COLOR = '#FFFFFF33'
export const WINDOW_BACKGROUND_OPACITY = 0.8
export const WINDOW_SHADOW_ALPHA = 0.45
export const WINDOW_SHADOW_OFFSET_Y = verticalScale(12)
export const WINDOW_SHADOW_BLUR_RADIUS = verticalScale(28)
export const WINDOW_SHADOW = `0px ${WINDOW_SHADOW_OFFSET_Y}px ${WINDOW_SHADOW_BLUR_RADIUS}px rgba(0, 0, 0, ${WINDOW_SHADOW_ALPHA})`

const ACTION_LABEL_LINE_HEIGHT = verticalScale(10)
const ACTION_LABEL_SLOT_HEIGHT = ACTION_LABEL_LINE_HEIGHT * 2 + verticalScale(10)
const ACTION_ICON_SIZE = verticalScale(45)

export const windowStyles = StyleSheet.create({
  card: {
    backgroundColor: WINDOW_COLORS.surface,
    borderWidth:     WINDOW_BORDER_WIDTH,
    borderColor:     WINDOW_BORDER_COLOR,
    boxShadow:       WINDOW_SHADOW,
    borderRadius:    WINDOW_RADIUS,
    borderCurve:     'continuous',
    padding:         WINDOW_PADDING,
    gap:             WINDOW_CONTENT_GAP,
    overflow:        'hidden',
  },

  label: {
    color:         WINDOW_COLORS.textSecondary,
    fontSize:      verticalScale(11),
    letterSpacing: 0,
  },
  name: {
    color:      WINDOW_COLORS.textPrimary,
    fontSize:   verticalScale(18),
    fontWeight: '600',
  },
  identifier: {
    color:     WINDOW_COLORS.textSecondary,
    fontSize:  verticalScale(12),
    marginTop: verticalScale(1),
  },
  amountMedium: {
    color:      WINDOW_COLORS.textPrimary,
    fontSize:   verticalScale(22),
    fontWeight: '700',
  },
  statValue: {
    color:      WINDOW_COLORS.textPrimary,
    fontSize:   verticalScale(18),
    fontWeight: '600',
  },

  recipientRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           verticalScale(12),
  },
  recipientText: {
    flex: 1,
    gap:  verticalScale(1),
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           verticalScale(12),
  },
  statsRow: {
    flexDirection: 'row',
    gap:           verticalScale(28),
  },
  statBlock: {
    gap: verticalScale(2),
  },

  actionsRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    gap:            verticalScale(4),
  },
  action: {
    flex:            1,
    alignItems:      'center',
    gap:             verticalScale(6),
    paddingVertical: verticalScale(2),
  },
  actionIcon: {
    width:          ACTION_ICON_SIZE,
    height:         ACTION_ICON_SIZE,
    borderRadius:   verticalScale(30),
    alignItems:     'center',
    justifyContent: 'center',
  },
  actionImage: {
    width:        ACTION_ICON_SIZE,
    height:       ACTION_ICON_SIZE,
    borderRadius: ACTION_ICON_SIZE / 2,
    overflow:     'hidden',
  },
  actionLabelSlot: {
    alignSelf:      'stretch',
    height:         ACTION_LABEL_SLOT_HEIGHT,
    justifyContent: 'center',
  },
  actionLabel: {
    color:      '#C7C7CC',
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(10),
    lineHeight: ACTION_LABEL_LINE_HEIGHT,
    textAlign:  'center',
  },

  buttonRow: {
    flexDirection: 'row',
    gap:           verticalScale(10),
  },
  button: {
    flex:            1,
    alignItems:      'center',
    paddingVertical: verticalScale(11),
    borderRadius:    verticalScale(14),
    backgroundColor: WINDOW_COLORS.chip,
    borderWidth:     verticalScale(1),
    borderColor:     WINDOW_COLORS.chipBorder,
  },
  buttonLabel: {
    color:      WINDOW_COLORS.textPrimary,
    fontSize:   verticalScale(13),
    fontWeight: '600',
  },

  transactionList: {
    gap: verticalScale(10),
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           verticalScale(10),
    paddingVertical: verticalScale(2),
  },
  transactionStatus: {
    width:           verticalScale(28),
    height:          verticalScale(28),
    borderRadius:    verticalScale(14),
    backgroundColor: WINDOW_COLORS.chip,
    borderWidth:     verticalScale(1),
    borderColor:     WINDOW_COLORS.chipBorder,
    alignItems:      'center',
    justifyContent:  'center',
  },
  transactionStatusDot: {
    width:           verticalScale(7),
    height:          verticalScale(7),
    borderRadius:    verticalScale(3.5),
    backgroundColor: '#ffffff66',
  },
  transactionText: {
    flex: 1,
    gap:  verticalScale(1),
  },
  transactionTitle: {
    color:      WINDOW_COLORS.textPrimary,
    fontSize:   verticalScale(12.5),
    fontWeight: '500',
  },
  transactionMeta: {
    color:    WINDOW_COLORS.textSecondary,
    fontSize: verticalScale(10.5),
  },
  transactionAmount: {
    color:      WINDOW_COLORS.textPrimary,
    fontSize:   verticalScale(13),
    fontWeight: '600',
  },

  pressed: {
    opacity: 0.6,
  },
})

export const controlsStyles = StyleSheet.create({
  label: {
    color:        WINDOW_COLORS.textSecondary,
    fontFamily:   WINDOW_FONT_FAMILY,
    fontSize:     verticalScale(11),
    fontWeight:   '500',
    letterSpacing: 0.3,
  },
  recipientRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           verticalScale(12),
  },
  recipientText: {
    flex: 1,
    gap:  verticalScale(1),
  },
  name: {
    color:      WINDOW_COLORS.textPrimary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(12),
    fontWeight: '500',
  },
  identifier: {
    color:      WINDOW_COLORS.textSecondary,
    fontFamily: WINDOW_FONT_FAMILY,
    fontSize:   verticalScale(9),
    marginTop:  verticalScale(0),
  },
  actionSlot: {
    flex: 1,
  },
  amount: {
    color:       WINDOW_COLORS.textPrimary,
    fontFamily:  WINDOW_FONT_FAMILY,
    fontSize:    verticalScale(32),
    fontWeight:  '600',

    marginLeft:  'auto',
    flexShrink:  0,
    textAlign:   'right',
  },
})
