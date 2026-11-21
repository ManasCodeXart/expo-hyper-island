import { useCallback, useEffect, useRef } from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import {
  runOnJS,
  useFrameCallback,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated'

export interface UsePaymentCountdownOptions {
  durationMs: number
  paused: boolean
  onExpire?: () => void
}

export interface PaymentCountdown {
  progress: SharedValue<number>
  durationMs: SharedValue<number>
  expired: SharedValue<boolean>
}

const clamp01 = (n: number): number => {
  'worklet'
  return n < 0 ? 0 : n > 1 ? 1 : n
}

export function usePaymentCountdown({
  durationMs,
  paused,
  onExpire,
}: UsePaymentCountdownOptions): PaymentCountdown {
  const progress = useSharedValue(0)
  const durationShared = useSharedValue(durationMs)
  const expired = useSharedValue(false)

  const startedAtMs = useSharedValue(0)
  const startProgress = useSharedValue(0)
  const started = useSharedValue(false)
  const pausedShared = useSharedValue(paused)

  const onExpireRef = useRef(onExpire)
  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  const notifyExpire = useCallback(() => {
    onExpireRef.current?.()
  }, [])

  useEffect(() => {
    durationShared.value = durationMs
  }, [durationMs, durationShared])

  useEffect(() => {
    startedAtMs.value = Date.now()
    startProgress.value = 0
    progress.value = 0
    expired.value = false
    started.value = true

    return () => {
      started.value = false
    }
  }, [startedAtMs, startProgress, progress, expired, started])

  const wasPausedRef = useRef(paused)
  useEffect(() => {
    const wasPaused = wasPausedRef.current
    wasPausedRef.current = paused

    if (paused) {
      pausedShared.value = true
      return
    }

    if (wasPaused) {
      startProgress.value = progress.value
      startedAtMs.value = Date.now()
    }
    pausedShared.value = false
  }, [paused, pausedShared, progress, startProgress, startedAtMs])

  useFrameCallback(() => {
    'worklet'
    if (!started.value) return
    if (pausedShared.value) return
    if (expired.value) return

    const d = durationShared.value

    if (!(d > 0)) {
      progress.value = 1
      if (!expired.value) {
        expired.value = true
        runOnJS(notifyExpire)()
      }
      return
    }

    const p = clamp01(startProgress.value + (Date.now() - startedAtMs.value) / d)
    progress.value = p

    if (p >= 1) {
      expired.value = true
      runOnJS(notifyExpire)()
    }
  })

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (state: AppStateStatus) => {
        if (state !== 'active') return
        if (!started.value) return
        if (pausedShared.value) return
        if (expired.value) return

        const d = durationShared.value
        if (!(d > 0)) return

        const p = clamp01(
          startProgress.value + (Date.now() - startedAtMs.value) / d,
        )
        progress.value = p

        if (p >= 1) {
          expired.value = true
          notifyExpire()
        }
      },
    )

    return () => subscription.remove()
  }, [
    started,
    pausedShared,
    expired,
    durationShared,
    startedAtMs,
    startProgress,
    progress,
    notifyExpire,
  ])

  return { progress, durationMs: durationShared, expired }
}
