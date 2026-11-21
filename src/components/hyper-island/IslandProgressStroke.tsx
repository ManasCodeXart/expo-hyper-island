import React, { memo, useMemo } from 'react'
import { StyleSheet } from 'react-native'
import { Canvas, LinearGradient, Path, Skia, vec } from '@shopify/react-native-skia'
import { useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { verticalScale } from '../../constants/scaling'

const STROKE_WIDTH = verticalScale(2.5)

const GRADIENT_START_COLOR = '#8B5CF6'
const GRADIENT_END_COLOR = '#EF4444'

export interface IslandProgressStrokeProps {
  width: number
  height: number
  progress: SharedValue<number>
  liveWidth?: SharedValue<number>
}

const buildCapsulePath = (width: number, height: number) => {
  'worklet'
  const inset = STROKE_WIDTH / 2
  const builder = Skia.PathBuilder.Make()

  if (!Number.isFinite(width) || !Number.isFinite(height)) return builder.build()

  const w = width - inset * 2
  const h = height - inset * 2
  if (w <= 0 || h <= 0) return builder.build()

  const capDiameter = Math.min(w, h)
  const radius = capDiameter / 2
  const topY = inset
  const topCenterX = inset + w / 2

  const rightCap = { x: inset + w - capDiameter, y: topY, width: capDiameter, height: capDiameter }
  const leftCap = { x: inset, y: topY, width: capDiameter, height: capDiameter }

  builder
    .moveTo(topCenterX, topY)
    .lineTo(inset + w - radius, topY)
    .arcToOval(rightCap, 270, 180, false)
    .lineTo(inset + radius, topY + h)
    .arcToOval(leftCap, 90, 180, false)
    .close()

  return builder.build()
}

const IslandProgressStrokeBase: React.FC<IslandProgressStrokeProps> = ({
  width,
  height,
  progress,
  liveWidth,
}) => {
  const path = useMemo(() => buildCapsulePath(width, height), [width, height])

  const derivedPath = useDerivedValue(() =>
    buildCapsulePath(liveWidth ? liveWidth.value : width, height),
  )
  const derivedGradientEnd = useDerivedValue(() => ({
    x: liveWidth ? liveWidth.value : width,
    y: 0,
  }))

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path
        path={liveWidth ? derivedPath : path}
        start={0}
        end={progress as unknown as number}
        style="stroke"
        strokeWidth={STROKE_WIDTH}
      >
        <LinearGradient
          start={vec(0, 0)}
          end={liveWidth ? derivedGradientEnd : vec(width, 0)}
          colors={[GRADIENT_START_COLOR, GRADIENT_END_COLOR]}
        />
      </Path>
    </Canvas>
  )
}

IslandProgressStrokeBase.displayName = 'IslandProgressStroke'

export const IslandProgressStroke = memo(IslandProgressStrokeBase)
