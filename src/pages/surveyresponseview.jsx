import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSurvey } from '../services/surveyService'
import { getSurveyResponse, getQuestionResponses, getSurveyResponsesBySurveyId, getQuestionResponsesByQuestionId } from '../services/responseService'
import { getQuestions } from '../services/questionService'

export default function SurveyResponseViewPage() {
  const { id, responseId } = useParams()
  const [survey, setSurvey] = useState(null)
  const [questions, setQuestions] = useState([])
  const [questionResponses, setQuestionResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [responses, setResponses] = useState([])
  const questionId = questions.length > 0 ? questions[0].id : null

  useEffect(() => {
    const load = async () => {
      try {
        const [surveyRes, respRes, qRes, optRes, qRespRes, responsesRes, qResByQId] = await Promise.all([
          getSurvey(id),
          getSurveyResponse(responseId),
          getQuestions(),
          getQuestionOptions(),
          getQuestionResponses(),
          getSurveyResponsesBySurveyId(id),
          getQuestionResponsesByQuestionId(questionId),
        ])

        const allQ = (qRes.data ?? [])
          .filter((q) => Number(q.survey_id) === Number(id))
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
        const allOpts = optRes.data ?? []
        const qs = allQ.map((q) => ({
          ...q,
          options: allOpts
            .filter((o) => Number(o.question_id) === Number(q.id))
            .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)),
        }))

        const qResponses = (qRespRes.data ?? []).filter(
          (r) => Number(r.survey_response_id) === Number(responseId)
        )

        setSurvey(surveyRes.data)
        setQuestions(qs)
        setQuestionResponses(qResponses)
        setResponses(responsesRes.data ?? [])
      } catch (err) {
        console.error(`[SurveyResponseView] Failed to load response #${responseId} for survey #${id}:`, err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, responseId, questionId])

  if (loading) return <main className="flex-1 flex items-center justify-center text-gray-400">Loading…</main>
  if (error) return <main className="flex-1 flex items-center justify-center"><div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-200">{error}</div></main>

  const getAnswer = (questionId) =>
    questionResponses.filter((r) => Number(r.question_id) === Number(questionId))

  const previousResponseId = Number(responseId) - 1
  const nextResponseId = Number(responseId) + 1

  const surveyTotalResponses = responses.length

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(780px,100%)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Response View</p>
        <h1 className="mt-1 text-3xl font-semibold text-gray-50">{survey?.survey_title ?? `Survey #${id}`}</h1>
        <p className="mt-1 text-sm text-gray-400">Response #{responseId}</p>

        <div className="mt-4">
          <Link to={`/surveys/${id}/responses`} className="text-sm text-gray-400 hover:text-gray-200">
            ← Back to responses
          </Link>
        </div>

        <div className="mt-8 space-y-6">
          {questions.length === 0 ? (
            <p className="text-sm text-gray-500">No questions found for this survey.</p>
          ) : (
            questions.map((q, i) => {
              const answers = getAnswer(q.id)
              return (
                <div key={q.id} className="rounded-2xl border border-gray-400/15 p-5 bg-gray-800/40">
                  <p className="mb-2 text-xs text-gray-500">Question {i + 1}</p>
                  <p className="text-base font-medium text-gray-100">{q.question_text}</p>
                  <div className="mt-3">
                    {answers.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No answer provided</p>
                    ) : answers.map((a) => {
                      if (a.response_text) {
                        return (
                          <p key={a.id} className="rounded-xl bg-gray-800/60 px-4 py-3 text-sm text-gray-200">
                            {a.response_text}
                          </p>
                        )
                      }
                      const opt = q.options.find((o) => Number(o.id) === Number(a.option_id))
                      return (
                        <div key={a.id} className="flex items-center gap-2 text-sm text-gray-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                          {opt?.option_text ?? `Option #${a.option_id}`}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })
          )}
        </div>
        <div className="mt-6 flex items-center gap-4">
          {previousResponseId < 1 ? (
            <p className="text-sm text-gray-500">No previous response</p>
          ) : (
            <Link
              to={`/surveys/${id}/responses/${previousResponseId}`}
              className="rounded-2xl border border-gray-400/15 px-4 py-2 text-sm text-gray-300 transition hover:text-white"
            >
              Previous response
            </Link>
          )}

          {nextResponseId > surveyTotalResponses ? (
            <p className="text-sm text-gray-500">No next response</p>
          ) : (
            <Link
              to={`/surveys/${id}/responses/${nextResponseId}`}
              className="rounded-2xl border border-gray-400/15 px-4 py-2 text-sm text-gray-300 transition hover:text-white"
            >
              Next response
            </Link>
          )}
        </div>
      </div>
    </main>
  )
}
