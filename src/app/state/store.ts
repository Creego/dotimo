import { SESSION_KEY, userReducer } from '@/entities/user'

import { configureStore } from '@reduxjs/toolkit'

export const store = configureStore({ reducer: { user: userReducer } })

export type RootState = ReturnType<typeof store.getState>

// Keeps the demo session in localStorage
store.subscribe(() => {
  const { user } = store.getState().user

  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // not persisted, the session lasts until the tab is closed
  }
})
