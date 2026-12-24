// Demo content: replace with real API data.
export interface IProject {
  id: number
  name: string
  description: string
  status: 'active' | 'review' | 'done'
  due: string
}

export const PROJECTS: IProject[] = [
  { id: 1, name: 'Website redesign', description: 'New landing and pricing pages.', status: 'active', due: 'Dec 12' },
  { id: 2, name: 'Mobile app', description: 'iOS and Android client, first release.', status: 'review', due: 'Dec 28' },
  { id: 3, name: 'Billing service', description: 'Subscriptions and invoices.', status: 'active', due: 'Jan 15' },
  { id: 4, name: 'Docs portal', description: 'Public API documentation.', status: 'done', due: 'Nov 01' }
]
