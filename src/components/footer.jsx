import React from "react"
import { Link } from "react-router-dom"

export default function Footer() {
  return (
    <footer className="border-t border-gray-400/15 bg-gray-950/55">
      <div className="mx-auto grid w-[min(1120px,calc(100%-2rem))] gap-8 py-12 md:grid-cols-[2fr_1fr]">
        <div>
          <h2 className="m-0 text-lg font-semibold text-gray-100">Cyclopsey</h2>
          <p className="mt-4 text-gray-300">
            A focused survey experience with clean flows, clear responses, and a layout that stays easy to use.
            The goal is to provide a simple and effective survey platform that prioritizes user experience and data clarity.
          </p>
        </div>

        <div>
          <h3 className="m-0 text-base font-semibold text-gray-100">Support</h3>
          <ul className="mt-4 grid gap-3 text-gray-300">
            <li><Link to="/info" className="transition-colors hover:text-white">Documentation</Link></li>
            <li><Link to="/contact" className="transition-colors hover:text-white">Contact</Link></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto w-[min(1120px,calc(100%-2rem))] pb-8 text-sm text-gray-300">
        <p>© 2026 Cyclopsey. All rights reserved.</p>
      </div>
    </footer>
  )
}