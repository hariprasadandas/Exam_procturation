import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/Login'
import SignupPage from './pages/Signup'
import ExamsPage from './pages/Exams'
import TakeExamPage from './pages/TakeExam'
import ResultPage from './pages/Result'
import Header from './components/Header'

function formatSeconds(total) {
  const m = Math.floor(total / 60).toString().padStart(2, '0')
  const s = Math.floor(total % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

// Removed inline pages; using dedicated components

function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('accessToken'))
  useEffect(() => {
    function onChange() { setAuthed(!!localStorage.getItem('accessToken')) }
    window.addEventListener('auth-changed', onChange)
    return () => window.removeEventListener('auth-changed', onChange)
  }, [])
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/signup" element={<SignupPage/>} />
          <Route path="/" element={authed ? <ExamsPage/> : <Navigate to="/login" replace/>} />
          <Route path="/exam/:examId" element={authed ? <TakeExamPage/> : <Navigate to="/login" replace/>} />
          <Route path="/result/:attemptId" element={authed ? <ResultPage/> : <Navigate to="/login" replace/>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
