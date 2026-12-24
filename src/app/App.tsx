import { Provider } from 'react-redux'
import { type DataRouter, RouterProvider } from 'react-router'

import { store } from './state/store'

// The router is passed in, so tests can use a memory router with the same routes.
export const App = ({ router }: { router: DataRouter }) => {
  return (
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  )
}
