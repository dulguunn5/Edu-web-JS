import { Router } from 'express'
import { prisma } from '../db'

const r = Router()

r.get('/me', async (req, res) => {
  const userId = (req as any).userId as number
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, role: true } })
  res.json({ user })
})

r.get('/me/enrollments', async (req, res) => {
  const userId = (req as any).userId as number
  const items = await prisma.enrollment.findMany({ where: { userId }, include: { course: true } })
  res.json({ items })
})

r.get('/me/orders', async (req, res) => {
  const userId = (req as any).userId as number
  const orders = await prisma.order.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, include: { items: { include: { course: true } } } })
  res.json({ orders })
})

export default r
