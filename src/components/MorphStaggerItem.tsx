import { useEffect, type ReactNode } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { MORPH_EASING, MORPH_STAGGER } from "../constants/morph";

type MorphStaggerItemProps = {
  active: boolean;
  children: ReactNode;
  index: number;
};

function MorphStaggerItem({ active, children, index }: MorphStaggerItemProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (active) {
      progress.value = withDelay(
        MORPH_STAGGER.baseDelay + index * MORPH_STAGGER.step,
        withTiming(1, {
          duration: MORPH_STAGGER.duration,
          easing: MORPH_EASING,
        }),
      );
      return;
    }

    progress.value = withTiming(0, {
      duration: MORPH_STAGGER.outDuration,
      easing: MORPH_EASING,
    });
  }, [active, index, progress]);

  useEffect(
    () => () => {
      cancelAnimation(progress);
    },
    [progress],
  );

  const style = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <Animated.View style={[styles.item, style]}>{children}</Animated.View>
  );
}

export { MorphStaggerItem };

const styles = StyleSheet.create({
  item: {
    flex: 1,
    opacity: 0,
  },
});
