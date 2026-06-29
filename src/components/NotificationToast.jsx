import React from "react"
import { useNotification } from "../hooks/useNotification"

export default function NotificationToast() {
  const { notifications, remove } = useNotification()

  if (!notifications.length) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full" aria-live="polite">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-xl backdrop-blur ${
            n.type === "success"
              ? "border-emerald-500/20 bg-emerald-950/80 text-emerald-200"
              : n.type === "error"
              ? "border-red-500/20 bg-red-950/80 text-red-200"
              : "border-sky-500/20 bg-sky-950/80 text-sky-200"
          }`}
        >
          <span className="flex-1">{n.message}</span>
          <button
            type="button"
            onClick={() => remove(n.id)}
            className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
