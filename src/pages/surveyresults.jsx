import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSurvey } from '../services/surveyService'
import { getSurveyStats, getSurveyQuestionsStats } from '../services/statsService'
import { getSurveyResponsesBySurveyId, getSurveyResponses, getQuestionResponses } from '../services/responseService'
import { getQuestions, getQuestionOptions, getQuestionTypes } from '../services/questionService'

export default function SurveyResultsPage() {
  const { id } = useParams()
  const [survey, setSurvey] = useState(null)
  const [overview, setOverview] = useState(null)
  const [questionStats, setQuestionStats] = useState([])
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [responses, setResponses] = useState([])
  const [questionResponses, setQuestionResponses] = useState([])
  const [questionTypes, setQuestionTypes] = useState([])

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (dateFrom) params.from = dateFrom
      if (dateTo) params.to = dateTo

      const [surveyRes, statsRes, qStatsRes, responsesRes, questionsRes, optionsRes, typesRes, questionResponsesRes] = await Promise.all([
        getSurvey(id),
        getSurveyStats(id, params),
        getSurveyQuestionsStats(id, params),
        getSurveyResponsesBySurveyId(id),
        getQuestions(),
        getQuestionOptions(),
        getQuestionTypes(),
        getQuestionResponses(),
      ])

      const allQuestions = (questionsRes.data ?? [])
        .filter((question) => Number(question.survey_id) === Number(id))
        .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))

      const allQuestionTypes = typesRes.data ?? []
      const allOptions = optionsRes.data ?? []
      const questionsWithMeta = allQuestions.map((question) => ({
        ...question,
        question_type: allQuestionTypes.find((type) => Number(type.id) === Number(question.question_type_id))?.question_type ?? '',
        options: allOptions
          .filter((option) => Number(option.question_id) === Number(question.id))
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)),
      }))

      setSurvey(surveyRes.data)
      setOverview(statsRes.data)
      setQuestionStats(qStatsRes.data ?? [])
      setResponses(responsesRes.data ?? [])
      setQuestions(questionsWithMeta)
      setQuestionTypes(allQuestionTypes)
      setQuestionResponses(questionResponsesRes.data ?? [])
    } catch (err) {
      console.error(`[SurveyResults] Failed to load results for survey #${id}:`, err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [id])

  const questionResponsesByQuestionId = useMemo(() => {
    return questionResponses.reduce((acc, response) => {
      const questionId = Number(response.question_id)
      if (!acc[questionId]) acc[questionId] = []
      acc[questionId].push(response)
      return acc
    }, {})
  }, [questionResponses])

  const resolveQuestionType = (question) =>
    question?.question_type || questionTypes.find((type) => Number(type.id) === Number(question?.question_type_id))?.question_type || ''

  const renderTextResponses = (items) => {
    if (!items.length) return <p className="text-sm text-gray-500">No text responses yet.</p>
    return (
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-xl border border-gray-400/10 bg-gray-900/60 px-4 py-3 text-sm text-gray-200">
            {item.response_text}
          </div>
        ))}
      </div>
    )
  }

  const renderNumberResponses = (items) => {
    const values = items
      .map((item) => Number(item.response_text ?? item.response_number ?? item.value))
      .filter((value) => Number.isFinite(value))

    if (!values.length) return <p className="text-sm text-gray-500">No numeric responses yet.</p>

    const groupedValues = Array.from(
      values.reduce((acc, value) => {
        acc.set(value, (acc.get(value) ?? 0) + 1)
        return acc
      }, new Map())
    )
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => a.value - b.value)

    const maxCount = Math.max(...groupedValues.map((entry) => entry.count)) || 1

    return (
      <div className="rounded-2xl border border-gray-400/10 bg-gray-900/50 p-4">
        <div className="flex items-center justify-between text-sm text-gray-300">
          <span>Distinct values: {groupedValues.length}</span>
          <span>Total responses: {values.length}</span>
          <span>Top count: {maxCount}</span>
        </div>
        <div className="mt-4 flex h-40 items-end gap-2">
          {groupedValues.slice(0, 18).map((entry) => {
            const barHeight = Math.max(Math.round((entry.count / maxCount) * 120), 18)
            return (
              <div key={entry.value} className="flex h-full flex-1 flex-col items-center justify-end">
                <span className="mb-2 text-center text-[11px] font-semibold text-gray-100">
                  {entry.count}
                </span>
                <div
                  className="w-full rounded-t-lg bg-orange-400/80"
                  style={{ height: `${barHeight}px` }}
                  title={`${entry.value} (${entry.count} responses)`}
                />
                <span className="mt-2 text-center text-[11px] text-gray-300">{entry.value}</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderChoiceResponses = (question, items) => {
    const optionCounts = new Map()
    items.forEach((item) => {
      const key = Number(item.option_id)
      optionCounts.set(key, (optionCounts.get(key) ?? 0) + 1)
    })

    const total = items.length || 1

    return (
      <div className="space-y-3">
        {question.options?.map((option) => {
          const count = optionCounts.get(Number(option.id)) ?? 0
          const pct = Math.round((count / total) * 100)
          return (
            <div key={option.id}>
              <div className="mb-1 flex justify-between text-xs text-gray-300">
                <span>{option.option_text}</span>
                <span>( {count} / {total} ) or ( {pct}% )</span>
              </div>
              <div className="h-2 rounded-full bg-gray-800">
                <div className="h-2 rounded-full bg-orange-400" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
        {!question.options?.length && <p className="text-sm text-gray-500">No options found for this question.</p>}
      </div>
    )
  }

  const thisSurveyResponses = responses.filter(r => r.survey_id === survey?.id)
  const anonymousResponses = thisSurveyResponses.filter(r => r.is_anonymous)
  const totalAnonymousResponses = anonymousResponses.length
  const identifiedResponses = thisSurveyResponses.filter(r => !r.is_anonymous)
  const totalIdentifiedResponses = identifiedResponses.length

  if (loading) return <main className="flex-1 flex items-center justify-center text-gray-400">Loading results…</main>
  if (error) return <main className="flex-1 flex items-center justify-center"><div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-200">{error}</div></main>

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(900px,100%)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Results</p>
        <h1 className="mt-1 text-3xl font-semibold text-gray-50">{survey?.survey_title ?? `Survey #${id}`}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link to={`/surveys/${id}`} className="text-sm text-gray-400 hover:text-gray-200">← Back to survey</Link>
        </div>

        {/* Overview cards */}
        {overview && (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Responses', value: thisSurveyResponses.length },
              { label: 'Anonymous', value: totalAnonymousResponses },
              { label: 'Identified', value: totalIdentifiedResponses },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">{c.label}</p>
                <p className="mt-2 text-2xl font-bold text-gray-50">{c.value ?? '—'}</p>
              </div>
            ))}
          </div>
        )}

        
        
        {/* Per-question stats */}
        {questions.length > 0 && (
          <div className="mt-10 space-y-6">
            <h2 className="text-base font-semibold text-gray-200">Question Breakdown</h2>
            {questions.map((question, index) => {
              const items = questionResponsesByQuestionId[Number(question.id)] ?? []
              const questionType = resolveQuestionType(question)
              const normalizedType = questionType.toLowerCase().replace(/\s+/g, '_')
              const choiceTypes = ['multiple_choice', 'yes/no', 'true/false']

              return (
                <div key={question.id} className="rounded-2xl border border-gray-400/15 bg-gray-800/40 p-5">
                  <p className="mb-1 text-xs text-gray-500">Question {index + 1}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-medium text-gray-100">{question.question_text}</p>
                    {questionType && (
                      <span className="rounded-full border border-gray-400/20 px-2 py-0.5 text-[11px] uppercase tracking-[0.12em] text-gray-400">
                        {questionType.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  <div className="mt-4">
                    {(normalizedType === 'text' && renderTextResponses(items)) ||
                      (normalizedType === 'number' && renderNumberResponses(items)) ||
                      (choiceTypes.includes(normalizedType) && renderChoiceResponses(question, items)) ||
                      <p className="text-sm text-gray-500">No display format configured for this question type.</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
