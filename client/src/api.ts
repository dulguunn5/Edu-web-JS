const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export function getToken() { return localStorage.getItem('token') }
export function setToken(t: string) { localStorage.setItem('token', t) }
export async function api(path: string, options: RequestInit = {}) {
  const headers: any = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const t = getToken(); if (t) headers['Authorization'] = `Bearer ${t}`
  const res = await fetch(API_URL + path, { ...options, headers })
  if (!res.ok) throw new Error((await res.json().catch(()=>({}))).error || ('HTTP ' + res.status))
  return res.json().catch(()=> ({}))
}
