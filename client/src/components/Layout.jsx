import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Activity, Brain, History, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Layout() {
  const { user, logout, isAuthenticated } = useAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { path: '/dashboard', label: 'Analyzer', icon: LayoutDashboard },
    { path: '/history', label: 'History', icon: History }
  ]

  if (!isAuthenticated) {
    return <Outlet />
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="ambient-orb left-[-8rem] top-28 h-72 w-72 bg-neural-purple/20 animate-drift" />
      <div className="ambient-orb right-[-10rem] top-52 h-80 w-80 bg-neural-blue/20 animate-drift" />

      <nav className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[5rem] items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <Link to="/dashboard" className="flex items-center gap-3">
                <div className="relative">
                  <Brain className="h-9 w-9 text-neural-purple" />
                  <div className="absolute inset-0 rounded-full bg-neural-purple/30 animate-pulse-ring" />
                </div>
                <div>
                  <span className="block text-lg font-bold text-white">Synaptrace</span>
                  <span className="block text-[11px] uppercase tracking-[0.28em] text-slate-500">Forensics Console</span>
                </div>
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 md:flex">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-neural-purple/20 to-neural-blue/20 text-white shadow-lg shadow-neural-blue/10'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-neural-purple/80 to-neural-blue/80 text-sm font-semibold text-white">
                    {(user?.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">{user?.name || 'Active Session'}</p>
                    <p className="max-w-[14rem] truncate text-xs text-slate-400">{user?.email}</p>
                  </div>
                </div>
              </div>

              <div className="metric-pill">
                <Activity className="h-3.5 w-3.5 text-emerald-300" />
                Secure session
              </div>

              <button
                onClick={logout}
                className="btn-secondary px-4 py-2.5 text-sm text-slate-300"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen((current) => !current)}
              className="rounded-xl border border-white/10 bg-white/5 p-3 text-slate-300 transition-colors hover:text-white md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/5 bg-slate-950/80 px-4 py-4 md:hidden">
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-neural-purple/20 to-neural-blue/20 text-white'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                )
              })}

              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      <main className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Outlet />
      </main>
    </div>
  )
}
