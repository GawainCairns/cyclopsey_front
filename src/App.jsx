import React from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Navbar from "./components/navbar"
import Footer from "./components/footer"
import NotificationToast from "./components/NotificationToast"
import ProtectedRoute from "./components/ProtectedRoute"
import { AuthProvider } from "./contexts/userContext"
import { NotificationProvider } from "./contexts/NotificationContext"

import LandingPage from "./pages/landing"
import LoginPage from "./pages/login"
import RegisterPage from "./pages/register"
import DashboardPage from "./pages/dashboard"
import ProfilePage from "./pages/profile"
import SurveysPage from "./pages/surveys"
import MySurveysPage from "./pages/mysurveys"
import SurveyCreatorPage from "./pages/surveycreator"
import SurveyEditPage from "./pages/surveyedit"
import SurveyViewPage from "./pages/surveyview"
import SurveyResultsPage from "./pages/surveyresults"
import SurveyResponsesPage from "./pages/surveyresponses"
import SurveyResponseViewPage from "./pages/surveyresponseview"
import SurveyResponseCreatePage from "./pages/surveyresponsecreate"
import AdminPage from "./pages/admin"
import StatsPage from "./pages/stats"
import Contact from "./pages/contact"
import Info from "./pages/info"

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-gray-900 text-gray-100">
            <Navbar />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/mysurveys" element={<ProtectedRoute><MySurveysPage /></ProtectedRoute>} />
              <Route path="/surveys" element={<SurveysPage />} />
              <Route path="/surveys/new" element={<ProtectedRoute><SurveyCreatorPage /></ProtectedRoute>} />
              <Route path="/surveys/:id" element={<ProtectedRoute><SurveyViewPage /></ProtectedRoute>} />
              <Route path="/surveys/:id/edit" element={<ProtectedRoute><SurveyEditPage /></ProtectedRoute>} />
              <Route path="/surveys/:id/results" element={<ProtectedRoute><SurveyResultsPage /></ProtectedRoute>} />
              <Route path="/surveys/:id/responses" element={<ProtectedRoute><SurveyResponsesPage /></ProtectedRoute>} />
              <Route path="/surveys/:id/responses/new" element={<SurveyResponseCreatePage />} />
              <Route path="/surveys/:id/responses/:responseId" element={<ProtectedRoute><SurveyResponseViewPage /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
              <Route path="/stats" element={<ProtectedRoute><StatsPage /></ProtectedRoute>} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/info" element={<Info />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
            <NotificationToast />
          </div>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  )
}

