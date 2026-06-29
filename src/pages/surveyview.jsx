import React, { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { getSurvey, deleteSurvey } from '../services/surveyService'
import { getQuestions, getQuestionOptions } from '../services/questionService'

const statusColors = {
  draft: 'border-gray-400/20 text-gray-400 bg-gray-400/10',
  public: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10',
  private: 'border-blue-500/30 text-blue-300 bg-blue-500/10',
  closed: 'border-orange-500/30 text-orange-300 bg-orange-500/10',
}

export default function SurveyViewPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [survey, setSurvey] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [surveyRes, qRes, optRes] = await Promise.all([
          getSurvey(id),
          getQuestions(),
          getQuestionOptions(),
        ])
        const allQ = (qRes.data ?? []).filter((q) => Number(q.survey_id) === Number(id))
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
        const allOpts = optRes.data ?? []
        const qs = allQ.map((q) => ({
          ...q,
          options: allOpts
            .filter((o) => Number(o.question_id) === Number(q.id))
            .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)),
        }))
        setSurvey(surveyRes.data)
        setQuestions(qs)
      } catch (err) {
        console.error(`[SurveyView] Failed to load survey #${id}:`, err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleDelete = async () => {
    if (!window.confirm('Delete this survey?')) return
    try {
      await deleteSurvey(id)
      navigate('/surveys')
    } catch (err) {
      console.error(`[SurveyView] Failed to delete survey #${id}:`, err)
      setError(err.message)
    }
  }

  const surveyCode = survey?.code ?? null

  if (loading) return <main className="flex-1 flex items-center justify-center text-gray-400">Loading…</main>
  if (error) return <main className="flex-1 flex items-center justify-center"><div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-200">{error}</div></main>
  if (!survey) return null

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(780px,100%)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Survey</p>
            <h1 className="mt-1 text-3xl font-semibold text-gray-50">{survey.survey_title}</h1>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-medium ${statusColors[survey.survey_status] ?? statusColors.draft}`}>
            {survey.survey_status}
          </span>
        </div>

        {survey.description && (
          <p className="mt-4 text-sm leading-6 text-gray-300">{survey.description}</p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/surveys/${id}/edit`} className="rounded-2xl border border-gray-400/15 px-4 py-2 text-sm text-gray-300 transition hover:text-white">
            Edit
          </Link>
          <Link to={`/surveys/${id}/responses/new`} className="rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5">
            Take Survey
          </Link>
          <Link to={`/surveys/${id}/responses`} className="rounded-2xl border border-gray-400/15 px-4 py-2 text-sm text-gray-300 transition hover:text-white">
            Responses
          </Link>
          <Link to={`/surveys/${id}/results`} className="rounded-2xl border border-gray-400/15 px-4 py-2 text-sm text-gray-300 transition hover:text-white">
            Results
          </Link>
          <label
            className="rounded-2xl border border-gray-400/15 px-4 py-2 text-sm text-gray-300 transition hover:text-white"
          >
            {surveyCode ? `Code: ${surveyCode}` : 'Get Code'}
          </label>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-2xl border border-red-500/20 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
          >
            Delete
          </button>
        </div>

        <div className="mt-10 space-y-6">
          <h2 className="text-base font-semibold text-gray-200">Questions ({questions.length})</h2>
          {questions.length === 0 ? (
            <p className="text-sm text-gray-500">No questions added yet.</p>
          ) : (
            questions.map((q, i) => (
              <div key={q.id} className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-5">
                <p className="mb-3 text-xs text-gray-500">Question {i + 1}</p>
                <p className="text-base font-medium text-gray-100">{q.question_text}</p>
                {q.options.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {q.options.map((opt) => (
                      <li key={opt.id} className="flex items-center gap-2 text-sm text-gray-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-400 shrink-0" />
                        {opt.option_text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}
