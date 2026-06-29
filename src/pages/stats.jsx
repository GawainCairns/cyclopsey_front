import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getDashboardStats } from '../services/statsService'
import { getSurveyByCreator } from '../services/surveyService'
import { getSurveyResponses } from '../services/responseService'

const statusColors = {
  draft: 'border-gray-400/20 text-gray-400 bg-gray-400/10',
  public: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10',
  private: 'border-blue-500/30 text-blue-300 bg-blue-500/10',
  closed: 'border-orange-500/30 text-orange-300 bg-orange-500/10',
}

export default function StatsPage() {
  const { user } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (dateFrom) params.from = dateFrom
      if (dateTo) params.to = dateTo

      if (!user?.id) {
        throw new Error('Authentication required')
      }

      const [dashRes, survRes, responsesRes] = await Promise.all([
        getDashboardStats(params, user.id),
        getSurveyByCreator(user.id),
        getSurveyResponses(),
      ])
      setDashboard(dashRes.data)
      const responseCounts = (responsesRes.data ?? []).reduce((acc, response) => {
        const surveyId = Number(response.survey_id)
        if (Number.isFinite(surveyId)) {
          acc[surveyId] = (acc[surveyId] ?? 0) + 1
        }
        return acc
      }, {})
      setSurveys((survRes.data ?? []).map((survey) => ({
        ...survey,
        response_count: responseCounts[Number(survey.id)] ?? survey.response_count ?? 0,
      })))
    } catch (err) {
      console.error('[Stats] Failed to load statistics:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user?.id])

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(1120px,100%)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Statistics</p>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        )}

        {loading ? (
          <div className="mt-8 text-sm text-gray-400">Loading stats…</div>
        ) : (
          <>
            {dashboard && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Surveys', value: dashboard.total_surveys },
                  { label: 'Total Responses', value: dashboard.total_responses },
                  { label: 'Public Surveys', value: dashboard.public_surveys },
                  { label: 'Total Questions', value: dashboard.total_questions },
                ].map((c) => (
                  <div key={c.label} className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">{c.label}</p>
                    <p className="mt-2 text-3xl font-bold text-gray-50">{c.value ?? '—'}</p>
                  </div>
                ))}
              </div>
            )}

            {surveys.length > 0 ? (
              <div className="mt-10">
                <h2 className="mb-4 text-base font-semibold text-gray-200">Surveys</h2>
                <div className="rounded-2xl border border-gray-400/15 bg-gray-900/60 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-400/15 text-left text-xs text-gray-400">
                        <th className="px-5 py-3 font-medium">Survey</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">Responses</th>
                        <th className="px-5 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {surveys.map((s) => (
                        <tr key={s.id} className="border-b border-gray-400/10 last:border-0 hover:bg-gray-800/40 transition">
                          <td className="px-5 py-3 text-gray-100">{s.survey_title ?? `Survey #${s.id}`}</td>
                          <td className="px-5 py-3">
                            <span className={`rounded-full border px-2 py-0.5 text-xs ${statusColors[s.survey_status] ?? statusColors.draft}`}>
                              {s.survey_status}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right text-gray-300">{s.response_count ?? 0}</td>
                          <td className="px-5 py-3 text-right">
                            <Link to={`/surveys/${s.id}/results`} className="text-xs text-orange-300 hover:text-orange-200">
                              View results
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6 text-sm text-gray-400">
                <p>You have no surveys yet.</p>
                <Link to="/surveys/new" className="mt-3 inline-block text-orange-300 hover:text-orange-200">
                  Create a survey
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
