import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSurvey } from '../services/surveyService'
import { getSurveyResponses } from '../services/responseService'

export default function SurveyResponsesPage() {
  const { id } = useParams()
  const [survey, setSurvey] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [surveyRes, respRes] = await Promise.all([getSurvey(id), getSurveyResponses()])
        setSurvey(surveyRes.data)
        const filtered = (respRes.data ?? []).filter((r) => Number(r.survey_id) === Number(id))
        setResponses(filtered)
      } catch (err) {
        console.error(`[SurveyResponses] Failed to load responses for survey #${id}:`, err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <main className="flex-1 flex items-center justify-center text-gray-400">Loading responses…</main>
  if (error) return <main className="flex-1 flex items-center justify-center"><div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-200">{error}</div></main>

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(900px,100%)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Responses</p>
            <h1 className="mt-1 text-3xl font-semibold text-gray-50">{survey?.survey_title ?? `Survey #${id}`}</h1>
          </div>
          <div className="flex gap-3">
            <Link to={`/surveys/${id}`} className="rounded-2xl border border-gray-400/15 px-4 py-2 text-sm text-gray-300 hover:text-white transition">
              ← Back
            </Link>
            <Link to={`/surveys/${id}/responses/new`} className="rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5">
              + Add Response
            </Link>
          </div>
        </div>

        <div className="mt-8">
          {responses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-400/15 p-12 text-center text-gray-500">
              <p>No responses yet.</p>
              <Link to={`/surveys/${id}/responses/new`} className="mt-3 inline-block text-sm text-orange-300 hover:text-orange-200">
                Be the first to respond →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-400">{responses.length} response{responses.length !== 1 ? 's' : ''} total</p>
              {responses.map((r, i) => (
                <div key={r.id} className="flex items-center justify-between rounded-2xl border border-gray-400/15 bg-gray-900/60 px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-100">
                      Response #{r.id}
                      {r.is_anonymous ? (
                        <span className="ml-2 rounded-full border border-gray-400/20 px-2 py-0.5 text-xs text-gray-400">Anonymous</span>
                      ) : null}
                    </p>
                    {r.created_at && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        {new Date(r.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    )}
                  </div>
                  <Link
                    to={`/surveys/${id}/responses/${r.id}`}
                    className="rounded-xl border border-gray-400/15 px-3 py-1.5 text-xs text-gray-300 transition hover:text-white"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
