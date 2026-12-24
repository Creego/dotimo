import { roomReducer, saveRoom } from '@/entities/room'

import { configureStore } from '@reduxjs/toolkit'

export const store = configureStore({ reducer: { room: roomReducer } })

export type RootState = ReturnType<typeof store.getState>

// Keeps the room in localStorage
store.subscribe(() => {
  saveRoom(store.getState().room)
})
