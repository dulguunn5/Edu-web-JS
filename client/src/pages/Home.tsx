import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { Link } from 'react-router-dom'

export default function Home() {
  const [items, setItems] = useState<any[]>([])
  useEffect(()=>{ (async()=>{
    const res = await api('/api/courses')
    setItems(res.items || [])
  })() }, [])
  return (
    <div>
      <h1>Courses</h1>
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px,1fr))', gap:16}}>
        {items.map((c)=> (
          <Link key={c.id} to={`/course/${c.slug}`} style={{border:'1px solid #eee', padding:12, borderRadius:8, textDecoration:'none', color:'inherit'}}>
            {c.thumbnailUrl ? <img src={c.thumbnailUrl} style={{width:'100%', height:120, objectFit:'cover', borderRadius:8}}/> : <div style={{height:120, background:'#f5f5f5', borderRadius:8}}/>}
            <div style={{marginTop:8, fontWeight:600}}>{c.title}</div>
            <div style={{fontSize:12, color:'#777'}}>{(c.priceCents/100).toFixed(2)} ₮</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
