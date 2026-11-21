import { useEffect } from 'react'
import { AccessibilityInfo } from 'react-native'
import { useSharedValue, type SharedValue } from 'react-native-reanimated'

export function useReduceMotion(): SharedValue<boolean> {
  const reduceMotion = useSharedValue(false)

  useEffect(() => {
    let mounted = true

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) reduceMotion.value = enabled
      })
      .catch(() => {
      })

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled: boolean) => {
        reduceMotion.value = enabled
      },
    )

    return () => {
      mounted = false
      subscription.remove()
    }
  }, [reduceMotion])

  return reduceMotion
}
