import { Easing } from 'react-native-reanimated'
import { MORPH_EASING } from '../../../constants/morph'
import { verticalScale } from '../../../constants/scaling'

export const EASE_ARRIVE = MORPH_EASING

export const EASE_LEAVE = Easing.in(Easing.quad)

export const EASE_IN_OUT = Easing.inOut(Easing.cubic)

export const SPRING_SOFT = {
  damping:   26,
  stiffness: 190,
  mass:      1,
}

export const SPRING_PILL = {
  damping:   26,
  stiffness: 200,
  mass:      1,
}

export const SPRING_BUBBLE = {
  damping:   19,
  stiffness: 250,
  mass:      0.7,
}

export const SPRING_PRESS_IN = {
  damping:   32,
  stiffness: 520,
  mass:      0.7,
}

export const SPRING_PRESS_OUT = {
  damping:   30,
  stiffness: 360,
  mass:      0.8,
}

export const SPRING_SWAP = {
  damping:   25,
  stiffness: 190,
  mass:      1,
}

export const ENTRANCE = {
  opacityDuration: 200,
  widthDelay:      20,
  scaleFrom:       0.96,
  translateYFrom:  verticalScale(-6),
  bubbleDelay:          110,
  bubbleOpacityDuration: 150,
  bubbleScaleFrom:      0.3,
} as const

export const EXIT = {
  duration:       180,
  scaleTo:        0.97,
  translateYTo:   verticalScale(-4),
} as const

export const CROSSFADE = {
  outDuration: 150,
  inDuration:  280,
  outOffset:   verticalScale(-6),
  inOffset:    verticalScale(6),
  outScale:    0.99,
  inScale:     0.985,
} as const

export const SWAP = {
  contentStartAt:  0.72,
  contentDuration: 170,
  contentOffset:   verticalScale(8),
  contentEasing:   EASE_ARRIVE,
  fadeEasing:      Easing.inOut(Easing.quad),
} as const
