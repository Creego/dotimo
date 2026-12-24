import { describe, expect, it } from 'vitest'

import { estimate } from './estimate'
import { aimAtWall, faceWall, footprint, hang, type IItem, place, seesWall, snap } from './geometry'
import { loadRoom, roomActions, roomReducer, saveRoom, STORAGE_KEY } from './room'

const room = { width: 2.4, length: 2.6, height: 2.6 }

const item = (patch: Partial<IItem>): IItem => {
  return { id: 'a', type: 'toilet', size: 0, x: 0, z: 0, turn: 0, body: 'white', front: 'oak', ...patch }
}

const empty = () => {
  localStorage.clear()

  return loadRoom()
}

describe('geometry', () => {
  it('keeps items inside the walls', () => {
    expect(place(room, [], item({ x: 10, z: -10 }))).toMatchObject({ x: 1.2 - 0.19, z: -1.3 + 0.325 })
  })

  it('swaps width and depth on a quarter turn', () => {
    expect(footprint(item({ turn: 1 }))).toEqual({ x: 0.65, z: 0.38 })
  })

  it('refuses intersections but lets a mirror hang above a vanity', () => {
    const vanity = item({ id: 'v', type: 'vanity' })

    expect(place(room, [vanity], item({}))).toBeNull()
    expect(place(room, [vanity], item({ id: 'm', type: 'mirror' }))).not.toBeNull()
  })

  it('hangs a wall-mounted item on the far wall under the pointer', () => {
    const rail = item({ type: 'towelRail', z: -1.26 })
    // camera in front of the room on the right, looking left
    const origin = { x: 3, y: 2, z: 1 }
    const hit = aimAtWall(room, origin, { x: -4.2, y: -0.5, z: -1 })!

    expect(hit.turn).toBe(1)
    expect(hang(room, rail, hit, { along: 0, up: 0 })).toMatchObject({ turn: 1, x: -1.2 + 0.04, y: 1.5, z: 0 })
    expect(aimAtWall(room, origin, { x: -4.2, y: -0.5, z: -1 }, 2)).toBeNull()
  })

  it('hangs a ceiling lamp in the middle, under the ceiling, whatever the height', () => {
    let state = roomReducer(empty(), roomActions.add({ id: 'l', type: 'ceilingLamp' }))

    expect(state.items[0]).toMatchObject({ x: 0, z: 0, y: 2.6 - 0.08 })

    state = roomReducer(state, roomActions.resize({ ...state.size, height: 3 }))
    expect(state.items[0]!.y).toBeCloseTo(2.92)
  })

  it('keeps a raised item under the ceiling and above the floor', () => {
    expect(place(room, [], item({ type: 'towelRail', y: 5 }))!.y).toBeCloseTo(1.8)
    expect(place(room, [], item({ type: 'towelRail', y: -1 }))!.y).toBe(0)
    expect(place(room, [], item({}))!.y).toBeUndefined()
  })

  it('snaps to a wall and to a neighbour within 10 cm only', () => {
    expect(snap(room, [], item({ x: 0.95 })).x).toBeCloseTo(1.01)
    expect(snap(room, [], item({ x: 0.8 })).x).toBe(0.8)
    expect(snap(room, [item({ id: 'b' })], item({ x: 0.43 })).x).toBeCloseTo(0.38)
  })
})

