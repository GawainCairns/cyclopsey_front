import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getDashboardStats } from '../services/statsService'

function StatCard({ label, value, sub }) {
  return (
    <div className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-gray-50">{value ?? '—'}</p>
      {sub && <p className="mt-1 text-sm text-gray-400">{sub}</p>}
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getDashboardStats({}, user?.id)
      .then((res) => setStats(res.data))
      .catch((err) => {
        console.error('[Dashboard] Failed to load stats:', err)
        setError(err.message)
      })
      .finally(() => setLoading(false))
  }, [user?.id])

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(1120px,100%)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Overview for {user?.username ? `, ${user.username}` : ''}</p>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        )}

        {loading ? (
          <div className="mt-8 text-sm text-gray-400">Loading stats…</div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Surveys" value={stats?.total_surveys} />
            <StatCard label="Total Responses" value={stats?.total_responses} />
            <StatCard label="Public Surveys" value={stats?.public_surveys} />
            <StatCard label="Private Surveys" value={stats?.private_surveys} />
          </div>

        )}

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/surveys/new"
            className="flex flex-col gap-2 rounded-2xl border border-dashed border-orange-400/30 bg-orange-500/5 p-6 transition hover:border-orange-400/60 hover:bg-orange-500/10"
          >
            <span className="text-base font-semibold text-orange-300">+ Create Survey</span>
            <span className="text-sm text-gray-400">Start building a new survey from scratch.</span>
          </Link>
          <Link
            to="/mysurveys"
            className="flex flex-col gap-2 rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6 transition hover:border-gray-400/30"
          >
            <span className="text-base font-semibold text-gray-100">My Surveys</span>
            <span className="text-sm text-gray-400">View, edit, and manage all your surveys.</span>
          </Link>
          <Link
            to="/stats"
            className="flex flex-col gap-2 rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6 transition hover:border-gray-400/30"
          >
            <span className="text-base font-semibold text-gray-100">Analytics</span>
            <span className="text-sm text-gray-400">Explore response trends and survey statistics.</span>
          </Link>
        </div>
      </div>
    </main>
  )
}
