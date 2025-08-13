import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiGet } from '../api'

export default function ResultPage() {
  const { attemptId } = useParams()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    apiGet(`/api/attempts/${attemptId}/result/`).then(setResult).catch(e => setError(e.message))
  }, [attemptId])
  if (error) return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="relative max-w-3xl mx-auto px-6 py-10 text-red-600">{error}</div>
    </div>
  )
  if (!result) return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="relative max-w-3xl mx-auto px-6 py-10">Loading result...</div>
    </div>
  )
  return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br from-fuchsia-400/30 to-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-tr from-indigo-400/30 to-fuchsia-400/20 blur-3xl" />
      <div className="relative max-w-3xl mx-auto px-6 py-10">
        <div className="bg-white/80 backdrop-blur rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">Your Result</h2>
          <p className="mt-2 text-gray-700">Score: <span className="font-semibold">{result.score}</span> / {result.total_points}</p>
          <Link to="/" className="inline-block mt-6 px-4 py-2 rounded-md border border-gray-200 text-gray-700 hover:bg-white hover:shadow-sm">Back to exams</Link>
        </div>
      </div>
    </div>
  )
}


