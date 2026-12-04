import { createBrowserRouter, isRouteErrorResponse, Link, Outlet, RouterProvider, useRouteError } from 'react-router'
import Home from './pages/Home'
import AddExpense from './pages/AddExpense'

function Layout() {
  return (
    <>
      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/add">Add Expense</Link>
      </nav>
      <Outlet />
    </>
  )
}

// RVW-11 — one page a user can leave. Without it, an unknown path or a screen that throws lands
// on React Router's default error screen: developer-flavoured text, no styling, no way back.
// eslint-disable-next-line react-refresh/only-export-components
export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <main className="app">
      <h1>Something went wrong</h1>
      <p>{notFound ? 'That page does not exist.' : 'This screen could not be shown.'}</p>
      <Link to="/">Back to the dashboard</Link>
    </main>
  )
}

// Exported so tests can mount the same routes in a createMemoryRouter.
// eslint-disable-next-line react-refresh/only-export-components
export const routes = [
  {
    element: <Layout />,
    // Covers an unmatched path (a 404 route error) and a child that throws while rendering.
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/add', element: <AddExpense /> },
    ],
  },
]

const router = createBrowserRouter(routes)

export default function App() {
  return <RouterProvider router={router} />
}
