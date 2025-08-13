import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiPost } from './api'

function Card({ children }) {
  return (
    <div style={{
      maxWidth: 420,
      margin: '10vh auto',
      padding: 28,
      borderRadius: 16,
      border: '1px solid #e5e7eb',
      boxShadow: '0 10px 25px rgba(0,0,0,0.06)',
      background: 'linear-gradient(180deg, #ffffff 0%, #fafafa 100%)'
    }}>
      {children}
    </div>
  )
}

function TextInput({ type='text', value, onChange, placeholder }) {
  return (
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{
        width:'100%', padding:'12px 14px', borderRadius:10, border:'1px solid #d1d5db', outline:'none',
        background:'#fff', boxSizing:'border-box'
      }} />
  )
}

function Button({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      width:'100%', padding:'12px 14px', borderRadius:10, border:'none', color:'#fff', fontWeight:600,
      background:'linear-gradient(135deg,#2563eb,#7c3aed)', cursor:'pointer'
    }}>{children}</button>
  )
}

export function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleLogin() {
    setError('')
    try {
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
    <Card>
      <h2 style={{margin:'0 0 6px 0'}}>Welcome back</h2>
      <p style={{margin:'0 0 18px 0', color:'#6b7280'}}>Sign in to continue to your exams</p>
      {error && <div style={{color:'#b91c1c', marginBottom:12}}>{error}</div>}
      <div style={{display:'grid', gap:12}}>
        <TextInput value={username} onChange={setUsername} placeholder="Username" />
        <TextInput type="password" value={password} onChange={setPassword} placeholder="Password" />
        <Button onClick={handleLogin}>Sign in</Button>
      </div>
      <div style={{marginTop:12, color:'#6b7280'}}>No account? <Link to="/signup">Create one</Link></div>
    </Card>
  )
}

export function Signup() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSignup() {
    setError('')
    try {
      await apiPost('/api/auth/signup/', { username, password })
      // Immediately login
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
    <Card>
      <h2 style={{margin:'0 0 6px 0'}}>Create account</h2>
      <p style={{margin:'0 0 18px 0', color:'#6b7280'}}>Sign up to start your exams</p>
      {error && <div style={{color:'#b91c1c', marginBottom:12}}>{error}</div>}
      <div style={{display:'grid', gap:12}}>
        <TextInput value={username} onChange={setUsername} placeholder="Username" />
        <TextInput type="password" value={password} onChange={setPassword} placeholder="Password (min 6 chars)" />
        <Button onClick={handleSignup}>Create account</Button>
      </div>
      <div style={{marginTop:12, color:'#6b7280'}}>Already have an account? <Link to="/login">Sign in</Link></div>
    </Card>
  )
}


