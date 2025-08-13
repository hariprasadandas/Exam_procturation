import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Header() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [isAuthed, setIsAuthed] = useState(!!localStorage.getItem('accessToken'))
  useEffect(() => {
    const onChange = () => setIsAuthed(!!localStorage.getItem('accessToken'))
    window.addEventListener('auth-changed', onChange)
    return () => window.removeEventListener('auth-changed', onChange)
  }, [])
  function logout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    window.dispatchEvent(new Event('auth-changed'))
    navigate('/login')
  }
  const hideOnRoutes = (
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname.startsWith('/exam/') ||
    pathname.startsWith('/result/')
  )
  if (hideOnRoutes) return null
  return (
    <header className="max-w-screen-xl mx-auto px-6 py-4 flex items-center gap-4">
      <Link to="/" className="text-2xl font-extrabold bg-gradient-to-r from-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">Welcome to Exam Portal</Link>
      {isAuthed && (
        <button onClick={logout} className="ml-auto px-4 py-2 rounded-md border border-gray-200 text-gray-700 hover:bg-fuchsia-50 hover:border-fuchsia-300 hover:text-fuchsia-700 hover:shadow-sm">Logout</button>
      )}
    </header>
  )
}


