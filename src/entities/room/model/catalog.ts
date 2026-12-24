// Demo catalog: sizes in metres (width, depth, height), prices are invented.
export interface ISize {
  w: number
  d: number
  h: number
  price: number
}

interface IProduct {
  /** height of the bottom edge above the floor */
  y: number
  sizes: ISize[]
  /** has a second, separately painted part (front, door, panel) */
  hasFront: boolean
  /** built into a wall: always against it, even when standing on the floor */
  onWall?: boolean
  /** hangs under the ceiling */
  ceiling?: boolean
  /** brightness of a lamp, in candelas */
  light?: number
}

export const ITEM_TYPES = ['bathtub', 'shower', 'toilet', 'vanity', 'mirror', 'cabinet', 'towelRail', 'washer', 'ceilingLamp', 'wallLamp', 'door'] as const
export type ItemType = (typeof ITEM_TYPES)[number]

export const CATALOG: Record<ItemType, IProduct> = {
  bathtub: {
    y: 0,
    hasFront: true,
    sizes: [
      { w: 1.5, d: 0.7, h: 0.6, price: 18000 },
      { w: 1.7, d: 0.75, h: 0.6, price: 24000 },
      { w: 1.8, d: 0.8, h: 0.6, price: 31000 }
    ]
  },
  shower: {
    y: 0,
    hasFront: false,
    sizes: [
      { w: 0.8, d: 0.8, h: 2, price: 27000 },
      { w: 0.9, d: 0.9, h: 2, price: 32000 },
      { w: 1, d: 1, h: 2, price: 39000 }
    ]
  },
  toilet: { y: 0, hasFront: false, sizes: [{ w: 0.38, d: 0.65, h: 0.8, price: 12000 }] },
  vanity: {
    y: 0,
    hasFront: true,
    sizes: [
      { w: 0.6, d: 0.48, h: 0.9, price: 16000 },
      { w: 0.8, d: 0.48, h: 0.9, price: 21000 },
      { w: 1, d: 0.48, h: 0.9, price: 27000 }
    ]
  },
  mirror: { y: 1.15, hasFront: false, sizes: [{ w: 0.6, d: 0.04, h: 0.8, price: 7000 }] },
  cabinet: { y: 0, hasFront: true, sizes: [{ w: 0.4, d: 0.35, h: 1.6, price: 14000 }] },
  towelRail: { y: 0.9, hasFront: false, sizes: [{ w: 0.5, d: 0.08, h: 0.8, price: 6000 }] },
  washer: { y: 0, hasFront: true, sizes: [{ w: 0.6, d: 0.5, h: 0.85, price: 35000 }] },
  ceilingLamp: { y: 0, ceiling: true, light: 5, hasFront: false, sizes: [{ w: 0.3, d: 0.3, h: 0.08, price: 3500 }] },
  wallLamp: { y: 1.7, light: 1.6, hasFront: false, sizes: [{ w: 0.14, d: 0.16, h: 0.24, price: 2800 }] },
  door: {
    y: 0,
    onWall: true,
    hasFront: true,
    sizes: [
      { w: 0.7, d: 0.08, h: 2.1, price: 14000 },
      { w: 0.8, d: 0.08, h: 2.1, price: 15000 },
      { w: 0.9, d: 0.08, h: 2.1, price: 17000 }
    ]
  }
}

/** Colors of the items themselves */
export const PAINTS = {
  white: { color: '#f4f5f5', roughness: 0.15 },
  sand: { color: '#d8c8ae', roughness: 0.35 },
  graphite: { color: '#3b4045', roughness: 0.5 },
  oak: { color: '#b08455', roughness: 0.7 },
  walnut: { color: '#6b4630', roughness: 0.7 },
  teal: { color: '#2f7d77', roughness: 0.4 }
} as const
export type PaintId = keyof typeof PAINTS

/** Wall and floor finishes. `tile` is the tile side in metres, price is per square metre. */
export const FINISHES = {
  whiteTile: { color: '#eceeee', tile: 0.3, roughness: 0.25, price: 1400 },
  sandTile: { color: '#d9c7a7', tile: 0.4, roughness: 0.4, price: 1700 },
  sageTile: { color: '#9db3a0', tile: 0.2, roughness: 0.25, price: 2100 },
  terracotta: { color: '#b5674a', tile: 0.2, roughness: 0.8, price: 2300 },
  graphiteStone: { color: '#4a5055', tile: 0.6, roughness: 0.6, price: 2900 },
  marble: { color: '#dcdad6', tile: 0.8, roughness: 0.1, price: 4200 },
  paint: { color: '#c9d6d8', tile: 0, roughness: 0.9, price: 450 }
} as const
export type FinishId = keyof typeof FINISHES

export const LIMITS = {
  width: { min: 1.5, max: 5 },
  length: { min: 1.5, max: 5 },
  height: { min: 2.2, max: 3.2 }
} as const
