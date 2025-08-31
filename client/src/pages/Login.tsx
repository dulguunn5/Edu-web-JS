import React, { useState } from 'react'
import { api, setToken } from '../api'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>('')
  const navigate = useNavigate()
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      setToken(res.token); navigate('/')
    } catch (e: any) { setError(e.message) }
  }
  return (
    <form onSubmit={submit} style={{maxWidth:360, margin:'40px auto', display:'grid', gap:8}}>
      <h2>Login</h2>
      {error && <div style={{color:'red'}}>{error}</div>}
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button>Login</button>
      <div>Try student@example.com / password123</div>
    </form>
  )
}
