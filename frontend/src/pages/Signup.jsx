import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiPost } from '../api'

export default function SignupPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSignup(e) {
    e.preventDefault()
    setError('')
    try {
      await apiPost('/api/auth/signup/', { username, password })
      const data = await apiPost('/api/auth/token/', { username, password })
      localStorage.setItem('accessToken', data.access)
      localStorage.setItem('refreshToken', data.refresh)
      window.dispatchEvent(new Event('auth-changed'))
      navigate('/')
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="min-h-[calc(100vh-72px)] relative overflow-hidden bg-gradient-to-br from-fuchsia-100 via-white to-indigo-100">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br from-fuchsia-400/30 to-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-tr from-indigo-400/30 to-fuchsia-400/20 blur-3xl" />

      <div className="relative max-w-2xl mx-auto px-6 py-16">
        <div className="rounded-3xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 p-[2px] shadow-2xl">
          <div className="rounded-3xl bg-white/80 backdrop-blur-xl p-8">
            <div className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-indigo-500 text-white font-bold shadow-lg">LM</div>
            <h2 className="text-3xl font-extrabold bg-gradient-to-r from-fuchsia-600 to-indigo-600 bg-clip-text text-transparent text-center">Create account</h2>
            <p className="text-gray-500 mt-1 text-center">Sign up to start your exams</p>
            {error && <div className="mt-4 text-sm text-red-600 text-center">{error}</div>}
            <form onSubmit={handleSignup} className="mt-6 space-y-4 max-w-sm mx-auto w-full">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Username</label>
                <input className="w-full rounded-xl border-gray-200 bg-white/60 focus:border-fuchsia-500 focus:ring-fuchsia-500" value={username} onChange={e=>setUsername(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Password</label>
                <input type="password" className="w-full rounded-xl border-gray-200 bg-white/60 focus:border-fuchsia-500 focus:ring-fuchsia-500" value={password} onChange={e=>setPassword(e.target.value)} />
              </div>
              <button className="w-full py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-semibold shadow-lg shadow-fuchsia-300/30 hover:opacity-95">Create account</button>
            </form>
            <div className="mt-5 text-sm text-gray-600 text-center">Already have an account? <Link to="/login" className="text-fuchsia-600 hover:underline">Sign in</Link></div>
          </div>
        </div>
      </div>
    </div>
  )
}


