import { useEffect, useMemo } from 'react'

import { FINISHES, type FinishId } from '@/entities/room'

import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// tiles per side of the texture: enough for the shades not to repeat visibly
const TILES = 4

// A block of tiles with grout and bevels, drawn once and repeated over the surface
const tileTexture = (color: string, veins: boolean, repeatX: number, repeatY: number) => {
  const canvas = document.createElement('canvas')

  canvas.width = canvas.height = 128 * TILES

  const context = canvas.getContext('2d')!

  context.fillStyle = color
  context.fillRect(0, 0, canvas.width, canvas.height)

  for (let index = 0; index < TILES * TILES; index++) {
    const x = (index % TILES) * 128
    const y = Math.floor(index / TILES) * 128
    const shade = ((index * 7) % 5) - 2

    context.fillStyle = shade < 0 ? `rgba(0, 0, 0, ${-shade * 0.015})` : `rgba(255, 255, 255, ${shade * 0.04})`
    context.fillRect(x, y, 128, 128)

    if (veins) {
      context.strokeStyle = 'rgba(90, 90, 100, 0.22)'
      context.lineWidth = 1.5
      context.beginPath()
      context.moveTo(x, y + ((index * 53) % 128))
      context.bezierCurveTo(x + 40, y + ((index * 31) % 128), x + 80, y + ((index * 97) % 128), x + 128, y + ((index * 71) % 128))
      context.stroke()
    }

    // lit top left edge, shaded bottom right edge, then the grout
    context.fillStyle = 'rgba(255, 255, 255, 0.2)'
    context.fillRect(x + 2, y + 2, 124, 2)
    context.fillRect(x + 2, y + 2, 2, 124)
    context.fillStyle = 'rgba(0, 0, 0, 0.18)'
    context.fillRect(x + 2, y + 124, 124, 2)
    context.fillRect(x + 124, y + 2, 2, 124)
    context.strokeStyle = 'rgba(0, 0, 0, 0.25)'
    context.lineWidth = 3
    context.strokeRect(x, y, 128, 128)
  }

  const texture = new CanvasTexture(canvas)

  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.repeat.set(repeatX / TILES, repeatY / TILES)
  texture.anisotropy = 8

  return texture
}

interface IProps {
  finish: FinishId
  width: number
  height: number
  position: [number, number, number]
  rotation: [number, number, number]
}

// A one-sided plane: a wall between the camera and the room is not drawn, so the inside stays visible
export const Surface = ({ finish, width, height, position, rotation }: IProps) => {
  const { color, tile, roughness } = FINISHES[finish]
  const map = useMemo(() => {
    return tile ? tileTexture(color, finish === 'marble', width / tile, height / tile) : null
  }, [color, tile, finish, width, height])

  useEffect(() => {
    return () => {
      map?.dispose()
    }
  }, [map])

  return (
    <mesh
      position={position}
      rotation={rotation}
      receiveShadow
    >
      <planeGeometry args={[width, height]} />

      <meshStandardMaterial
        key={map?.uuid ?? 'plain'}
        map={map}
        color={map ? '#ffffff' : color}
        roughness={roughness}
      />
    </mesh>
  )
}
