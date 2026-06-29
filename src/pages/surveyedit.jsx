import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SurveyBuilderProvider } from '../contexts/SurveyBuilderContext'
import { useSurveyBuilder } from '../hooks/useSurveyBuilder'
import { useNotification } from '../hooks/useNotification'
import { getSurvey } from '../services/surveyService'
import { getQuestions, getQuestionOptions, getQuestionTypes } from '../services/questionService'
import SurveyForm from '../components/surveyform'
import Question from '../components/question'

function SurveyEditInner() {
  const { id } = useParams()
  const {
    survey, loading, error,
    updateSurveyField, addQuestion, removeQuestion, updateQuestion,
    addOption, removeOption, updateOption,
    setQuestionOptions,
    saveSurvey, publishSurvey, loadSurvey,
  } = useSurveyBuilder()
  const { showSuccess, showError } = useNotification()
  const navigate = useNavigate()
  const [questionTypes, setQuestionTypes] = useState([])
  const [fetchError, setFetchError] = useState(null)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [surveyRes, questionsRes, optionsRes, typesRes] = await Promise.all([
          getSurvey(id),
          getQuestions(),
          getQuestionOptions(),
          getQuestionTypes(),
        ])
        const surveyData = surveyRes.data
        const allQuestions = questionsRes.data ?? []
        const allOptions = optionsRes.data ?? []

        const questions = allQuestions
          .filter((q) => Number(q.survey_id) === Number(id))
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
          .map((q) => ({
            ...q,
            options: allOptions
              .filter((o) => Number(o.question_id) === Number(q.id))
              .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)),
          }))

        loadSurvey({ ...surveyData, questions })
        setQuestionTypes(typesRes.data ?? [])
      } catch (err) {
        console.error(`[SurveyEdit] Failed to load survey #${id}:`, err)
        setFetchError(err.message ?? 'Failed to load survey data.')
      } finally {
        setFetching(false)
      }
    }
    load()
  }, [id])

  const handleSave = async () => {
    try {
      await saveSurvey()
      showSuccess('Survey updated successfully.')
    } catch (err) {
      showError(err.message ?? 'Failed to save survey.')
    }
  }

  const handlePublish = async () => {
    try {
      await publishSurvey()
      showSuccess('Survey published.')
    } catch (err) {
      showError(err.message ?? 'Failed to publish survey.')
    }
  }

  if (fetching) {
    return <main className="flex-1 flex items-center justify-center text-gray-400">Loading survey…</main>
  }

  if (fetchError) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-200">{fetchError}</div>
      </main>
    )
  }

  const btnClass = 'rounded-2xl px-5 py-2.5 text-sm font-semibold transition'

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(780px,100%)]">
        <h1 className="text-s font-semibold uppercase tracking-[0.12em] text-orange-300">Edit Survey</h1>
        <h1 className="mt-1 text-3xl font-semibold text-gray-50">{survey.survey_title || 'Untitled Survey'}</h1>

        {(error || fetchError) && (
          <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error || fetchError}</div>
        )}

        <div className="mt-8 rounded-3xl border border-gray-400/15 bg-gray-900/60 p-6">
          <h2 className="mb-5 text-base font-semibold text-gray-200">Survey Details</h2>
          <SurveyForm survey={survey} onChange={updateSurveyField} />
        </div>

        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-200">Questions ({survey.questions.length})</h2>
            <button
              type="button"
              onClick={addQuestion}
              className="rounded-2xl border border-dashed border-orange-400/30 bg-orange-500/5 px-4 py-2 text-sm text-orange-300 transition hover:border-orange-400/60 hover:bg-orange-500/10"
            >
              + Add Question
            </button>
          </div>

          {survey.questions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-400/15 p-8 text-center text-sm text-gray-500">
              No questions yet.
            </div>
          ) : (
            <div className="space-y-4">
              {survey.questions.map((q, i) => (
                <div key={q.id}>
                  <p className="mb-2 text-xs text-gray-500">Question {i + 1}</p>
                  <Question
                    question={q}
                    mode="builder"
                    questionTypes={questionTypes}
                    onUpdate={updateQuestion}
                    onSetReadyMadeOptions={setQuestionOptions}
                    onRemove={removeQuestion}
                    onAddOption={addOption}
                    onRemoveOption={removeOption}
                    onUpdateOption={updateOption}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className={`${btnClass} bg-linear-to-r from-orange-400 to-red-600 text-white shadow-lg disabled:opacity-60`}
          >
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={loading || survey.survey_status === 'public'}
            className={`${btnClass} border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40`}
          >
            Publish
          </button>
          <button
            type="button"
            onClick={() => navigate(`/surveys/${id}`)}
            className={`${btnClass} border border-gray-400/15 text-gray-300 hover:text-white`}
          >
            View Survey
          </button>
        </div>
      </div>
    </main>
  )
}

export default function SurveyEditPage() {
  return (
    <SurveyBuilderProvider>
      <SurveyEditInner />
    </SurveyBuilderProvider>
  )
}
