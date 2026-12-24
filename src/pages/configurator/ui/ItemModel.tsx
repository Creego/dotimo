import { useMemo } from 'react'

import { bottom, CATALOG, type IItem, itemSize, PAINTS } from '@/entities/room'

import { MeshReflectorMaterial, RoundedBox } from '@react-three/drei'
import { CanvasTexture, CatmullRomCurve3, Path, RepeatWrapping, Shape, SRGBColorSpace, type Texture, Vector3 } from 'three'

type Surface = 'body' | 'front' | 'glass' | 'metal' | 'dark' | 'mirror' | 'water' | 'hit' | 'light' | 'cloth' | 'stripe' | 'amber' | 'teal' | 'lamp'
type Vec = [number, number, number]
/**
 * box: rounded box; cyl, cylX, cylZ: cylinder along y, x, z; cone: narrowing downwards;
 * ring, ringZ: torus lying flat or facing front; shell: hollow rounded rectangle with walls of `wall` metres;
 * plane: a flat mirror facing front;
 * tube: a hose or a bent pipe through `points` (fractions, like the centre), size and centre are not used
 */
type Kind = 'box' | 'cyl' | 'cylX' | 'cylZ' | 'cone' | 'ring' | 'ringZ' | 'shell' | 'tube' | 'plane'
/** size and centre are fractions of the item's width, height, depth (y from the floor of the item) */
type Part = [Kind, Surface, Vec, Vec, { wall?: number; radius: number; points?: Vec[] }?]

const TUBE = 0.06

const hose = (surface: Surface, radius: number, ...points: Vec[]): Part => {
  return ['tube', surface, [0, 0, 0], [0, 0, 0], { radius, points }]
}

