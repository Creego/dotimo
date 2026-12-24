import { CATALOG, type ItemType, type PaintId } from './catalog'

export interface IRoomSize {
  width: number
  length: number
  height: number
}

/** `x`, `z` is the centre on the floor plan, the origin is the middle of the room. `turn` is in quarter turns. */
export interface IItem {
  id: string
  type: ItemType
  size: number
  x: number
  z: number
  turn: number
  body: PaintId
  front: PaintId
  /** height of the bottom edge, set only for wall-mounted items */
  y?: number
  /** a switched off lamp */
  off?: boolean
}

export interface IVector {
  x: number
  y: number
  z: number
}

export interface IWallHit extends IVector {
  turn: number
}

export const SNAP_DISTANCE = 0.1
const EPSILON = 0.001

export const itemSize = (item: Pick<IItem, 'size' | 'type'>) => {
  return CATALOG[item.type].sizes[item.size] ?? CATALOG[item.type].sizes[0]!
}

/** Size on the floor plan, after rotation */
export const footprint = (item: IItem) => {
  const { w, d } = itemSize(item)

  return item.turn % 2 === 0 ? { x: w, z: d } : { x: d, z: w }
}

/** Height of the bottom edge above the floor */
export const bottom = (item: Pick<IItem, 'type' | 'y'>) => {
  return item.y ?? CATALOG[item.type].y
}

const span = (item: IItem, axis: 'x' | 'z') => {
  const half = footprint(item)[axis] / 2

  return [item[axis] - half, item[axis] + half] as const
}

const intersects = (a: readonly [number, number], b: readonly [number, number]) => {
  return a[0] < b[1] - EPSILON && b[0] < a[1] - EPSILON
}

const vertical = (item: IItem) => {
  const y = bottom(item)

  return [y, y + itemSize(item).h] as const
}

const overlaps = (a: IItem, b: IItem) => {
  return intersects(span(a, 'x'), span(b, 'x')) && intersects(span(a, 'z'), span(b, 'z')) && intersects(vertical(a), vertical(b))
}

const clamp = (value: number, limit: number) => {
  return Math.min(limit, Math.max(-limit, value))
}

/** Keeps the item inside the walls. Returns null if it does not fit or would intersect another item. */
export const place = (room: IRoomSize, items: IItem[], item: IItem): IItem | null => {
  const size = footprint(item)
  const limit = { x: (room.width - size.x) / 2, z: (room.length - size.z) / 2 }

  if (limit.x < -EPSILON || limit.z < -EPSILON || itemSize(item).h > room.height) {
    return null
  }

  const inside = { ...item, x: clamp(item.x, limit.x), z: clamp(item.z, limit.z) }

  if (CATALOG[item.type].ceiling) {
    inside.y = room.height - itemSize(item).h
  } else if (CATALOG[item.type].y > 0) {
    inside.y = Math.min(room.height - itemSize(item).h, Math.max(0, bottom(item)))
  }

  // a door cannot leave its wall
  if (CATALOG[item.type].onWall) {
    const axis = item.turn % 2 === 0 ? 'z' : 'x'

    inside[axis] = (item.turn < 2 ? -1 : 1) * limit[axis]
  }

  const blocked = items.some((other) => {
    return other.id !== item.id && overlaps(inside, other)
  })

  return blocked ? null : inside
}

/** Pulls the item flush to walls and to edges of other items closer than SNAP_DISTANCE */
export const snap = (room: IRoomSize, items: IItem[], item: IItem): IItem => {
  const result = { ...item }

  for (const axis of ['x', 'z'] as const) {
    const half = footprint(item)[axis] / 2
    const wall = (axis === 'x' ? room.width : room.length) / 2
    const targets = [-wall + half, wall - half]

    for (const other of items) {
      if (other.id !== item.id) {
        const [min, max] = span(other, axis)

        // flush next to it, or edges in line
        targets.push(max + half, min - half, min + half, max - half)
      }
    }

    const nearest = targets.reduce((best, target) => {
      return Math.abs(target - item[axis]) < Math.abs(best - item[axis]) ? target : best
    })

    if (Math.abs(nearest - item[axis]) <= SNAP_DISTANCE) {
      result[axis] = nearest
    }
  }

  return result
}

// indexed by the quarter turn of an item that hangs on the wall; `inward` points into the room
const WALLS = [
  { axis: 'z', along: 'x', inward: 1 },
  { axis: 'x', along: 'z', inward: 1 },
  { axis: 'z', along: 'x', inward: -1 },
  { axis: 'x', along: 'z', inward: -1 }
] as const

const wallAt = (room: IRoomSize, turn: number) => {
  const wall = WALLS[turn]!

  return { ...wall, at: (-wall.inward * (wall.axis === 'x' ? room.width : room.length)) / 2 }
}

