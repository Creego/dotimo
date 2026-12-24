import type { MouseEventHandler, ReactNode } from 'react'

export default interface IButton {
  type?: 'button' | 'submit' | 'reset'
  /** Renders a router link styled as a button. Use it for navigation, a real button for actions. */
  to?: string
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  onClick?: MouseEventHandler<HTMLButtonElement>
  children?: ReactNode
}
