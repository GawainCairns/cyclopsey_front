import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getSurvey } from '../services/surveyService'
import { getQuestions, getQuestionOptions, getQuestionTypes } from '../services/questionService'
import { createSurveyResponse, createQuestionResponse } from '../services/responseService'
import { useAuth } from '../hooks/useAuth'
import Question from '../components/question'

export default function SurveyResponseCreatePage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [survey, setSurvey] = useState(null)
  const [questions, setQuestions] = useState([])
  const [questionTypes, setQuestionTypes] = useState([])
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState(null)

  const normalizeQuestionType = (value) => String(value ?? '').toLowerCase().replace(/[^a-z]/g, '')
  const getTextChoiceResponse = (question, answer) => {
    const normalizedType = normalizeQuestionType(question.question_type)
    const isYesNo = normalizedType.includes('yesno')
    const isTrueFalse = normalizedType.includes('truefalse')
    if (!isYesNo && !isTrueFalse) return String(answer)

    const syntheticPrefix = `${question.id}-`
    if (typeof answer === 'string' && answer.startsWith(syntheticPrefix)) {
      const suffix = answer.slice(syntheticPrefix.length)
      if (isYesNo) {
        return suffix === 'yes' ? 'Yes' : 'No'
      }
      if (isTrueFalse) {
        return suffix === 'true' ? 'True' : 'False'
      }
    }

    return String(answer)
  }

  const getTextChoiceOptionId = (question, answer) => {
    const normalizedType = normalizeQuestionType(question.question_type)
    const isYesNo = normalizedType.includes('yesno')
    const isTrueFalse = normalizedType.includes('truefalse')
    if (!isYesNo && !isTrueFalse) return null

    const syntheticPrefix = `${question.id}-`
    if (typeof answer === 'string' && answer.startsWith(syntheticPrefix)) {
      const suffix = answer.slice(syntheticPrefix.length)
      if (isYesNo) {
        return suffix === 'yes' ? answer : answer
      }
      if (isTrueFalse) {
        return suffix === 'true' ? answer : answer
      }
    }

    return answer
  }

  useEffect(() => {
    const load = async () => {
      try {
        const [surveyRes, qRes, optRes, typesRes] = await Promise.all([
          getSurvey(id),
          getQuestions(),
          getQuestionOptions(),
          getQuestionTypes(),
        ])
        const allQ = (qRes.data ?? [])
          .filter((q) => Number(q.survey_id) === Number(id))
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
        const allOpts = optRes.data ?? []
        const types = typesRes.data ?? []
        const qs = allQ.map((q) => {
          const typeObj = types.find((t) => t.id === q.question_type_id)
          return {
            ...q,
            question_type: typeObj?.question_type ?? '',
            options: allOpts
              .filter((o) => Number(o.question_id) === Number(q.id))
              .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)),
          }
        })
        setSurvey(surveyRes.data)
        setQuestions(qs)
        setQuestionTypes(types)
      } catch (err) {
        console.error(`[SurveyResponseCreate] Failed to load survey #${id}:`, err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      // Create survey response record
      const srRes = await createSurveyResponse({
        survey_id: Number(id),
        user_id: user?.id ?? null,
        is_anonymous: !user,
      })
      const surveyResponseId = srRes.data?.id

      // Create a question response for each answered question
      for (const q of questions) {
        const answer = answers[q.id]
        if (answer == null || answer === '') continue
        const normalizedType = normalizeQuestionType(q.question_type)
        const isTextChoiceType = normalizedType.includes('yesno') || normalizedType.includes('truefalse')

        if (Array.isArray(answer)) {
          // Multiple choice
          for (const optId of answer) {
            await createQuestionResponse({
              question_id: q.id,
              question_type_id: q.question_type_id,
              option_id: optId,
              survey_response_id: surveyResponseId,
            })
          }
        } else if (typeof answer === 'string' || isTextChoiceType) {
          // Text answer
          const responseText = isTextChoiceType ? getTextChoiceResponse(q, answer) : answer
          const optionId = isTextChoiceType ? getTextChoiceOptionId(q, answer) : null
          await createQuestionResponse({
            question_id: q.id,
            question_type_id: q.question_type_id,
            survey_response_id: surveyResponseId,
            ...(optionId != null ? { option_id: optionId } : {}),
            response_text: responseText,
          })
        } else {
          // Single choice (option id)
          await createQuestionResponse({
            question_id: q.id,
            question_type_id: q.question_type_id,
            option_id: answer,
            survey_response_id: surveyResponseId,
          })
        }
      }

      setSubmitted(true)
    } catch (err) {
      console.error(`[SurveyResponseCreate] Failed to submit response for survey #${id}:`, err)
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <main className="flex-1 flex items-center justify-center text-gray-400">Loading survey…</main>
  if (error && !survey) return <main className="flex-1 flex items-center justify-center"><div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-200">{error}</div></main>

  if (submitted) {
    return (
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-8">
            <p className="text-2xl font-semibold text-emerald-300">Thank you!</p>
            <p className="mt-3 text-sm text-emerald-200">Your response has been submitted successfully.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/surveys" className="rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-2 text-sm font-semibold text-white transition">
                All surveys
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(680px,100%)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Take Survey</p>
        <h1 className="mt-1 text-3xl font-semibold text-gray-50">{survey?.survey_title}</h1>
        {survey?.description && (
          <p className="mt-3 text-sm leading-6 text-gray-300">{survey.description}</p>
        )}

        {error && (
          <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          {questions.map((q, i) => (
            <div key={q.id} className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
              <p className="mb-4 text-xs text-gray-500">Question {i + 1} of {questions.length}</p>
              <Question
                question={q}
                mode="response"
                answer={answers[q.id]}
                onChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
              />
            </div>
          ))}

          {questions.length === 0 && (
            <p className="text-sm text-gray-500">This survey has no questions.</p>
          )}

          <button
            type="submit"
            disabled={submitting || questions.length === 0}
            className="flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-orange-400 to-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit Response'}
          </button>
        </form>
      </div>
    </main>
  )
}
