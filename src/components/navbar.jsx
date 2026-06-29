import React, { useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  const linkClass = "text-gray-300 transition-colors hover:text-white"
  const activeLinkClass = "text-orange-300 font-medium"

  const navLinks = isAuthenticated ? (
    <>
      <NavLink to="/dashboard" className={({ isActive }) => isActive ? activeLinkClass : linkClass}>Dashboard</NavLink>
      <NavLink to="/mysurveys" className={({ isActive }) => isActive ? activeLinkClass : linkClass}>My Surveys</NavLink>
      <NavLink to="/surveys" className={({ isActive }) => isActive ? activeLinkClass : linkClass}>Public Surveys</NavLink>
      <NavLink to="/stats" className={({ isActive }) => isActive ? activeLinkClass : linkClass}>Stats</NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={({ isActive }) => isActive ? activeLinkClass : linkClass}>Admin</NavLink>
      )}
    </>
  ) : (
    <>
      <NavLink to="/" end className={({ isActive }) => isActive ? activeLinkClass : linkClass}>Home</NavLink>
      <NavLink to="/surveys" className={({ isActive }) => isActive ? activeLinkClass : linkClass}>Public Surveys</NavLink>
    </>
  )

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-400/15 bg-gray-950/70 backdrop-blur-xl">
      <div className="mx-auto flex min-h-18 w-[min(1120px,calc(100%-2rem))] items-center justify-between gap-4">
        <Link to="/" className="font-extrabold tracking-[0.02em] text-gray-100">
          Cyclopsey
        </Link>
        <div className="hidden items-center gap-5 md:flex" aria-label="Primary navigation">
          {navLinks}
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="hidden items-center gap-3 sm:flex">
              <Link
                to="/profile"
                className="text-sm text-gray-300 transition-colors hover:text-white"
              >
                {user?.username ?? "Profile"}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-gray-400/20 px-4 py-2 text-sm text-gray-300 transition hover:border-red-500/40 hover:text-red-300"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden rounded-full bg-linear-to-r from-orange-400 to-red-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              Login
            </Link>
          )}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-400/20 bg-gray-900/80 text-white md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span className="sr-only">Toggle navigation menu</span>
            <span className="relative inline-block h-0.5 w-4 bg-current before:absolute before:left-0 before:-top-1.5 before:h-0.5 before:w-4 before:bg-current after:absolute after:left-0 after:top-1.5 after:h-0.5 after:w-4 after:bg-current" />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`grid gap-2 px-4 pb-4 md:hidden ${mobileMenuOpen ? "" : "hidden"}`}
      >
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-gray-900/70 px-4 py-3 text-center text-gray-300 transition-colors hover:text-white">Dashboard</Link>
            <Link to="/mysurveys" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-gray-900/70 px-4 py-3 text-center text-gray-300 transition-colors hover:text-white">My Surveys</Link>
            <Link to="/surveys" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-gray-900/70 px-4 py-3 text-center text-gray-300 transition-colors hover:text-white">Public Surveys</Link>
            <Link to="/stats" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-gray-900/70 px-4 py-3 text-center text-gray-300 transition-colors hover:text-white">Stats</Link>
            <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-gray-900/70 px-4 py-3 text-center text-gray-300 transition-colors hover:text-white">Profile</Link>
            <button onClick={() => { handleLogout(); setMobileMenuOpen(false) }} className="rounded-2xl border border-red-500/20 px-4 py-3 text-center text-red-300">Log out</button>
          </>
        ) : (
          <>
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-gray-900/70 px-4 py-3 text-center text-gray-300 transition-colors hover:text-white">Home</Link>
            <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-gray-900/70 px-4 py-3 text-center text-gray-300 transition-colors hover:text-white">Register</Link>
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-3 text-center font-bold text-white">Login</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
