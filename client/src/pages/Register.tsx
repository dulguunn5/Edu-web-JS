import React, { useState } from 'react'
import { api, setToken } from '../api'
import { useNavigate } from 'react-router-dom'

export default function Register() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>('')
  const navigate = useNavigate()
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const res = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ email, name, password }) })
      setToken(res.token); navigate('/')
    } catch (e: any) { setError(e.message) }
  }
  return (
    <form onSubmit={submit} style={{maxWidth:360, margin:'40px auto', display:'grid', gap:8}}>
      <h2>Register</h2>
      {error && <div style={{color:'red'}}>{error}</div>}
      <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button>Create account</button>
    </form>
  )
}
