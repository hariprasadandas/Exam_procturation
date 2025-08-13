import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { apiGet, apiPost } from '../api'

function formatSeconds(total) {
  const m = Math.floor(total / 60).toString().padStart(2, '0')
  const s = Math.floor(total % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function TakeExamPage() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const [exam, setExam] = useState(null)
  const [attemptId, setAttemptId] = useState(null)
  const [answers, setAnswers] = useState({})
  const [idx, setIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    apiGet(`/api/exams/${examId}/`).then(data => {
      setExam(data)
      setTimeLeft(data.duration_minutes * 60)
      return apiPost(`/api/exams/${examId}/start/`, {})
    }).then(r => setAttemptId(r.attempt_id)).catch(e => setError(e.message))
  }, [examId])

  useEffect(() => {
    if (timeLeft === null) return
    if (timeLeft <= 0 && attemptId) {
      apiPost(`/api/attempts/${attemptId}/finish/`, {}).then(res => {
        navigate(`/result/${res.attempt_id}`)
      })
      return
    }
    const t = setInterval(() => setTimeLeft(tl => tl - 1), 1000)
    return () => clearInterval(t)
  }, [timeLeft, attemptId, navigate])

  if (error) return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="relative max-w-4xl mx-auto px-6 py-10 text-red-600">{error}</div>
    </div>
  )
  if (!exam || attemptId == null || timeLeft == null) return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="relative max-w-4xl mx-auto px-6 py-10">Loading exam...</div>
    </div>
  )

  const question = exam.questions[idx]
  const selectedChoiceId = answers[question.id]

  function handleSelect(choiceId) {
    setAnswers(prev => ({ ...prev, [question.id]: choiceId }))
    apiPost(`/api/attempts/${attemptId}/answer/`, { question_id: question.id, choice_id: choiceId }).catch(() => {})
  }

  function handleFinish() {
    apiPost(`/api/attempts/${attemptId}/finish/`, {}).then(res => navigate(`/result/${res.attempt_id}`))
  }

  function handleLogout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    window.dispatchEvent(new Event('auth-changed'))
    navigate('/login')
  }

  return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br from-fuchsia-400/30 to-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-tr from-indigo-400/30 to-fuchsia-400/20 blur-3xl" />
      <div className="relative max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">{exam.title}</h2>
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-700">Time left: <span className="font-semibold">{formatSeconds(timeLeft)}</span></div>
            <button onClick={handleLogout} className="px-4 py-2 rounded-md border border-gray-200 text-gray-700 hover:bg-fuchsia-50 hover:border-fuchsia-300 hover:text-fuchsia-700 hover:shadow-sm">Logout</button>
          </div>
        </div>
        <div className="mt-6 rounded-2xl bg-white/80 backdrop-blur border border-gray-200 p-6 shadow-sm">
          <div className="text-sm text-gray-500 mb-2">Question {idx + 1} of {exam.questions.length}</div>
          <p className="text-lg text-gray-800">{question.text}</p>
          <div className="mt-4 space-y-2">
            {question.choices.map(ch => (
              <label key={ch.id} className="flex items-center gap-2">
                <input type="radio" className="text-fuchsia-600 focus:ring-fuchsia-500" name={`q-${question.id}`} checked={selectedChoiceId === ch.id} onChange={() => handleSelect(ch.id)} />
                <span className="text-gray-800">{ch.text}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <button disabled={idx===0} onClick={() => setIdx(i => i - 1)} className="px-4 py-2 rounded-md border border-gray-200 text-gray-700 disabled:opacity-50 hover:bg-fuchsia-50 hover:border-fuchsia-200 hover:text-fuchsia-700 hover:shadow-sm">Previous</button>
          <button disabled={idx===exam.questions.length-1} onClick={() => setIdx(i => i + 1)} className="px-4 py-2 rounded-md border border-gray-200 text-gray-700 disabled:opacity-50 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 hover:shadow-sm">Next</button>
          <button onClick={handleFinish} className="ml-auto px-4 py-2 rounded-md bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-semibold">Submit</button>
        </div>
      </div>
    </div>
  )
}


