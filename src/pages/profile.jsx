import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProfilePage() {
  const { user, updateProfile, deleteAccount, logout, loading } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', name: '', email: '', description: '', password: '' })
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username ?? '',
        name: user.name ?? '',
        email: user.email ?? '',
        description: user.description ?? '',
        password: '',
      })
    }
  }, [user])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!form.username || !form.name || !form.email || !form.description) {
      setError('Please fill in all required fields.')
      return
    }

    const updates = { username: form.username, name: form.name, email: form.email, description: form.description }
    if (form.password) updates.password_hash = form.password

    try {
      await updateProfile(updates)
      setSuccessMessage('Profile saved successfully.')
      setForm((prev) => ({ ...prev, password: '' }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile. Please try again.')
    }
  }

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount()
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete account.')
    }
  }

  const inputClass =
    'w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30'

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 sm:py-20">
      <div className="w-full max-w-md rounded-3xl border border-gray-400/15 bg-gray-900/80 p-8 shadow-2xl shadow-black/30 backdrop-blur">
        <h1 className="text-s font-semibold uppercase tracking-[0.2em] text-orange-300">Account</h1>

        {successMessage && (
          <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-200" role="status">
            {successMessage}
          </div>
        )}
        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-200" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-3" noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="username">Username</label>
            <input type="text" id="username" name="username" value={form.username} onChange={handleChange} className={inputClass} placeholder="Your username" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="name">Name</label>
            <input type="text" id="name" name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="Your full name" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="email">Email Address</label>
            <input type="email" id="email" name="email" value={form.email} onChange={handleChange} className={inputClass} placeholder="you@example.com" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="description">Description</label>
            <input type="text" id="description" name="description" value={form.description} onChange={handleChange} className={inputClass} placeholder="Your description" required />
          </div>
          {!showChangePassword ? (
            <button
              type="button"
              onClick={() => setShowChangePassword(true)}
              className="flex w-full items-center justify-center rounded-2xl border border-gray-400/20 px-4 py-3 text-sm text-gray-300 transition hover:border-gray-400/40 hover:text-white"
            >
              Change password
            </button>
          ) : (
            <div className="rounded-2xl border border-gray-400/20 bg-gray-500/5 p-4 space-y-3">
              <div className="flex gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="password">New Password <span className="text-gray-500">(leave blank to keep current)</span></label>
                    <input type="password" id="password" name="password" value={form.password} onChange={handleChange} className={inputClass} placeholder="••••••••" />
                  </div>
                  <button
                  type="button"
                  onClick={() => setShowChangePassword(false)}
                  className="flex-1 rounded-xl border border-gray-400/20 px-4 py-2 text-sm text-gray-300 transition hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Saving…' : 'Save Profile'}
          </button>
        </form>

        <div className="mt-8 border-t border-gray-400/15 pt-6 space-y-3">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center rounded-2xl border border-gray-400/20 px-4 py-3 text-sm text-gray-300 transition hover:border-gray-400/40 hover:text-white"
          >
            Log out
          </button>

          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="flex w-full items-center justify-center rounded-2xl border border-red-500/20 px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              Delete account
            </button>
          ) : (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4 space-y-3">
              <p className="text-sm text-red-200">Are you sure? This action cannot be undone.</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="flex-1 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 rounded-xl border border-gray-400/20 px-4 py-2 text-sm text-gray-300 transition hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          
        </div>
      </div>
    </main>
  )
}