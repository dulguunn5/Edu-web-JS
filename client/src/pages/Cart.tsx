import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function Cart() {
  const [order, setOrder] = useState<any>(null)
  async function refresh() {
    const res = await api('/api/cart')
    setOrder(res.order)
  }
  useEffect(()=> { refresh() }, [])

  async function removeItem(id: number) {
    await api('/api/cart/items/' + id, { method: 'DELETE' })
    await refresh()
  }

  async function checkout() {
    const res = await api('/api/checkout', { method: 'POST' })
    if (res.provider === 'mock') alert('Paid (mock). You are enrolled.')
    await refresh()
  }

  if (!order) return <div>Loading…</div>
  return (
    <div>
      <h2>Cart</h2>
      {order.items?.length ? (
        <>
          <ul>
            {order.items.map((it: any)=> (
              <li key={it.id}>
                {it.course.title} — {(it.priceCents/100).toFixed(2)} ₮
                <button onClick={()=>removeItem(it.courseId)} style={{marginLeft:8}}>Remove</button>
              </li>
            ))}
          </ul>
          <div style={{marginTop:8}}>Total: {(order.totalCents/100).toFixed(2)} ₮</div>
          <button onClick={checkout} style={{marginTop:8}}>Checkout (mock)</button>
        </>
      ) : <div>Empty cart.</div>}
    </div>
  )
}
