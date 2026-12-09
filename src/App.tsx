import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const TOKEN_KEY = 'security1_token'

type AuthPayload = {
  username: string
  role: string
  exp: number
}

type Credentials = {
  username: string
  password: string
  role?: string
}

function decodeToken(token: string): AuthPayload | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const decoded = JSON.parse(atob(payload.padEnd(payload.length + ((4 - payload.length % 4) % 4), '=')))
    return { username: decoded.sub, role: decoded.Role, exp: decoded.exp }
  } catch {
    return null
  }
}

async function apiRequest(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const text = await response.text()
  if (!response.ok) throw new Error(text || `Request failed (${response.status})`)
  return text
}

function Login() {
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState<Credentials>({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const token = await apiRequest('/user/authenticate', {
        method: 'POST',
        body: JSON.stringify(credentials),
      })
      localStorage.setItem(TOKEN_KEY, token)
      navigate('/rooms')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to sign in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark">S1</div>
        <p className="eyebrow">SECURITY1</p>
        <h1>Welcome back</h1>
        <p className="subtitle">Sign in to manage rooms and access.</p>
        <form onSubmit={submit}>
          <label>
            Username
            <input
              value={credentials.username}
              onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={credentials.password}
              onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="primary" disabled={loading} type="submit">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="switch-link">
          New here? <NavLink to="/register">Create an account</NavLink>
        </p>
      </section>
    </main>
  )
}

function Register() {
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState<Credentials>({ username: '', password: '', role: 'GUEST' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await apiRequest('/user/encodePassword', {
        method: 'POST',
        body: JSON.stringify(credentials),
      })
      navigate('/login')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to create account')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark">S1</div>
        <p className="eyebrow">SECURITY1</p>
        <h1>Create account</h1>
        <p className="subtitle">Register a user for role-based access.</p>
        <form onSubmit={submit}>
          <label>
            Username
            <input
              value={credentials.username}
              onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={credentials.password}
              onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
              autoComplete="new-password"
              required
            />
          </label>
          <label>
            Role
            <select
              value={credentials.role}
              onChange={(event) => setCredentials({ ...credentials, role: event.target.value })}
            >
              <option value="GUEST">Guest</option>
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          {error && <p className="error">{error}</p>}
          <button className="primary" disabled={loading} type="submit">
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>
        <p className="switch-link">
          Already registered? <NavLink to="/login">Sign in</NavLink>
        </p>
      </section>
    </main>
  )
}

function Rooms() {
  const navigate = useNavigate()
  const token = localStorage.getItem(TOKEN_KEY)
  const auth = token ? decodeToken(token) : null
  const [rooms, setRooms] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function loadRooms() {
    setLoading(true)
    setMessage('')
    try {
      setRooms([(await apiRequest('/rooms')).toString()])
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Unable to load rooms')
    } finally {
      setLoading(false)
    }
  }

  async function addRoom() {
    setLoading(true)
    setMessage('')
    try {
      setMessage(await apiRequest('/rooms', { method: 'POST' }))
      await loadRooms()
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Unable to add room')
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    navigate('/login')
  }

  return (
    <main className="dashboard">
      <header>
        <NavLink className="wordmark" to="/rooms"><span>S1</span> Security1</NavLink>
        <div className="profile">
          <span>{auth?.username || 'User'}</span>
          <strong>{auth?.role || 'Unknown'}</strong>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </header>
      <section className="dashboard-content">
        <p className="eyebrow">DASHBOARD</p>
        <h1>Rooms</h1>
        <p className="subtitle">View your accessible rooms and add one when authorized.</p>
        <div className="actions">
          <button className="primary" type="button" onClick={loadRooms} disabled={loading}>
            Load rooms
          </button>
          {auth?.role === 'ADMIN' && (
            <button className="secondary" type="button" onClick={addRoom} disabled={loading}>
              Add room
            </button>
          )}
        </div>
        {message && <p className="status">{message}</p>}
        {rooms.length > 0 && (
          <div className="room-grid">
            {rooms.map((room, index) => (
              <article key={index}>
                <span>ROOM</span>
                <h2>{room}</h2>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function ProtectedRooms() {
  const token = localStorage.getItem(TOKEN_KEY)
  const auth = useMemo(() => token ? decodeToken(token) : null, [token])
  return auth ? <Rooms /> : <Navigate to="/login" replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/rooms" element={<ProtectedRooms />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