// shortcut: models are built from code; replace with glTF files if photo-real fixtures are needed
const PARTS: Record<IItem['type'], Part[]> = {
  bathtub: [
    ['cyl', 'metal', [0.045, 0.012, 0.09], [0.3, 0.345, 0]],
    ['cylX', 'metal', [0.012, 0.07, 0.09], [-0.442, 0.8, 0]],
    hose('metal', 0.008, [-0.465, 1.03, 0.24], [-0.42, 1.14, 0.29], [-0.41, 1.04, 0.36]),
    ['cyl', 'metal', [0.04, 0.035, 0.085], [-0.41, 1.04, 0.36]],
    ['cyl', 'amber', [0.045, 0.2, 0.095], [0.465, 1.1, -0.2]],
    ['cyl', 'metal', [0.02, 0.04, 0.04], [0.465, 1.22, -0.2]],
    ['cyl', 'teal', [0.04, 0.15, 0.085], [0.465, 1.075, -0.04]],
    ['box', 'cloth', [0.07, 0.07, 0.3], [0.462, 1.035, 0.24]],
    ['shell', 'front', [0.98, 0.9, 0.96], [0, 0.45, 0], { wall: 0.05, radius: 0.14 }],
    ['shell', 'body', [1, 0.1, 1], [0, 0.95, 0], { wall: 0.08, radius: 0.16 }],
    // white inner side, the apron color must not show inside
    ['shell', 'body', [0.895, 0.62, 0.78], [0, 0.61, 0], { wall: 0.012, radius: 0.1 }],
    ['box', 'body', [0.89, 0.08, 0.77], [0, 0.3, 0]],
    ['box', 'water', [0.87, 0.02, 0.73], [0, 0.74, 0]],
    ['cyl', 'metal', [0.03, 0.22, 0.06], [-0.465, 1.1, 0]],
    ['cylX', 'metal', [0.09, 0.05, 0.045], [-0.43, 1.2, 0]],
    ['cyl', 'metal', [0.025, 0.08, 0.05], [-0.465, 1.04, -0.14]],
    ['cyl', 'metal', [0.025, 0.08, 0.05], [-0.465, 1.04, 0.14]]
  ],
  shower: [
    ['cylZ', 'metal', [0.05, 0.02, 0.05], [-0.3, 0.64, -0.46]],
    ['cylZ', 'metal', [0.09, 0.045, 0.03], [-0.3, 0.68, -0.41]],
    hose('metal', 0.008, [-0.1, 0.47, -0.43], [-0.2, 0.33, -0.4], [-0.34, 0.45, -0.41], [-0.3, 0.66, -0.43]),
    ['box', 'glass', [0.3, 0.006, 0.14], [0.26, 0.56, -0.43]],
    ['box', 'metal', [0.3, 0.008, 0.012], [0.26, 0.565, -0.36]],
    ['cyl', 'amber', [0.07, 0.09, 0.07], [0.18, 0.608, -0.43]],
    ['cyl', 'teal', [0.06, 0.075, 0.06], [0.28, 0.601, -0.43]],
    ['cyl', 'body', [0.055, 0.06, 0.055], [0.36, 0.593, -0.43]],
    ['box', 'metal', [0.045, 0.03, 0.04], [0.48, 0.82, -0.46]],
    ['box', 'metal', [0.045, 0.03, 0.04], [0.48, 0.18, -0.46]],
    ['shell', 'body', [1, 0.045, 1], [0, 0.0225, 0], { wall: 0.04, radius: 0.04 }],
    ['box', 'body', [0.94, 0.02, 0.94], [0, 0.01, 0]],
    ['cyl', 'metal', [0.09, 0.005, 0.09], [0, 0.023, 0]],
    ['box', 'glass', [0.01, 0.9, 0.96], [0.48, 0.495, 0]],
    ['box', 'glass', [0.96, 0.9, 0.01], [0, 0.495, 0.48]],
    ['box', 'glass', [0.01, 0.9, 0.96], [-0.48, 0.495, 0]],
    ['box', 'metal', [0.025, 0.92, 0.025], [-0.48, 0.5, -0.48]],
    ['box', 'metal', [0.025, 0.012, 0.98], [-0.48, 0.955, 0]],
    ['box', 'metal', [0.025, 0.92, 0.025], [0.48, 0.5, 0.48]],
    ['box', 'metal', [0.025, 0.92, 0.025], [0.48, 0.5, -0.48]],
    ['box', 'metal', [0.025, 0.92, 0.025], [-0.48, 0.5, 0.48]],
    ['box', 'metal', [0.025, 0.012, 0.98], [0.48, 0.955, 0]],
    ['box', 'metal', [0.98, 0.012, 0.025], [0, 0.955, 0.48]],
    ['cylZ', 'metal', [0.03, 0.14, 0.03], [0.41, 0.52, 0.5]],
    ['cyl', 'metal', [0.03, 0.5, 0.03], [0, 0.7, -0.47]],
    ['cylZ', 'metal', [0.025, 0.012, 0.24], [0, 0.95, -0.36]],
    ['cyl', 'metal', [0.3, 0.012, 0.3], [0, 0.94, -0.24]],
    ['box', 'metal', [0.2, 0.05, 0.05], [0, 0.48, -0.46]],
    ['cylZ', 'metal', [0.05, 0.025, 0.08], [-0.07, 0.48, -0.42]],
    ['cylZ', 'metal', [0.05, 0.025, 0.08], [0.07, 0.48, -0.42]]
  ],
  toilet: [
    // raised lid with its hinge, water supply from the wall
    ['cylZ', 'body', [0.9, 0.42, 0.03], [0, 0.76, -0.225]],
    ['cylX', 'metal', [0.5, 0.025, 0.03], [0, 0.555, -0.22]],
    ['cylZ', 'metal', [0.09, 0.045, 0.02], [-0.4, 0.2, -0.48]],
    hose('metal', 0.007, [-0.4, 0.2, -0.47], [-0.47, 0.25, -0.42], [-0.47, 0.45, -0.4], [-0.4, 0.53, -0.4]),
    ['box', 'body', [0.96, 0.46, 0.24], [0, 0.75, -0.37]],
    ['box', 'body', [1, 0.04, 0.27], [0, 0.99, -0.365]],
    ['cylZ', 'metal', [0.2, 0.014, 0.08], [0, 1.015, -0.37]],
    ['box', 'body', [0.62, 0.42, 0.34], [0, 0.22, -0.18]],
    ['cone', 'body', [0.94, 0.4, 0.66], [0, 0.32, 0.14]],
    ['cyl', 'body', [0.52, 0.14, 0.4], [0, 0.07, 0.06]],
    ['ring', 'body', [1, 0.07, 0.72], [0, 0.53, 0.13]],
    ['cyl', 'water', [0.74, 0.01, 0.53], [0, 0.522, 0.13]]
  ],
  vanity: [
    ['cyl', 'metal', [0.08, 0.008, 0.1], [0, 1.016, 0.06]],
    ['cylX', 'metal', [0.09, 0.022, 0.03], [0.045, 1.155, -0.36]],
    ['cyl', 'amber', [0.09, 0.13, 0.11], [0.42, 0.987, -0.18]],
    ['cyl', 'metal', [0.025, 0.05, 0.03], [0.42, 1.075, -0.18]],
    ['cylZ', 'metal', [0.022, 0.014, 0.09], [0.42, 1.1, -0.14]],
    ['box', 'cloth', [0.16, 0.035, 0.34], [-0.4, 0.94, 0.14]],
    ['box', 'stripe', [0.162, 0.008, 0.05], [-0.4, 0.956, 0.24]],
    ['box', 'front', [0.98, 0.64, 0.92], [0, 0.56, -0.04]],
    ['box', 'front', [0.96, 0.3, 0.04], [0, 0.715, 0.44]],
    ['box', 'front', [0.96, 0.3, 0.04], [0, 0.4, 0.44]],
    ['cylX', 'metal', [0.34, 0.016, 0.022], [0, 0.82, 0.48]],
    ['cylX', 'metal', [0.34, 0.016, 0.022], [0, 0.505, 0.48]],
    ['box', 'body', [1, 0.045, 1], [0, 0.9, 0]],
    ['cone', 'body', [0.66, 0.09, 0.66], [0, 0.965, 0.06]],
    ['ring', 'body', [0.68, 0.025, 0.68], [0, 1.01, 0.06]],
    ['cyl', 'water', [0.58, 0.004, 0.58], [0, 1.012, 0.06]],
    ['cyl', 'metal', [0.055, 0.22, 0.07], [0, 1.03, -0.36]],
    ['cylZ', 'metal', [0.04, 0.028, 0.26], [0, 1.13, -0.24]]
  ],
  mirror: [
    ['box', 'light', [1, 1, 0.25], [0, 0.5, -0.35]],
    ['box', 'metal', [0.97, 0.978, 0.5], [0, 0.5, 0]],
    ['plane', 'mirror', [0.955, 0.966, 0], [0, 0.5, 0.52]],
    ['cylZ', 'light', [0.06, 0.045, 0.08], [0.36, 0.08, 0.33]]
  ],
  cabinet: [
    ['box', 'body', [1, 0.012, 0.98], [0, 0.994, -0.01]],
    ['box', 'dark', [0.9, 0.035, 0.8], [0, 0.04, -0.05]],
    ...[0.12, 0.93].flatMap((y): Part[] => {
      return [
        ['cyl', 'metal', [0.035, 0.03, 0.02], [-0.47, y, 0.485]],
        ['cyl', 'metal', [0.035, 0.03, 0.02], [0.47, y, 0.485]]
      ]
    }),
    // lower and upper cupboards with an open niche between them
    ['box', 'body', [1, 0.47, 0.92], [0, 0.285, -0.04]],
    ['box', 'body', [1, 0.32, 0.92], [0, 0.84, -0.04]],
    ['box', 'body', [1, 0.16, 0.06], [0, 0.6, -0.47]],
    ['box', 'body', [0.05, 0.16, 0.92], [-0.475, 0.6, -0.04]],
    ['box', 'body', [0.05, 0.16, 0.92], [0.475, 0.6, -0.04]],
    ['box', 'cloth', [0.5, 0.03, 0.6], [-0.1, 0.535, 0]],
    ['box', 'stripe', [0.5, 0.03, 0.6], [-0.1, 0.565, 0]],
    ['cyl', 'amber', [0.14, 0.08, 0.16], [0.28, 0.56, 0.05]],
    ['cyl', 'metal', [0.06, 0.015, 0.07], [0.28, 0.607, 0.05]],
    ['box', 'front', [0.485, 0.45, 0.06], [-0.248, 0.285, 0.45]],
    ['box', 'front', [0.485, 0.45, 0.06], [0.248, 0.285, 0.45]],
    ['box', 'front', [0.485, 0.31, 0.06], [-0.248, 0.838, 0.45]],
    ['box', 'front', [0.485, 0.31, 0.06], [0.248, 0.838, 0.45]],
    ['cyl', 'metal', [0.03, 0.12, 0.035], [-0.07, 0.4, 0.51]],
    ['cyl', 'metal', [0.03, 0.12, 0.035], [0.07, 0.4, 0.51]],
    ['cyl', 'metal', [0.03, 0.12, 0.035], [-0.07, 0.76, 0.51]],
    ['cyl', 'metal', [0.03, 0.12, 0.035], [0.07, 0.76, 0.51]],
    ['cyl', 'metal', [0.08, 0.05, 0.09], [-0.4, 0.025, 0.35]],
    ['cyl', 'metal', [0.08, 0.05, 0.09], [0.4, 0.025, 0.35]],
    ['cyl', 'metal', [0.08, 0.05, 0.09], [-0.4, 0.025, -0.4]],
    ['cyl', 'metal', [0.08, 0.05, 0.09], [0.4, 0.025, -0.4]]
  ],
  towelRail: [
    // a folded towel over the middle bar
    ['box', 'cloth', [0.68, 0.025, 0.45], [0, 0.665, 0.22]],
    ['box', 'cloth', [0.68, 0.32, 0.14], [0, 0.515, 0.42]],
    ['box', 'stripe', [0.69, 0.018, 0.16], [0, 0.405, 0.42]],
    ['box', 'stripe', [0.69, 0.008, 0.16], [0, 0.38, 0.42]],
    ['cylZ', 'metal', [0.07, 0.045, 0.35], [0.45, 0.03, 0.2]],
    // invisible grab area: the pointer would otherwise fall through the gaps between the bars
    ['box', 'hit', [1, 1, 1], [0, 0.5, 0]],
    ['cyl', 'body', [0.06, 1, 0.375], [-0.45, 0.5, 0.15]],
    ['cyl', 'body', [0.06, 1, 0.375], [0.45, 0.5, 0.15]],
    ...[0.08, 0.18, 0.28, 0.46, 0.56, 0.66, 0.84, 0.94].map((y): Part => {
      return ['cylX', 'body', [0.9, 0.028, 0.28], [0, y, 0.15]]
    }),
    ...[0.12, 0.88].flatMap((y): Part[] => {
      return [
        ['cylZ', 'metal', [0.05, 0.031, 0.6], [-0.45, y, -0.2]],
        ['cylZ', 'metal', [0.05, 0.031, 0.6], [0.45, y, -0.2]]
      ]
    })
  ],
  door: [
    ['box', 'body', [0.08, 1, 1], [-0.46, 0.5, 0]],
    ['box', 'body', [0.08, 1, 1], [0.46, 0.5, 0]],
    ['box', 'body', [0.84, 0.04, 1], [0, 0.98, 0]],
    ['box', 'front', [0.83, 0.955, 0.5], [0, 0.48, 0]],
    ['box', 'front', [0.6, 0.36, 0.2], [0, 0.72, 0.25]],
    ['box', 'front', [0.6, 0.3, 0.2], [0, 0.23, 0.25]],
    ['cylZ', 'metal', [0.07, 0.027, 0.2], [0.31, 0.48, 0.34]],
    ['cylZ', 'metal', [0.03, 0.012, 0.3], [0.31, 0.48, 0.55]],
    ['cylX', 'metal', [0.16, 0.012, 0.2], [0.25, 0.48, 0.72]],
    ['cylZ', 'metal', [0.035, 0.015, 0.2], [0.31, 0.43, 0.34]],
    ['cyl', 'metal', [0.025, 0.05, 0.2], [-0.415, 0.83, 0.3]],
    ['cyl', 'metal', [0.025, 0.05, 0.2], [-0.415, 0.17, 0.3]],
    ['box', 'dark', [0.84, 0.006, 0.9], [0, 0.003, 0]]
  ],
  ceilingLamp: [
    ['cyl', 'metal', [1, 0.5, 1], [0, 0.75, 0]],
    ['cyl', 'lamp', [0.86, 0.45, 0.86], [0, 0.28, 0]],
    ['ring', 'metal', [0.92, 0.3, 0.92], [0, 0.45, 0]]
  ],
  wallLamp: [
    ['box', 'metal', [0.6, 0.55, 0.14], [0, 0.45, -0.43]],
    ['cylZ', 'metal', [0.16, 0.09, 0.45], [0, 0.45, -0.18]],
    ['cyl', 'lamp', [0.72, 0.62, 0.62], [0, 0.55, 0.15]],
    ['cyl', 'metal', [0.8, 0.05, 0.69], [0, 0.885, 0.15]],
    ['cyl', 'metal', [0.8, 0.05, 0.69], [0, 0.215, 0.15]]
  ],
  washer: [
    ['box', 'body', [0.26, 0.11, 0.015], [-0.32, 0.89, 0.485]],
    ['box', 'dark', [0.14, 0.012, 0.015], [-0.32, 0.868, 0.492]],
    ...[0.08, 0.13, 0.18].map((x): Part => {
      return ['cylZ', 'metal', [0.028, 0.02, 0.025], [x, 0.89, 0.48]]
    }),
    ['box', 'light', [0.09, 0.022, 0.005], [-0.04, 0.897, 0.487]],
    ['ringZ', 'dark', [0.54, 0.382, 0.04], [0, 0.45, 0.487]],
    ['ringZ', 'metal', [0.3, 0.212, 0.015], [0, 0.45, 0.456]],
    ['box', 'metal', [0.035, 0.12, 0.035], [0.31, 0.45, 0.49]],
    ['box', 'dark', [0.3, 0.004, 0.005], [0.3, 0.12, 0.442]],
    ['box', 'body', [1, 0.97, 0.94], [0, 0.515, -0.03]],
    ['box', 'front', [0.98, 0.16, 0.04], [0, 0.89, 0.45]],
    ['cylZ', 'metal', [0.13, 0.092, 0.08], [0.3, 0.89, 0.48]],
    ['box', 'dark', [0.26, 0.07, 0.02], [-0.02, 0.89, 0.475]],
    ['box', 'front', [0.3, 0.09, 0.03], [-0.32, 0.89, 0.47]],
    ['ringZ', 'metal', [0.66, 0.466, 0.09], [0, 0.45, 0.455]],
    ['cylZ', 'dark', [0.52, 0.367, 0.02], [0, 0.45, 0.445]],
    ['cylZ', 'glass', [0.5, 0.353, 0.07], [0, 0.45, 0.46]],
    ['box', 'dark', [0.96, 0.03, 0.9], [0, 0.015, -0.03]]
  ]
}

