import { useEffect, useRef } from "react";
import {
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { MORPH_COLLAPSED, MORPH_DURATION, MORPH_EASING } from "../constants/morph";
import type { UseMorphBoxOptions } from "../constants/morphTypes";

function useMorphBox({
  activeKey,
  collapsedSize,
  duration = MORPH_DURATION,
  easing = MORPH_EASING,
  minWidth = 0,
  mode = "stack",
  onCollapseComplete,
  seedOpen = false,
  sizes,
}: UseMorphBoxOptions) {
  const seededSize =
    seedOpen && activeKey !== null ? sizes[activeKey] : undefined;
  const hasSeed =
    seededSize !== undefined &&
    Number.isFinite(seededSize.w) &&
    Number.isFinite(seededSize.h) &&
    seededSize.w > 0 &&
    seededSize.h > 0;

  const initialW = hasSeed
    ? Math.max(minWidth, collapsedSize.w, seededSize.w)
    : collapsedSize.w;
  const initialH = hasSeed
    ? mode === "stack"
      ? collapsedSize.h + seededSize.h
      : seededSize.h
    : collapsedSize.h;

  const boxW = useSharedValue<number>(initialW);
  const boxH = useSharedValue<number>(initialH);
  const openProgress = useSharedValue<number>(hasSeed ? 1 : 0);
  const onCollapseCompleteRef = useRef(onCollapseComplete);
  const mountedRef = useRef(true);
  const initializedRef = useRef(hasSeed);
  const lastSignatureRef = useRef<string | null>(
    hasSeed && activeKey !== null
      ? `${activeKey}:${initialW}:${initialH}`
      : null,
  );

  useEffect(() => {
    onCollapseCompleteRef.current = onCollapseComplete;
  }, [onCollapseComplete]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      cancelAnimation(boxW);
      cancelAnimation(boxH);
      cancelAnimation(openProgress);
    };
  }, [boxH, boxW, openProgress]);

  useEffect(() => {
    if (collapsedSize.w === 0 || collapsedSize.h === 0) return;

    const notifyCollapsed = () => {
      if (!mountedRef.current) return;
      onCollapseCompleteRef.current?.();
    };

    const isCollapsed = !activeKey || activeKey === MORPH_COLLAPSED;

    if (isCollapsed) {
      if (lastSignatureRef.current === MORPH_COLLAPSED) return;
      lastSignatureRef.current = MORPH_COLLAPSED;

      cancelAnimation(boxW);
      cancelAnimation(boxH);
      cancelAnimation(openProgress);

      initializedRef.current = true;
      boxW.value = withTiming(collapsedSize.w, { duration, easing });
      boxH.value = withTiming(
        collapsedSize.h,
        { duration, easing },
        (finished) => {
          if (finished) runOnJS(notifyCollapsed)();
        },
      );
      openProgress.value = withTiming(0, { duration: duration - 80, easing });
      return;
    }

    const target = sizes[activeKey];
    if (
      !target ||
      !Number.isFinite(target.w) ||
      !Number.isFinite(target.h) ||
      target.w <= 0 ||
      target.h <= 0
    )
      return;

    const targetW = Math.max(minWidth, collapsedSize.w, target.w);
    const targetH =
      mode === "stack" ? collapsedSize.h + target.h : target.h;
    const signature = `${activeKey}:${targetW}:${targetH}`;
    if (lastSignatureRef.current === signature) return;
    lastSignatureRef.current = signature;

    cancelAnimation(boxW);
    cancelAnimation(boxH);
    cancelAnimation(openProgress);

    const snap = !initializedRef.current;
    initializedRef.current = true;

    boxW.value = snap ? targetW : withTiming(targetW, { duration, easing });
    boxH.value = snap ? targetH : withTiming(targetH, { duration, easing });
    openProgress.value = withTiming(1, { duration, easing });
  }, [
    activeKey,
    boxH,
    boxW,
    collapsedSize.h,
    collapsedSize.w,
    duration,
    easing,
    minWidth,
    mode,
    openProgress,
    sizes,
  ]);

  const boxStyle = useAnimatedStyle(() => {
    if (boxW.value === 0 || boxH.value === 0) return {};
    return { height: boxH.value, width: boxW.value };
  });

  return { boxH, boxStyle, boxW, openProgress };
}

export { useMorphBox };
