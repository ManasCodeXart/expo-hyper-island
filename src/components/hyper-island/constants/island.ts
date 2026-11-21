import { verticalScale } from '../../../constants/scaling'

export const ISLAND = {
  HEADER_OFFSET: verticalScale(42),

  PILL: {
    width:  verticalScale(160),
    height: verticalScale(45),
    radius: verticalScale(22),
  },
} as const
