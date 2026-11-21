import { Easing, type EasingFunctionFactory } from "react-native-reanimated";
import { verticalScale } from "./scaling";

export const MORPH_DURATION = 460;

export const MORPH_EASING: EasingFunctionFactory = Easing.bezier(
  0.22,
  1,
  0.36,
  1,
);

export const MORPH_SLIDE_DISTANCE = verticalScale(36);

export const MORPH_COLLAPSED = "collapsed";

export const MORPH_SPRING = {
  damping: 26,
  mass: 1,
  stiffness: 200,
} as const;

export const MORPH_STAGGER = {
  baseDelay: 80,
  step: 32,
  duration: 300,
  outDuration: 130,
} as const;
