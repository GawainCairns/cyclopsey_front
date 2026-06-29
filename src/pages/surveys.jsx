import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getSurveyByCode, getSurveys } from '../services/surveyService'
import { useAuth } from '../hooks/useAuth'

const statusColors = {
  draft: 'border-gray-400/20 text-gray-400 bg-gray-400/10',
  public: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10',
  closed: 'border-orange-500/30 text-orange-300 bg-orange-500/10',
}

export default function SurveysPage() {
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [codeSearch, setCodeSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const { user, loggedIn } = useAuth()
  const navigate = useNavigate()

  const load = () => {
    setLoading(true)
    setStatusFilter("public")
    getSurveys()
      .then((res) => setSurveys(res.data ?? []))
      .catch((err) => {
        console.error('[Surveys] Failed to load surveys:', err)
        setError(err.message)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const redirectToSurvey = (survey) => {
    if (!survey) return
    const surveyId = survey.id ?? survey.survey_id
    if (!surveyId) return
    navigate(`/surveys/${surveyId}/responses/new`)
  }

  const handleCodeSearch = async (event) => {
    event.preventDefault()
    const code = codeSearch.trim()

    if (!code) return load()

    setLoading(true)
    setError(null)
    try {
      const res = await getSurveyByCode(code)
      const data = res.data ?? res
      setSurveys(Array.isArray(data) ? data : data ? [data] : [])
      redirectToSurvey(data)
    } catch (err) {
      console.error(`[Surveys] Failed to search survey by code ${code}:`, err)
      setError(err.message)
      setSurveys([])
    } finally {
      setLoading(false)
    }
  }

  const filtered = surveys.filter((s) => {
    const matchSearch = !search || s.survey_title?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || s.survey_status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(1120px,100%)]">
        <form onSubmit={handleCodeSearch} className="mt-6 flex flex-wrap items-center gap-4 justify-between">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search surveys…"
              className="rounded-2xl border border-gray-400/15 bg-gray-900/80 px-4 py-2 text-sm text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/20"
            />
            <input
              type="text"
              value={codeSearch}
              onChange={(e) => setCodeSearch(e.target.value)}
              placeholder="Survey code"
              className="rounded-2xl border border-gray-400/15 bg-gray-900/80 px-4 py-2 text-sm text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/20"
            />
            <button
              type="submit"
              className="rounded-2xl border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm font-medium text-orange-200 transition hover:border-orange-400 hover:bg-orange-500/20 hover:text-white"
            >
              Search by code
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        )}

        {loading ? (
          <div className="mt-8 text-sm text-gray-400">Loading surveys…</div>
        ) : filtered.length === 0 && loggedIn ? (
          <div className="mt-12 text-center text-gray-400">
            <p className="text-lg">No surveys found.</p>
            <Link to="/surveys/new" className="mt-4 inline-block text-sm text-orange-300 hover:text-orange-200">
              Create your first survey →
            </Link>
          </div>
        ) : filtered.length === 0 && !loggedIn ? (
          <div className="mt-12 text-center text-gray-400">
            <p className="text-lg">No surveys found.</p>
            <Link to="/login" className="mt-4 inline-block text-sm text-orange-300 hover:text-orange-200">
              Login to create your first survey →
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
                    to={`/surveys/${survey.id}/responses/new`}
                    className="rounded-xl border border-gray-400/15 px-3 py-1.5 text-xs text-orange-500 transition hover:border-orange-500/30 hover:text-white"
                  >
                    Respond
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