/** True if the inner side of the wall is visible along the ray */
export const facesRay = (turn: number, direction: IVector) => {
  const { axis, inward } = WALLS[turn]!

  return direction[axis] * inward < 0
}

/** True if the camera stands on the inner side of the wall, so the wall is drawn */
export const seesWall = (room: IRoomSize, turn: number, camera: IVector) => {
  const { axis, inward, at } = wallAt(room, turn)

  return (camera[axis] - at) * inward > 0
}

/** Point under the pointer on the locked wall, or else on the far wall the ray leaves the room through */
export const aimAtWall = (room: IRoomSize, origin: IVector, direction: IVector, locked?: number): IWallHit | null => {
  const turns = locked === undefined ? [0, 1, 2, 3].filter((turn) => {
    return facesRay(turn, direction)
  }) : [locked]
  let best: IWallHit | null = null
  let nearest = Infinity

  for (const turn of turns) {
    const { axis, at } = wallAt(room, turn)
    const distance = (at - origin[axis]) / direction[axis]

    if (distance > 0 && distance < nearest) {
      nearest = distance
      best = {
        turn,
        x: origin.x + direction.x * distance,
        y: origin.y + direction.y * distance,
        z: origin.z + direction.z * distance
      }
    }
  }

  return best
}

/** How far the item is from the pointer: along its wall and in height */
export const grabOnWall = (item: IItem, hit: IWallHit) => {
  const { along } = WALLS[item.turn]!

  return { along: item[along] - hit[along], up: bottom(item) - hit.y }
}

/** Moves the item to the aimed wall, back to the wall. `place` still has to keep it inside. */
export const hang = (room: IRoomSize, item: IItem, hit: IWallHit, grab: { along: number; up: number }): IItem => {
  const { axis, along, inward, at } = wallAt(room, hit.turn)
  const turned = { ...item, turn: hit.turn, y: CATALOG[item.type].y > 0 ? hit.y + grab.up : undefined }

  return { ...turned, [axis]: at + (inward * footprint(turned)[axis]) / 2, [along]: hit[along] + grab.along }
}

/** How close the back has to come to a wall for a dragged item to turn to it */
const TURN_DISTANCE = 0.25

/**
 * Turns a floor item dragged close to a wall so that its back is against it. A shower is a corner cabin:
 * it turns by the nearest corner instead. Away from the walls the item keeps its turn.
 */
export const faceWall = (room: IRoomSize, item: IItem): IItem => {
  const { y, ceiling, onWall } = CATALOG[item.type]

  if (y > 0 || ceiling || onWall) {
    return item
  }

  if (item.type === 'shower') {
    // the back (fittings) and the left side go into the corner, by quarter turn: (-x, -z), (-x, +z), (+x, +z), (+x, -z)
    const left = item.x < 0

    return { ...item, turn: item.z < 0 ? (left ? 0 : 3) : left ? 1 : 2 }
  }

  const { d } = itemSize(item)
  // gap between the wall and the back, as if the item were turned to that wall
  const gaps = [item.z + room.length / 2, item.x + room.width / 2, room.length / 2 - item.z, room.width / 2 - item.x].map((distance) => {
    return distance - d / 2
  })
  const nearest = Math.min(...gaps)

  if (nearest > TURN_DISTANCE) {
    return item
  }

  // in a corner the current wall wins unless the other one is clearly closer
  return gaps[item.turn]! <= nearest + SNAP_DISTANCE ? item : { ...item, turn: gaps.indexOf(nearest) }
}

/** First free position with the back of the item against a wall, facing into the room */
export const findSpot = (room: IRoomSize, items: IItem[], item: IItem): IItem | null => {
  if (CATALOG[item.type].ceiling) {
    // the middle of the ceiling first, then rings around it
    for (let ring = 0; ring <= 10; ring++) {
      for (const [x, z] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]] as const) {
        const spot = place(room, items, { ...item, x: x * ring * 0.35, z: z * ring * 0.35 })

        if (spot) {
          return spot
        }
      }
    }

    return null
  }

  for (let turn = 0; turn < 4; turn++) {
    const rotated = { ...item, turn }
    const { x, z } = footprint(rotated)
    const alongX = turn % 2 === 0
    const free = (alongX ? room.width - x : room.length - z) / 2
    const fixed = (alongX ? room.length - z : room.width - x) / 2 * (turn < 2 ? -1 : 1)

    for (let step = 0; step <= Math.ceil((free * 2) / 0.05); step++) {
      const along = Math.min(free, -free + step * 0.05)
      const spot = place(room, items, alongX ? { ...rotated, x: along, z: fixed } : { ...rotated, x: fixed, z: along })

      if (spot) {
        return spot
      }
    }
  }

  return null
}
