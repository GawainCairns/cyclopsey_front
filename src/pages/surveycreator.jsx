import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { SurveyBuilderProvider } from '../contexts/SurveyBuilderContext'
import { useSurveyBuilder } from '../hooks/useSurveyBuilder'
import { useNotification } from '../hooks/useNotification'
import { getQuestionTypes } from '../services/questionService'
import SurveyForm from '../components/surveyform'
import Question from '../components/question'

function SurveyCreatorInner() {
  const {
    survey, loading, error,
    updateSurveyField, addQuestion, removeQuestion, updateQuestion,
    addOption, removeOption, updateOption,
    setQuestionOptions,
    saveSurvey, publishSurvey,
  } = useSurveyBuilder()
  const { showSuccess, showError } = useNotification()
  const navigate = useNavigate()
  const [questionTypes, setQuestionTypes] = React.useState([])

  useEffect(() => {
    getQuestionTypes()
      .then((res) => setQuestionTypes(res.data ?? []))
      .catch((err) => {
        console.error('[SurveyCreator] Failed to load question types:', err)
        showError(`Failed to load question types: ${err.message}`)
      })
  }, [])

  const handleSave = async () => {
    try {
      await saveSurvey()
      showSuccess('Survey saved successfully.')
    } catch (err) {
      showError(err.message ?? 'Failed to save survey.')
    }
  }

  const handlePublish = async () => {
    if (!survey.id) {
      showError('Save the survey before publishing.')
      return
    }
    try {
      await publishSurvey()
      showSuccess('Survey published.')
    } catch (err) {
      showError(err.message ?? 'Failed to publish survey.')
    }
  }

  const handleSaveAndView = async () => {
    try {
      await saveSurvey()
      navigate(`/surveys/${survey.id}`)
    } catch (err) {
      showError(err.message ?? 'Failed to save survey.')
    }
  }

  const btnClass = 'rounded-2xl px-5 py-2.5 text-sm font-semibold transition'

  return (
    <main className="flex-1 px-6 py-10">
      <div className="mx-auto w-[min(780px,100%)]">
        <h1 className="text-s font-semibold uppercase tracking-[0.12em] text-orange-300">Create Survey</h1>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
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
              No questions yet. Click "+ Add Question" to get started.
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
            {loading ? 'Saving…' : 'Save Draft'}
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={loading || !survey.id}
            className={`${btnClass} border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40`}
          >
            Publish
          </button>
          {survey.id && (
            <button
              type="button"
              onClick={handleSaveAndView}
              disabled={loading}
              className={`${btnClass} border border-gray-400/15 text-gray-300 hover:text-white disabled:opacity-40`}
            >
              Save & View
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

export default function SurveyCreatorPage() {
  return (
    <SurveyBuilderProvider>
      <SurveyCreatorInner />
    </SurveyBuilderProvider>
  )
}