let grain: Texture | undefined

/** Vertical wood grain, multiplied by the paint color */
const woodGrain = () => {
  if (grain) {
    return grain
  }

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const context = canvas.getContext('2d')!

  context.fillStyle = '#fff'
  context.fillRect(0, 0, 512, 512)

  // fixed formulas instead of random numbers: the same picture on every visit
  for (let i = 0; i < 70; i++) {
    const x = (i * 197) % 512

    context.strokeStyle = `rgba(60, 35, 15, ${0.03 + ((i * 7) % 10) / 110})`
    context.lineWidth = 1 + ((i * 13) % 4)
    context.beginPath()
    context.moveTo(x, 0)
    context.bezierCurveTo(x + ((i * 11) % 21) - 10, 170, x - ((i * 17) % 21) + 10, 340, x, 512)
    context.stroke()
  }

  grain = new CanvasTexture(canvas)
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.colorSpace = SRGBColorSpace
  // box faces are mapped in metres: one texture covers 0.6 m
  grain.repeat.set(1 / 0.6, 1 / 0.6)

  return grain
}

const Material = ({ surface, item, invalid }: { surface: Surface; item: IItem; invalid: boolean }) => {
  const paint = PAINTS[surface === 'front' ? item.front : item.body]
  const fixed = {
    glass: { color: '#cfeef2', roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.25, depthWrite: false },
    metal: { color: '#dfe4e7', roughness: 0.15, metalness: 1 },
    dark: { color: '#262b2f', roughness: 0.4 },
    mirror: { color: '#ffffff' },
    water: { color: '#a9d8de', roughness: 0.02, transparent: true, opacity: 0.6 },
    light: { color: '#fff6e0', emissive: '#ffe9bd', emissiveIntensity: 0.9 },
    cloth: { color: '#5f9c96', roughness: 1 },
    stripe: { color: '#e9e4d8', roughness: 1 },
    amber: { color: '#b8732c', roughness: 0.15 },
    teal: { color: '#2f7d77', roughness: 0.25 },
    // a diffuser: glows while the lamp is on
    lamp: item.off ? { color: '#9aa0a4', roughness: 0.3 } : { color: '#fff4da', emissive: '#ffd896', emissiveIntensity: 2 }
  }

  // a planar reflection: the room is rendered once more from behind the glass
  if (surface === 'mirror' && !invalid) {
    return (
      <MeshReflectorMaterial
        mirror={1}
        resolution={1024}
        mixStrength={1}
        color="#eef3f4"
      />
    )
  }

  if (surface === 'hit') {
    return <meshBasicMaterial visible={false} />
  }

  const painted = surface === 'body' || surface === 'front'
  const wood = painted && ['oak', 'walnut'].includes(surface === 'front' ? item.front : item.body)

  return (
    <meshStandardMaterial
      // a new material when the map appears or goes away: three.js does not recompile on its own
      key={wood ? 'wood' : 'plain'}
      {...(painted ? paint : fixed[surface])}
      {...(wood && { map: woodGrain() })}
      {...(invalid && { color: '#b91c1c' })}
    />
  )
}

