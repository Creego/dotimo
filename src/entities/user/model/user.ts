import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface IUser {
  name: string
  email: string
}

export interface IUserState {
  user: IUser | null
}

export const SESSION_KEY = 'session'

const load = (): IUser | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY)

    return raw ? (JSON.parse(raw) as IUser) : null
  } catch {
    return null // storage blocked or the value is not valid JSON: start logged out
  }
}

// DEMO ONLY: there is no backend, so any valid credentials "work" and the profile is kept in localStorage
// (the store in app/state/store.ts saves it). With a real API keep the session in an httpOnly cookie, never tokens in localStorage.
const userSlice = createSlice({
  name: 'user',
  initialState: (): IUserState => {
    return { user: load() }
  },
  reducers: {
    login: (state, action: PayloadAction<string>) => {
      state.user = { name: action.payload.split('@')[0], email: action.payload }
    },
    register: (state, action: PayloadAction<IUser>) => {
      state.user = action.payload
    },
    updateProfile: (state, action: PayloadAction<IUser>) => {
      state.user = { ...action.payload }
    },
    logout: (state) => {
      state.user = null
    }
  }
})

export const { login, register, updateProfile, logout } = userSlice.actions
export const userReducer = userSlice.reducer

// Selectors take the part of the root state they need, so entities never import from app/
export const selectUser = (state: { user: IUserState }): IUser | null => {
  return state.user.user
}

export const selectIsAuthenticated = (state: { user: IUserState }): boolean => {
  return state.user.user !== null
}
