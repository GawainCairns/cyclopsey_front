import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getSurveyByCreator, deleteSurvey } from '../services/surveyService'
import { useAuth } from '../hooks/useAuth'

const statusColors = {
  draft: 'border-gray-400/20 text-gray-400 bg-gray-400/10',
  public: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10',
  private: 'border-blue-500/30 text-blue-300 bg-blue-500/10',
  closed: 'border-orange-500/30 text-orange-300 bg-orange-500/10',
}

export default function SurveysPage() {
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()
  const load = () => {
    if (!user?.id) return
    setLoading(true)
    getSurveyByCreator(user.id)
      .then((res) => setSurveys(res.data ?? []))
      .catch((err) => {
        console.error('[Surveys] Failed to load surveys:', err)
      })
      .finally(() => setLoading(false))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this survey? This cannot be undone.')) return
    try {
      await deleteSurvey(id)
      setSurveys((prev) => prev.filter((s) => s.id !== id))
    } catch (err) {
      console.error(`[Surveys] Failed to delete survey #${id}:`, err)
      setError('Failed to delete survey. Please try again later.')
    }
  }

  useEffect(() => { load() }, [user])

  const filtered = surveys.filter((s) => {
    const matchSearch = !search || s.survey_title?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || s.survey_status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(1120px,100%)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">My Surveys</h1>
          </div>
          <Link
            to="/surveys/new"
            className="rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5"
          >
            + New Survey
          </Link>
        </div>

        {/* Filters */}
        <div className="mt-6 flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search surveys…"
            className="rounded-2xl border border-gray-400/15 bg-gray-900/80 px-4 py-2 text-sm text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/20"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-2xl border border-gray-400/15 bg-gray-900/80 px-4 py-2 text-sm text-gray-100 outline-none transition focus:border-orange-400"
          >
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        )}

        {loading ? (
          <div className="mt-8 text-sm text-gray-400">Loading surveys…</div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 text-center text-gray-400">
            <p className="text-lg">No surveys found.</p>
            <Link to="/surveys/new" className="mt-4 inline-block text-sm text-orange-300 hover:text-orange-200">
              Create your first survey →
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((survey) => (
              <div key={survey.id} className="flex flex-col rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold text-gray-100 line-clamp-2">{survey.survey_title}</h2>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${statusColors[survey.survey_status] ?? statusColors.draft}`}>
                    {survey.survey_status}
                  </span>
                </div>
                {survey.description && (
                  <p className="mt-2 text-sm leading-5 text-gray-400 line-clamp-2">{survey.description}</p>
                )}
                <div className="mt-auto pt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/surveys/${survey.id}`}
                    className="rounded-xl border border-gray-400/15 px-3 py-1.5 text-xs text-gray-300 transition hover:border-gray-400/30 hover:text-white"
                  >
                    View
                  </Link>
                  <Link
                    to={`/surveys/${survey.id}/edit`}
                    className="rounded-xl border border-gray-400/15 px-3 py-1.5 text-xs text-gray-300 transition hover:border-gray-400/30 hover:text-white"
                  >
                    Edit
                  </Link>
                  <Link
                    to={`/surveys/${survey.id}/responses`}
                    className="rounded-xl border border-gray-400/15 px-3 py-1.5 text-xs text-gray-300 transition hover:border-gray-400/30 hover:text-white"
                  >
                    Responses
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(survey.id)}
                    className="rounded-xl border border-red-500/20 px-3 py-1.5 text-xs text-red-400 transition hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
