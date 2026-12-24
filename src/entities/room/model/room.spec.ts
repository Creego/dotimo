import { describe, expect, it } from 'vitest'

import { estimate } from './estimate'
import { aimAtWall, footprint, hang, type IItem, place, snap } from './geometry'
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
