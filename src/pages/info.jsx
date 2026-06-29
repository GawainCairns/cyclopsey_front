import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Info() {
  const { isAuthenticated } = useAuth()

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="flex flex-1 items-center justify-center px-6 py-20 sm:py-15">
        <div className="max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-orange-300">Help Documentation.</p>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            This documentation provides a help for the Cyclopsey application. This documentation is intended to assist users in understanding the features and functionalities of Cyclopsey, as well as provide guidance on how to navigate and utilize the application effectively.
          </p>
        </div>
      </section>

      {/* Documentation Details */}
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            How to reset your password:
          </p>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Navigate to the Cyclopsey profile page.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Click on the "Reset Password" option to reset your credentials.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Follow the instructions provided to reset your password. You may be required to enter your current password and choose a new password.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            The profile page can be accessed by clicking on your username in the top right corner of the navigation bar.
          </li>
        </div>
      </section>
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            How to log in to Cyclopsey:
          </p>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Navigate to the Cyclopsey login page.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Enter your registered email address and password.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Click the "Login" button to access your account.
          </li>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            You will be redirected to your dashboard upon successful login. If you encounter any issues, please ensure that your email and password are correct.
          </p>
        </div>
      </section>
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            How to create a new user account:
          </p>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Navigate to the Cyclopsey registration page. by clicking on the "Sign Up" button on the login page or by visiting the registration page by clicking on the "Get Started" button on the landing page.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Fill in the required fields, including your desired username, email address, and password.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Click the "Register" button to create your account.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            You will need to log in separately after creating your account. You can do this by navigating to the login page and entering your registered email address and password.
          </li>
        </div>
      </section>
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            How to log out of Cyclopsey:
          </p>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Click on your "logout" in the top right corner of the navigation bar.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            This will log you out of your account and redirect you to the landing page.
          </li>
        </div>
      </section>
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            How to access a private survey:
          </p>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Navigate to the survey page by clicking on the public survey link provided to you.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Add the code for the survey to the code area and click the "Submit" button.
          </li>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            This will allow the survey to be accessed and the questions to be answered.
          </p>
        </div>
      </section>
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            How to access a public survey
          </p>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Navigate to the survey page by clicking on the public survey link provided to you.
          </li>
          <li className="mx-auto mt-2 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            This will allow the survey to be accessed and the questions to be answered.
          </li>
        </div>
      </section>
      <section className="flex flex-1 items-center justify-center px-6 py-5">
        <div className="max-w-4xl text-left">
          <p className="mx-auto mt-6 mb-6 max-w-2xl text-base leading-7 font-bold text-orange-300 sm:text-lg">
            Contact support if you encounter any issues accessing the survey.
          </p>
        </div>
      </section>
    </main>
  )
}
