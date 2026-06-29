import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Landing() {
  const { isAuthenticated } = useAuth()

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="flex flex-1 items-center justify-center px-6 py-20 sm:py-28">
        <div className="max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">
            Survey workflow, simplified
          </p>
          <h1 className="text-balance text-4xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
            Build, launch, and review surveys without the clutter.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Cyclopsey gives you a clean foundation for collecting responses and keeping the interface focused on what matters.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="rounded-full bg-linear-to-r from-orange-400 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-950/30 transition-transform hover:-translate-y-0.5"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="rounded-full bg-linear-to-r from-orange-400 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-950/30 transition-transform hover:-translate-y-0.5"
                >
                  Get started free
                </Link>
                <Link
                  to="/login"
                  className="rounded-full border border-gray-400/20 px-6 py-3 text-sm font-medium text-gray-300 transition hover:border-orange-400/40 hover:text-white"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-gray-400/10 bg-gray-950/40 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-2xl font-semibold text-gray-100">Everything you need to run surveys</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { title: "Survey Builder", desc: "Create surveys with multiple question types, options, and status controls." },
              { title: "Response Tracking", desc: "Collect anonymous or identified responses and browse them at any time." },
              { title: "Analytics & Stats", desc: "View aggregated response data, charts, and trends across all your surveys." },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-gray-400/15 bg-gray-900/60 p-6">
                <h3 className="mb-2 text-base font-semibold text-orange-300">{f.title}</h3>
                <p className="text-sm leading-6 text-gray-300">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
