import React from 'react'
import { Link, Routes, Route, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Course from './pages/Course'
import Cart from './pages/Cart'
import { getToken, setToken } from './api'

function Nav() {
  const navigate = useNavigate()
  const authed = !!getToken()
  return (
    <nav style={{display:'flex', gap:12, padding:12, borderBottom:'1px solid #eee'}}>
      <Link to="/">Edu</Link>
      <Link to="/cart">Cart</Link>
      <div style={{marginLeft:'auto'}}>
        {authed ? <button onClick={()=>{ setToken(''); localStorage.removeItem('token'); navigate('/')}}>Logout</button> : <>
          <Link to="/login">Login</Link>
          <Link to="/register" style={{marginLeft:8}}>Register</Link>
        </>}
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <div>
      <Nav />
      <div style={{padding:16, maxWidth:900, margin:'0 auto'}}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/course/:slug" element={<Course />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Cart />} />
        </Routes>
      </div>
    </div>
  )
}
