import React from "react"

/**
 * Question component
 * Builder mode: edit question text, type, and options inline
 * Response mode: display question and capture user answer
 */
export default function Question({
  question,
  mode = "response",
  questionTypes = [],
  onUpdate,
  onSetReadyMadeOptions,
  onRemove,
  onAddOption,
  onRemoveOption,
  onUpdateOption,
  answer,
  onChange,
}) {
  const inputClass =
    "w-full rounded-xl border border-gray-400/15 bg-gray-900/80 px-3 py-2 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30"

  const normalizeQuestionType = (value) => String(value ?? "").toLowerCase().replace(/[^a-z]/g, "")
  const questionTypeLabel = question.question_type ?? question.question_type_name ?? question.questionType ?? ""
  const normalizedType = normalizeQuestionType(questionTypeLabel)
  const isYesNoType = normalizedType.includes("yesno")
  const isTrueFalseType = normalizedType.includes("truefalse")
  const isNumberType = normalizedType.includes("number") || normalizedType.includes("integer") || normalizedType.includes("numeric")
  const presetOptions = isYesNoType
    ? [
        { id: `${question.id}-yes`, option_text: "Yes" },
        { id: `${question.id}-no`, option_text: "No" },
      ]
    : isTrueFalseType
      ? [
          { id: `${question.id}-true`, option_text: "True" },
          { id: `${question.id}-false`, option_text: "False" },
        ]
      : null

  if (mode === "builder") {
    return (
      <div className="rounded-2xl border border-gray-400/15 bg-gray-950/60 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-1 space-y-3">
            <input
              type="text"
              value={question.question_text}
              onChange={(e) => onUpdate?.(question.id, "question_text", e.target.value)}
              className={inputClass}
              placeholder="Question text…"
            />
            <select
              value={question.question_type_id}
              onChange={(e) => {
                const selectedTypeId = Number(e.target.value)
                const selectedType = questionTypes.find((qt) => Number(qt.id) === selectedTypeId)
                onUpdate?.(question.id, "question_type_id", selectedTypeId)
                const selectedLabel = selectedType?.question_type ?? selectedType?.questionType ?? selectedType?.name ?? ""
                const normalizedSelected = normalizeQuestionType(selectedLabel)
                const readyMadeOptions = normalizedSelected.includes("yesno")
                  ? [
                      { id: `${question.id}-yes`, option_text: "Yes" },
                      { id: `${question.id}-no`, option_text: "No" },
                    ]
                  : normalizedSelected.includes("truefalse")
                    ? [
                        { id: `${question.id}-true`, option_text: "True" },
                        { id: `${question.id}-false`, option_text: "False" },
                      ]
                    : []
                onSetReadyMadeOptions?.(question.id, readyMadeOptions)
              }}
              className="rounded-xl border border-gray-400/15 bg-gray-900/80 px-3 py-2 text-gray-100 outline-none transition focus:border-orange-400"
            >
              {questionTypes.map((qt) => (
                <option key={qt.id} value={qt.id}>
                  {qt.question_type}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => onRemove?.(question.id)}
            className="mt-0.5 shrink-0 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/20"
          >
            Remove
          </button>
        </div>

        <div className="space-y-2">
          {(presetOptions ?? question.options).map((opt) => (
            <div key={opt.id} className="flex items-center gap-2">
              <input
                type="text"
                value={opt.option_text}
                onChange={(e) => onUpdateOption?.(question.id, opt.id, e.target.value)}
                className="flex-1 rounded-xl border border-gray-400/15 bg-gray-900/60 px-3 py-2 text-sm text-gray-100 outline-none transition focus:border-orange-400 focus:ring-1 focus:ring-orange-500/30"
                placeholder="Option text…"
                disabled={Boolean(presetOptions)}
              />
              <button
                type="button"
                onClick={() => onRemoveOption?.(question.id, opt.id)}
                disabled={Boolean(presetOptions)}
                className="shrink-0 rounded-xl border border-gray-400/15 px-2 py-2 text-xs text-gray-400 transition hover:text-red-300"
              >
                ✕
              </button>
            </div>
          ))}
          {!presetOptions && (
            <button
              type="button"
              onClick={() => onAddOption?.(question.id)}
              className="rounded-xl border border-dashed border-gray-400/20 px-3 py-2 text-xs text-gray-400 transition hover:border-orange-400/40 hover:text-orange-300"
            >
              + Add option
            </button>
          )}
        </div>
      </div>
    )
  }

  // Response mode
  const hasOptions = Boolean(question.options?.length)
  const isMultiple = normalizedType.includes("multiple")
  const getDisplayOptionText = (option, index) => {
    if (option.option_text) return option.option_text
    if (isYesNoType) return index === 0 ? "Yes" : "No"
    if (isTrueFalseType) return index === 0 ? "True" : "False"
    return `Option ${index + 1}`
  }

  return (
    <div className="space-y-3">
      <p className="text-base font-medium text-gray-100">{question.question_text}</p>
      {hasOptions ? (
        <div className="space-y-2">
          {question.options.map((opt, index) => {
            const checked = isMultiple
              ? (answer ?? []).includes(opt.id)
              : answer === opt.id
            return (
              <label key={opt.id} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type={isMultiple ? "radio" : "checkbox"}
                  value={opt.id}
                  checked={checked}
                  onChange={() => {
                    if (isMultiple) {
                      const current = answer ?? []
                      onChange?.(checked ? current.filter((id) => id !== opt.id) : [...current, opt.id])
                    } else {
                      onChange?.(opt.id)
                    }
                  }}
                  className="accent-orange-400"
                />
                <span className="text-sm text-gray-300 group-hover:text-gray-100 transition-colors">
                  {opt.option_text}
                </span>
              </label>
            )
          })}
        </div>
      ) : isNumberType ? (
        <input
          type="text"
          inputMode="numeric"
          value={answer ?? ""}
          onChange={(e) => {
            const nextValue = e.target.value
            if (nextValue === "" || /^-?\d*$/.test(nextValue)) {
              onChange?.(nextValue)
            }
          }}
          className="w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30"
          placeholder="Enter an integer…"
        />
      ) : (
        <textarea
          value={answer ?? ""}
          onChange={(e) => onChange?.(e.target.value)}
          rows={3}
          className="w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30 resize-none"
          placeholder="Type your answer here…"
        />
      )}
    </div>
  )
}
