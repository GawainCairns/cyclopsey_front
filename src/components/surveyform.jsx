import React from "react"

export default function SurveyForm({ survey, onChange }) {
  const inputClass =
    "w-full rounded-2xl border border-gray-400/15 bg-gray-950/80 px-4 py-3 text-gray-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30"
  const labelClass = "mb-1 block text-sm font-medium text-gray-200"

  return (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>Survey Title</label>
        <input
          type="text"
          value={survey.survey_title}
          onChange={(e) => onChange?.("survey_title", e.target.value)}
          className={inputClass}
          placeholder="Enter survey title"
        />
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          value={survey.description}
          onChange={(e) => onChange?.("description", e.target.value)}
          rows={3}
          className={`${inputClass} resize-none`}
          placeholder="Describe the purpose of this survey…"
        />
      </div>

      <div>
        <label className={labelClass}>Status</label>
        <select
          value={survey.survey_status}
          onChange={(e) => onChange?.("survey_status", e.target.value)}
          className={inputClass}
        >
          <option value="draft">Draft</option>
          <option value="public">Public</option>
          <option value="private">Private</option>
          <option value="closed">Closed</option>
        </select>
      </div>
    </div>
  )
}
