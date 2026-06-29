import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getUsersList, getUsersStats } from '../services/statsService'
import { deleteUser, updateUser } from '../services/authService'
import { getSurveyByCreator } from '../services/surveyService'
import { getQuestionResponses, getSurveyResponses } from '../services/responseService'

export default function AdminPage() {
  const { user } = useAuth()
  const [usersStats, setUsersStats] = useState(null)
  const [users, setUsers] = useState([])
  const [selectedUserId, setSelectedUserId] = useState(null)
  const [selectedUserDetails, setSelectedUserDetails] = useState(null)
  const [form, setForm] = useState({ username: '', name: '', email: '', description: '', password: '' })
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState(null)
  const [savingUserId, setSavingUserId] = useState(null)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const limit = 20

  const adminId = user?.id
  const inputClass = 'w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30'

  const normalizeUsers = (payload) => {
    if (Array.isArray(payload)) return payload
    if (Array.isArray(payload?.data)) return payload.data
    if (Array.isArray(payload?.users)) return payload.users
    if (Array.isArray(payload?.results)) return payload.results
    return []
  }

  const normalizeRecords = (payload) => {
    if (Array.isArray(payload)) return payload
    if (Array.isArray(payload?.data)) return payload.data
    if (Array.isArray(payload?.results)) return payload.results
    return []
  }

  const selectedUser = useMemo(() => users.find((entry) => Number(entry.id) === Number(selectedUserId)) ?? null, [users, selectedUserId])

  const loadUserDetails = async (targetUser) => {
    if (!targetUser?.id || !adminId) return

    setDetailLoading(true)
    setDetailError(null)
    setSelectedUserDetails(null)
    try {
      const [surveysRes, surveyResponsesRes, questionResponsesRes] = await Promise.all([
        getSurveyByCreator(targetUser.id),
        getSurveyResponses(),
        getQuestionResponses(),
      ])

      const creatorSurveys = normalizeRecords(surveysRes?.data ?? surveysRes)
      const allSurveyResponses = normalizeRecords(surveyResponsesRes?.data ?? surveyResponsesRes)
      const allQuestionResponses = normalizeRecords(questionResponsesRes?.data ?? questionResponsesRes)

      const directResponses = allSurveyResponses.filter((entry) => Number(entry.user_id) === Number(targetUser.id))
      const createdSurveyIds = new Set(creatorSurveys.map((survey) => Number(survey.id)))
      const responsesForUserSurveys = allSurveyResponses.filter((entry) => createdSurveyIds.has(Number(entry.survey_id)))
      const responseIds = new Set([...directResponses, ...responsesForUserSurveys].map((entry) => Number(entry.id)))
      const questionResponses = allQuestionResponses.filter((entry) => responseIds.has(Number(entry.survey_response_id)))

      setSelectedUserDetails({
        surveys: creatorSurveys,
        directResponses,
        responsesForUserSurveys,
        questionResponses,
      })
    } catch (err) {
      console.error(`[Admin] Failed to load details for user #${targetUser.id}:`, err)
      setDetailError(err?.message ?? 'Failed to load user details.')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleSelectUser = (targetUser) => {
    setSelectedUserId(targetUser.id)
  }

  useEffect(() => {
    if (selectedUser) {
      loadUserDetails(selectedUser)
      setForm({
        username: selectedUser.username ?? '',
        name: selectedUser.name ?? '',
        email: selectedUser.email ?? '',
        description: selectedUser.description ?? '',
        password: '',
      })
      setShowChangePassword(false)
    } else {
      setSelectedUserDetails(null)
      setForm({ username: '', name: '', email: '', description: '', password: '' })
      setShowChangePassword(false)
    }
  }, [selectedUserId, users])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedUser) return

    setError(null)

    if (!form.username || !form.name || !form.email || !form.description) {
      setError('Please fill in all required fields.')
      return
    }

    const updates = {
      username: form.username,
      name: form.name,
      email: form.email,
      description: form.description,
    }

    if (form.password) updates.password_hash = form.password

    try {
      await handleInlineUpdate(selectedUser, updates)
      setForm((prev) => ({ ...prev, password: '' }))
      setShowChangePassword(false)
    } catch (err) {
      setError(err?.message ?? 'Unable to save user profile.')
    }
  }

  const handleInlineUpdate = async (targetUser, fields) => {
    setSavingUserId(targetUser.id)
    setError(null)
    try {
      await updateUser(targetUser.id, fields)
      await load(1)
      if (Number(selectedUserId) === Number(targetUser.id)) {
        const refreshed = users.find((entry) => Number(entry.id) === Number(targetUser.id)) ?? { ...targetUser, ...fields }
        await loadUserDetails(refreshed)
      }
    } catch (err) {
      setError(err?.message ?? 'Failed to update user.')
      throw err
    } finally {
      setSavingUserId(null)
    }
  }

  const handleDeleteUser = async (targetUser) => {
    const confirmed = window.confirm(`Delete ${targetUser.username}? This will soft-delete the user.`)
    if (!confirmed) return

    setSavingUserId(targetUser.id)
    setError(null)
    try {
      await deleteUser(targetUser.id)
      setUsers((current) => current.filter((entry) => Number(entry.id) !== Number(targetUser.id)))
      if (Number(selectedUserId) === Number(targetUser.id)) {
        setSelectedUserId(null)
        setSelectedUserDetails(null)
      }
    } catch (err) {
      setError(err?.message ?? 'Failed to delete user.')
    } finally {
      setSavingUserId(null)
    }
  }

  const load = async (p = 1) => {
    if (!adminId) return
    setLoading(true)
    setError(null)
    try {
      const [statsRes, listRes] = await Promise.all([
        getUsersStats(adminId),
        getUsersList(adminId, p, limit),
      ])
      setUsersStats(statsRes.data)
      setUsers(normalizeUsers(listRes?.data ?? listRes))
      setPage(p)
    } catch (err) {
      console.error('[Admin] Failed to load admin data:', err)
      setUsers([])
      setError(err?.message ?? 'Failed to load admin data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(1) }, [adminId])

  const selectedUserSurveys = selectedUserDetails?.surveys ?? []
  const selectedUserResponses = selectedUserDetails?.directResponses ?? []
  const selectedUserSurveyResponses = selectedUserDetails?.responsesForUserSurveys ?? []
  const selectedUserQuestionResponses = selectedUserDetails?.questionResponses ?? []

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(1280px,100%)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Administration</p>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        )}

        {detailError && (
          <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">{detailError}</div>
        )}

        {/* User stats */}
        {usersStats && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Users', value: usersStats.total_users },
              { label: 'Active Users', value: usersStats.active_users },
              { label: 'Admin Users', value: usersStats.admin_users },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">{c.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-50">{c.value ?? '—'}</p>
              </div>
            ))}
          </div>
        )}

        {/* Users table */}
        <div className="mt-10">
          <h2 className="mb-4 text-base font-semibold text-gray-200">Users</h2>

          {loading ? (
            <p className="text-sm text-gray-400">Loading users…</p>
          ) : users.length === 0 ? (
            <p className="text-sm text-gray-500">No users found.</p>
          ) : (
            <>
              <div className="rounded-2xl border border-gray-400/15 bg-gray-900/60 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-400/15 text-left text-xs text-gray-400">
                      <th className="px-5 py-3 font-medium">ID</th>
                      <th className="px-5 py-3 font-medium">Username</th>
                      <th className="px-5 py-3 font-medium">Name</th>
                      <th className="px-5 py-3 font-medium">Email</th>
                      <th className="px-5 py-3 font-medium">Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr
                        key={u.id}
                        className={`border-b border-gray-400/10 last:border-0 transition hover:bg-gray-800/40 ${Number(selectedUserId) === Number(u.id) ? 'bg-gray-800/50' : ''}`}
                      >
                        <td className="px-5 py-3 text-gray-500">{u.id}</td>
                        <td className="px-5 py-3 text-gray-100">{u.username}</td>
                        <td className="px-5 py-3 text-gray-300">{u.name}</td>
                        <td className="px-5 py-3 text-gray-300">{u.email}</td>
                        <td className="px-5 py-3">
                          {u.permissions?.includes("{\"admin\":true}") ? (
                            <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-xs text-orange-300">Admin</span>
                          ) : (
                            <span className="rounded-full border border-gray-400/20 px-2 py-0.5 text-xs text-gray-400">User</span>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectUser(u)}
                              className="rounded-xl border border-gray-400/15 px-3 py-1.5 text-xs text-gray-300 transition hover:text-white"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInlineUpdate(u, {
                                username: prompt('Username', u.username ?? '') ?? u.username,
                                name: prompt('Name', u.name ?? '') ?? u.name,
                                email: prompt('Email', u.email ?? '') ?? u.email,
                                description: prompt('Description', u.description ?? '') ?? u.description,
                              })}
                              disabled={savingUserId === u.id}
                              className="rounded-xl border border-orange-500/20 px-3 py-1.5 text-xs text-orange-300 transition hover:border-orange-400 hover:text-white disabled:opacity-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              disabled={savingUserId === u.id}
                              className="rounded-xl border border-red-500/20 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-gray-400">Page {page}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => load(page - 1)}
                    disabled={page <= 1}
                    className="rounded-xl border border-gray-400/15 px-4 py-1.5 text-sm text-gray-300 transition hover:text-white disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => load(page + 1)}
                    disabled={users.length < limit}
                    className="rounded-xl border border-gray-400/15 px-4 py-1.5 text-sm text-gray-300 transition hover:text-white disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <section className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
            <h2 className="text-base font-semibold text-gray-100">Selected User</h2>
            {!selectedUser ? (
              <p className="mt-4 text-sm text-gray-500">Select a user to view and manage their data.</p>
            ) : detailLoading ? (
              <p className="mt-4 text-sm text-gray-400">Loading user details…</p>
            ) : (
              <>
              <form onSubmit={handleSubmit} className="mt-6 space-y-3" noValidate>
                <p className="text-sm text-gray-500">ID: {selectedUser.id}</p>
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
                <p className="text-sm text-gray-300"><span className="text-gray-500">Role:</span> {selectedUser.permissions?.includes('{\"admin\":true}') ? 'Admin' : 'User'}</p>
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
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-200" htmlFor="password">New Password <span className="text-gray-500">(leave blank to keep current)</span></label>
                      <input type="password" id="password" name="password" value={form.password} onChange={handleChange} className={inputClass} placeholder="••••••••" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowChangePassword(false)}
                      className="w-full rounded-xl border border-gray-400/20 px-4 py-2 text-sm text-gray-300 transition hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={savingUserId === selectedUser.id}
                  className="flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingUserId === selectedUser.id ? 'Saving…' : 'Save Profile'}
                </button>
              </form>
              </>
            )}
          </section>

          <section className="space-y-6">
            <div className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
              <h3 className="text-base font-semibold text-gray-100">Surveys created by this user</h3>
              {detailLoading ? (
                <p className="mt-4 text-sm text-gray-400">Loading surveys…</p>
              ) : selectedUserSurveys.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">No surveys found for this user.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {selectedUserSurveys.map((survey) => (
                    <div key={survey.id} className="rounded-xl border border-gray-400/10 bg-gray-950/60 p-4">
                      <p className="font-medium text-gray-100">{survey.survey_title}</p>
                      <p className="text-xs text-gray-500">Survey #{survey.id} · {survey.survey_status ?? 'draft'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
