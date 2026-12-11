import { useState } from 'react'
import { Link, useLocation } from 'wouter'
import { useTheme } from './ThemeProvider'

const navItems = [
  { path: '/', label: 'Overview' },
  { path: '/analytics', label: 'Analytics' },
  { path: '/data', label: 'Data' },
  { path: '/reports', label: 'Reports' },
  { path: '/settings', label: 'Settings' },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [location] = useLocation()

  const isActive = (path: string) => location === path || (path !== '/' && location.startsWith(path))

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top header */}
      <header className="border-b border-border bg-surface/50 backdrop-blur sticky top-0 z-20">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white text-sm font-bold">
              M
            </div>
            <span className="font-serif text-xl font-bold tracking-tight">MetricDeck</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="btn-secondary text-sm p-2"
            >
              {resolvedTheme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Main content area with nav */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar (desktop) */}
        <nav className="hidden w-64 border-r border-border bg-surface flex-col flex-shrink-0 xl:flex">
          <div className="p-6">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-6">Navigation</p>
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    className={[
                      'block px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                      isActive(item.path)
                        ? 'bg-accent text-white'
                        : 'text-text-secondary hover:text-text hover:bg-muted',
                    ].join(' ')}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Mobile menu overlay */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
        )}

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 xl:ml-64">
          {/* Mobile header */}
          <div className="xl:hidden flex items-center justify-between mb-6">
            <button
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              className="btn-secondary p-2"
            >
              ≡
            </button>
            <h1 className="font-serif text-2xl font-bold text-text">{getPageTitle(location)}</h1>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="btn-secondary p-2"
            >
              {resolvedTheme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>

          {children}
        </main>
      </div>
    </div>
  )
}

function getPageTitle(path: string): string {
  const item = navItems.find((n) => path === n.path || path.startsWith(n.path + '/'))
  return item ? item.label : 'MetricDeck'
}