describe('turning to a wall', () => {
  it('turns a floor fixture brought close to a wall and leaves it alone elsewhere', () => {
    expect(faceWall(room, item({ x: -0.8 })).turn).toBe(1)
    expect(faceWall(room, item({ x: 0.8 })).turn).toBe(3)
    expect(faceWall(room, item({ z: 0.9 })).turn).toBe(2)
    expect(faceWall(room, item({ turn: 3 })).turn).toBe(3)
  })

  it('keeps the current wall in a corner until the other one is clearly closer', () => {
    expect(faceWall(room, item({ x: -0.82, z: -0.95, turn: 0 })).turn).toBe(0)
    expect(faceWall(room, item({ x: -0.95, z: -0.75, turn: 0 })).turn).toBe(1)
  })

  it('turns the shower by the nearest corner', () => {
    const turn = (x: number, z: number) => {
      return faceWall(room, item({ type: 'shower', x, z })).turn
    }

    expect([turn(-0.5, -0.5), turn(-0.5, 0.5), turn(0.5, 0.5), turn(0.5, -0.5)]).toEqual([0, 1, 2, 3])
  })

  it('does not turn what hangs on a wall or under the ceiling', () => {
    for (const type of ['mirror', 'door', 'ceilingLamp'] as const) {
      expect(faceWall(room, item({ type, x: -1.1 })).turn).toBe(0)
    }
  })
})

describe('door', () => {
  const door = item({ id: 'd', type: 'door', z: -1.26 })

  it('cannot leave its wall', () => {
    expect(place(room, [], { ...door, z: 0 })).toMatchObject({ z: -1.3 + 0.04 })
    expect(place(room, [], { ...door, turn: 1, x: 0, z: 0 })).toMatchObject({ x: -1.2 + 0.04, z: 0 })
  })

  it('stays on the floor when dragged to another wall', () => {
    expect(hang(room, door, { turn: 1, x: -1.2, y: 1.5, z: 0 }, { along: 0, up: -1 }).y).toBeUndefined()
  })

  it('is cut out of the wall area', () => {
    const state = roomReducer(empty(), roomActions.add({ id: 'd', type: 'door' }))

    expect(estimate(state).surfaces[0]!.area).toBeCloseTo(26 - 0.7 * 2.1)
  })

  it('is seen only while its wall is drawn', () => {
    const camera = { x: 3, y: 2, z: 0 }

    expect([0, 1, 2, 3].map((turn) => { return seesWall(room, turn, camera) })).toEqual([true, true, true, false])
  })
})

describe('room', () => {
  it('adds items without overlaps until there is no space', () => {
    let state = empty()

    for (let i = 0; i < 12; i++) {
      state = roomReducer(state, roomActions.add({ id: String(i), type: 'bathtub' }))
    }

    expect(state.noSpace).toBe(true)
    expect(state.items.length).toBeGreaterThan(1)

    for (const one of state.items) {
      expect(place(state.size, state.items, one)).toEqual(one)
    }
  })

  it('refuses to shrink the room instead of dropping items', () => {
    let state = roomReducer(empty(), roomActions.add({ id: 'a', type: 'bathtub' }))

    state = roomReducer(state, roomActions.update({ id: 'a', patch: { size: 2 } }))
    state = roomReducer(state, roomActions.resize({ width: 1.5, length: 1.5, height: 2.6 }))

    expect(state.noSpace).toBe(true)
    expect(state.size.width).toBe(2.4)
    expect(state.items).toHaveLength(1)
  })

  it('sums items and finishes', () => {
    const state = roomReducer(empty(), roomActions.add({ id: 'a', type: 'toilet' }))

    expect(estimate(state).total).toBe(12000 + Math.round(26 * 1400) + Math.round(6.24 * 2900))
  })

  it('remembers switched off lights', () => {
    let state = roomReducer(empty(), roomActions.add({ id: 'l', type: 'wallLamp' }))

    state = roomReducer(state, roomActions.update({ id: 'l', patch: { off: true } }))
    saveRoom(roomReducer(state, roomActions.toggleDaylight()))

    expect(loadRoom()).toMatchObject({ daylight: false, items: [{ off: true }] })
  })

  it('restores a saved room and ignores a damaged one', () => {
    saveRoom(roomReducer(empty(), roomActions.add({ id: 'a', type: 'toilet' })))
    expect(loadRoom().items).toHaveLength(1)

    localStorage.setItem(STORAGE_KEY, '{"items":"nope"}')
    expect(loadRoom().items).toEqual([])
  })
})
