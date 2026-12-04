import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import App, { RouteError, routes } from '../src/App'
import { vi } from 'vitest'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

describe('App', () => {
  it('shows the CalcApp title on the home page', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
  })

  it('shows the Add Expense heading at /add', () => {
    renderAt('/add')
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
  })

  it.each(['/', '/add'])('offers the Dashboard and Add Expense links on %s', (path) => {
    renderAt(path)
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Add Expense' })).toHaveAttribute('href', '/add')
  })
})

// RVW-11 — an unknown path and a render error must land on a page a user can leave.
// Today both fall through to React Router's default error screen: developer-flavoured text,
// no styling, and no way back to the dashboard.
describe('error page (RVW-11)', () => {
  it('RVW-11: shows a way back when the path does not exist', () => {
    renderAt('/no-such-page')

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument()
    const back = screen.getByRole('link', { name: /back to the dashboard/i })
    expect(back).toHaveAttribute('href', '/')
  })

  it('RVW-11: shows the same page when a screen throws while rendering', () => {
    // Silence React's expected error log for the thrown component.
    vi.spyOn(console, 'error').mockImplementation(() => {})

    function Boom(): never {
      throw new Error('render exploded')
    }
    const router = createMemoryRouter(
      [{ path: '/', errorElement: <RouteError />, children: [{ path: 'boom', element: <Boom /> }] }],
      { initialEntries: ['/boom'] },
    )
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to the dashboard/i })).toHaveAttribute('href', '/')
  })

  it('RVW-11: the app routes declare that error page', () => {
    expect(routes[0]).toHaveProperty('errorElement')
  })
})
