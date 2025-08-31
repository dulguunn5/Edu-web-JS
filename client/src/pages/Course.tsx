import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { useParams } from 'react-router-dom'

export default function Course() {
  const { slug } = useParams()
  const [course, setCourse] = useState<any>(null)
  const [msg, setMsg] = useState<string>('')
  useEffect(()=>{ (async()=>{
    const res = await api('/api/courses/' + slug)
    setCourse(res.course)
  })() }, [slug])

  async function addToCart() {
    try {
      await api('/api/cart/items', { method: 'POST', body: JSON.stringify({ courseId: course.id }) })
      setMsg('Added to cart.')
    } catch (e: any) { setMsg(e.message) }
  }

  if (!course) return <div>Loading…</div>
  return (
    <div>
      <h1>{course.title}</h1>
      <p>{course.subtitle}</p>
      <button onClick={addToCart}>Add to cart</button>
      {msg && <div style={{marginTop:8}}>{msg}</div>}
      <h3 style={{marginTop:24}}>Curriculum</h3>
      {course.sections.map((s: any)=>(
        <div key={s.id} style={{marginBottom:12}}>
          <b>{s.title}</b>
          <ul>
            {s.lectures.map((l: any)=>(<li key={l.id}>{l.title} {l.isPreview ? '(preview)' : ''}</li>))}
          </ul>
        </div>
      ))}
    </div>
  )
}