const rounded = <T extends Path>(path: T, w: number, d: number, radius: number) => {
  const [x, y] = [w / 2, d / 2]
  const r = Math.max(0.005, Math.min(radius, x, y))

  path.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  path.absarc(r - x, y - r, r, Math.PI / 2, Math.PI, false)
  path.absarc(r - x, r - y, r, Math.PI, Math.PI * 1.5, false)
  path.absarc(x - r, r - y, r, Math.PI * 1.5, Math.PI * 2, false)

  return path
}

const ShellGeometry = ({ w, h, d, wall, radius }: { w: number; h: number; d: number; wall: number; radius: number }) => {
  const shape = useMemo(() => {
    const outline = rounded(new Shape(), w, d, radius)

    outline.holes.push(rounded(new Path(), w - wall * 2, d - wall * 2, radius - wall))

    return outline
  }, [w, d, wall, radius])

  return <extrudeGeometry args={[shape, { depth: h, bevelEnabled: false, curveSegments: 16 }]} />
}

const TubeShape = ({ points, radius }: { points: Vec[]; radius: number }) => {
  const curve = useMemo(() => {
    return new CatmullRomCurve3(
      points.map((point) => {
        return new Vector3(...point)
      })
    )
  }, [points])

  return <tubeGeometry args={[curve, 40, radius, 8]} />
}

