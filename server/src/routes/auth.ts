import { Router } from 'express'
import { prisma } from '../db'
import bcrypt from 'bcryptjs'
import { signToken, Role } from '../auth'

const r = Router()

r.post('/register', async (req, res) => {
  const { email, password, name, role } = req.body ?? {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) return res.status(409).json({ error: 'Email already in use' })

  const passwordHash = await bcrypt.hash(password, 10)

  const allowed: ReadonlyArray<Role> = ['STUDENT', 'INSTRUCTOR', 'ADMIN'] as const
  const roleVal: Role = allowed.includes(role) ? role : 'STUDENT'

  const user = await prisma.user.create({
    data: { email, name, passwordHash, role: roleVal }
  })

  const token = signToken(user.id, user.role as Role)
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
})

r.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

  const token = signToken(user.id, user.role as Role)
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
})

export default r
