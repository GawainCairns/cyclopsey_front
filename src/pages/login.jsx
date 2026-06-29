import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in all fields.')
      return
    }

    try {
      await login({ email, password })
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password. Please try again.')
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 sm:py-20">
      <div className="w-full max-w-md rounded-3xl border border-gray-400/15 bg-gray-900/80 p-8 shadow-2xl shadow-black/30 backdrop-blur">
        <h1 className="text-s font-semibold uppercase tracking-[0.2em] text-orange-300">Welcome back</h1>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-200" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="login-email">Email Address</label>
            <input
              type="email"
              id="login-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="login-password">Password</label>
            <input
              type="password"
              id="login-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-orange-300 hover:text-orange-200 transition-colors">
            Register here
          </Link>
        </p>
      </div>
    </main>
  )
}
