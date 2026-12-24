// Demo content: replace with real API data.
export interface IMember {
  id: number
  name: string
  email: string
  role: 'owner' | 'admin' | 'member'
}

export const MEMBERS: IMember[] = [
  { id: 1, name: 'Anna Petrova', email: 'anna@example.com', role: 'owner' },
  { id: 2, name: 'Mark Lee', email: 'mark@example.com', role: 'admin' },
  { id: 3, name: 'Elena Ivanova', email: 'elena@example.com', role: 'member' },
  { id: 4, name: 'Tom Walker', email: 'tom@example.com', role: 'member' }
]
