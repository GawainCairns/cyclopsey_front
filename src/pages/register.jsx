import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../services/authService'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    if (errors[name]) setErrors({ ...errors, [name]: '' })
  }

  const validateForm = () => {
    const localErrors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.name.trim()) localErrors.name = 'Name is required.'
    if (!formData.username.trim()) localErrors.username = 'Username is required.'
    if (!formData.email) localErrors.email = 'Email is required.'
    else if (!emailRegex.test(formData.email)) localErrors.email = 'Please enter a valid email address.'
    if (formData.password.length < 6) localErrors.password = 'Password must be at least 6 characters.'
    if (formData.password !== formData.confirmPassword) localErrors.confirmPassword = 'Passwords do not match.'
    setErrors(localErrors)
    return Object.keys(localErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)
    try {
      await registerUser({
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password_hash: formData.password,
        permissions: { admin: false },
      })
      setIsSubmitted(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : 'Registration failed. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 sm:py-20">
      <div className="w-full max-w-md rounded-3xl border border-gray-400/15 bg-gray-900/80 p-8 shadow-2xl shadow-black/30 backdrop-blur">
        <h1 className="text-s font-semibold uppercase tracking-[0.2em] text-orange-300">Create an account</h1>

        {isSubmitted ? (
          <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-200" role="status">
            Registration successful! Redirecting to login…
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-3" noValidate>
            {errors.submit && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-200" role="alert">
                {errors.submit}
              </div>
            )}

            {[
              { id: 'name', label: 'Name', type: 'text', placeholder: 'Your full name' },
              { id: 'username', label: 'Username', type: 'text', placeholder: 'Your username' },
              { id: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com' },
              { id: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
              { id: 'confirmPassword', label: 'Confirm Password', type: 'password', placeholder: '••••••••' },
            ].map(({ id, label, type, placeholder }) => (
              <div key={id}>
                <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-200">{label}</label>
                <input
                  type={type}
                  id={id}
                  name={id}
                  value={formData[id]}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30"
                  placeholder={placeholder}
                />
                {errors[id] && <span className="mt-1 block text-sm text-red-300">{errors[id]}</span>}
              </div>
            ))}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-300 hover:text-orange-200 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
