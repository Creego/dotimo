import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { z } from 'zod'

import { FINISHES, type FinishId, ITEM_TYPES, type ItemType, LIMITS, type PaintId, PAINTS } from './catalog'
import { findSpot, type IItem, type IRoomSize, place } from './geometry'

export const STORAGE_KEY = 'room'

const keys = <T extends object>(object: T) => {
  return Object.keys(object) as [keyof T & string, ...(keyof T & string)[]]
}

const range = ({ min, max }: { min: number; max: number }) => {
  return z.number().min(min).max(max)
}

const savedSchema = z.object({
  size: z.object({ width: range(LIMITS.width), length: range(LIMITS.length), height: range(LIMITS.height) }),
  wall: z.enum(keys(FINISHES)),
  floor: z.enum(keys(FINISHES)),
  /** the general room light, besides the lamps */
  daylight: z.boolean().default(true),
  items: z
    .array(
      z.object({
        id: z.string(),
        type: z.enum(ITEM_TYPES),
        size: z.number().int().min(0),
        x: z.number(),
        z: z.number(),
        turn: z.number().int().min(0).max(3),
        y: z.number().min(0).optional(),
        off: z.boolean().optional(),
        body: z.enum(keys(PAINTS)),
        front: z.enum(keys(PAINTS))
      })
    )
    .max(50)
})

type ISaved = z.infer<typeof savedSchema>

export interface IRoomState extends ISaved {
  selected: string | null
  /** the last action was refused because something would not fit */
  noSpace: boolean
}

const defaults: ISaved = {
  size: { width: 2.4, length: 2.6, height: 2.6 },
  wall: 'whiteTile',
  floor: 'graphiteStone',
  daylight: true,
  items: []
}

export const loadRoom = (): IRoomState => {
  let saved = defaults

  try {
    saved = savedSchema.parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? ''))
  } catch {
    // nothing saved, blocked storage or a damaged value: start with an empty room
  }

  return { ...saved, selected: null, noSpace: false }
}

export const saveRoom = ({ size, wall, floor, daylight, items }: IRoomState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ size, wall, floor, daylight, items }))
  } catch {
    // not persisted, the room lasts until the tab is closed
  }
}

// Applies a change to one item if the result still fits
const change = (state: IRoomState, id: string, patch: Partial<IItem>) => {
  const index = state.items.findIndex((item) => {
    return item.id === id
  })
  const next = index < 0 ? null : place(state.size, state.items, { ...state.items[index]!, ...patch })

  state.noSpace = !next

  if (next) {
    state.items[index] = next
  }
}

const slice = createSlice({
  name: 'room',
  initialState: loadRoom,
  reducers: {
    add: (state, { payload }: PayloadAction<{ id: string; type: ItemType }>) => {
      const item = findSpot(state.size, state.items, { ...payload, size: 0, x: 0, z: 0, turn: 0, body: 'white', front: 'oak' })

      state.noSpace = !item

      if (item) {
        state.items.push(item)
        state.selected = item.id
      }
    },
    update: (state, { payload }: PayloadAction<{ id: string; patch: Partial<IItem> }>) => {
      change(state, payload.id, payload.patch)
    },
    remove: (state, { payload }: PayloadAction<string>) => {
      state.items = state.items.filter((item) => {
        return item.id !== payload
      })
      state.selected = null
      state.noSpace = false
    },
    select: (state, { payload }: PayloadAction<string | null>) => {
      state.selected = payload
      state.noSpace = false
    },
    // Refused as a whole if any item would not fit: nothing is deleted behind the user's back
    resize: (state, { payload }: PayloadAction<IRoomSize>) => {
      const placed: IItem[] = []

      for (const item of state.items) {
        const next = place(payload, placed, item)

        if (!next) {
          state.noSpace = true

          return
        }

        placed.push(next)
      }

      state.size = payload
      state.items = placed
      state.noSpace = false
    },
    setFinish: (state, { payload }: PayloadAction<{ surface: 'floor' | 'wall'; finish: FinishId }>) => {
      state[payload.surface] = payload.finish
    },
    toggleDaylight: (state) => {
      state.daylight = !state.daylight
    },
    reset: () => {
      return { ...defaults, selected: null, noSpace: false }
    }
  }
})

export const roomActions = slice.actions
export const roomReducer = slice.reducer
export type { PaintId }
