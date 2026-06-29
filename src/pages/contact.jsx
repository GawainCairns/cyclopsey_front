import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Contact() {
  const { isAuthenticated } = useAuth()

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="flex flex-1 items-center justify-center px-6 py-20 sm:py-15">
        <div className="max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Contact support</p>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            If you encounter any issues while using Cyclopsey, please contact our support team for assistance. 
          </p>
        </div>
      </section>

      {/* Info */}
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            You can reach us at:
          </p>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Via email at rowland010212@gmail.com.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Via phone at 074 474 8055.
          </li>
        </div>
      </section>
    </main>
  )
}
