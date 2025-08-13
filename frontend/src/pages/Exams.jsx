import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiGet } from '../api'

export default function ExamsPage() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    apiGet('/api/exams/').then(setExams).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [])
  return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br from-fuchsia-400/30 to-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-tr from-indigo-400/30 to-fuchsia-400/20 blur-3xl" />
      <div className="relative max-w-6xl mx-auto px-6 py-10">
        <h2 className="text-3xl font-extrabold bg-gradient-to-r from-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">Available Exams</h2>
        {loading && <div className="mt-4 text-gray-600">Loading...</div>}
        {error && <div className="mt-4 text-red-600">{error}</div>}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map(ex => (
            <Link key={ex.id} to={`/exam/${ex.id}`} className="block rounded-2xl bg-white/80 backdrop-blur border border-gray-200 p-6 shadow-sm hover:shadow transition">
              <div className="text-lg font-semibold text-gray-800">{ex.title}</div>
              <div className="mt-2 text-sm text-gray-600">Duration: {ex.duration_minutes} minutes</div>
              <div className="mt-4 inline-flex items-center gap-2 text-fuchsia-700">Start exam <span>→</span></div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}