const Piece = ({ part, item, invalid }: { part: Part; item: IItem; invalid: boolean }) => {
  const [kind, surface, size, at, extra] = part
  const { w, d, h } = itemSize(item)
  const [sx, sy, sz] = [size[0] * w, size[1] * h, size[2] * d]
  const position: Vec = [at[0] * w, at[1] * h, at[2] * d]
  const points = useMemo(() => {
    return extra?.points?.map(([x, y, z]): Vec => {
      return [x * w, y * h, z * d]
    })
  }, [extra, w, h, d])
  const material = (
    <Material
      surface={surface}
      item={item}
      invalid={invalid}
    />
  )

  if (kind === 'box' && surface !== 'hit') {
    return (
      <RoundedBox
        args={[sx, sy, sz]}
        radius={Math.min(0.015, sx / 3, sy / 3, sz / 3)}
        position={position}
        castShadow={CATALOG[item.type].light === undefined}
        receiveShadow
      >
        {material}
      </RoundedBox>
    )
  }

  // geometries are unit sized and stretched; the scale is given in the local axes, before the rotation
  const transform: Record<Kind, { scale?: Vec; rotation?: Vec }> = {
    box: { scale: [sx, sy, sz] },
    cyl: { scale: [sx, sy, sz] },
    cone: { scale: [sx, sy, sz] },
    cylX: { scale: [sy, sx, sz], rotation: [0, 0, Math.PI / 2] },
    cylZ: { scale: [sx, sz, sy], rotation: [Math.PI / 2, 0, 0] },
    ring: { scale: [sx, sz, sy / (TUBE * 2)], rotation: [-Math.PI / 2, 0, 0] },
    ringZ: { scale: [sx, sy, sz / (TUBE * 2)] },
    shell: { rotation: [-Math.PI / 2, 0, 0] },
    tube: {},
    plane: {}
  }
  transform.plane.scale = [sx, sy, 1]

  return (
    <mesh
      {...transform[kind]}
      // a shell is extruded upwards from its bottom, the others are centred
      // see-through parts and the lamp itself must not block the light
      castShadow={!['glass', 'water', 'hit', 'lamp'].includes(surface) && CATALOG[item.type].light === undefined}
      receiveShadow={surface !== 'glass'}
      position={kind === 'shell' ? [position[0], position[1] - sy / 2, position[2]] : position}
    >
      {kind === 'box' && <boxGeometry />}

      {kind === 'plane' && <planeGeometry />}

      {kind.startsWith('cyl') && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}

      {kind === 'cone' && <cylinderGeometry args={[0.5, 0.32, 1, 32]} />}

      {kind.startsWith('ring') && <torusGeometry args={[0.5 - TUBE, TUBE, 16, 48]} />}

      {extra?.wall !== undefined && (
        <ShellGeometry
          w={sx}
          h={sy}
          d={sz}
          wall={extra.wall}
          radius={extra.radius}
        />
      )}

      {points && (
        <TubeShape
          points={points}
          radius={extra!.radius}
        />
      )}

      {material}
    </mesh>
  )
}

export const ItemModel = ({ item, invalid, shadow }: { item: IItem; invalid: boolean; shadow: boolean }) => {
  const { light } = CATALOG[item.type]
  const { d, h } = itemSize(item)

  return (
    <group position-y={bottom(item)}>
      {PARTS[item.type].map((part, index) => {
        return (
          <Piece
            key={index}
            part={part}
            item={item}
            invalid={invalid}
          />
        )
      })}

      {light !== undefined && !item.off && (
        <pointLight
          // under the ceiling lamp, in front of the wall one
          position={CATALOG[item.type].ceiling ? [0, -0.04, 0] : [0, h * 0.5, d * 0.45]}
          color="#ffdcae"
          intensity={light}
          castShadow={shadow}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.05}
          shadow-bias={-0.002}
          shadow-normalBias={0.02}
        />
      )}
    </group>
  )
}
