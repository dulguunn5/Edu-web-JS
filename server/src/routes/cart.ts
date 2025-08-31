import { Router } from 'express'
import { prisma } from '../db'

const r = Router()

function cents(n: any) { return Number(n) || 0 }

// Use pending order as cart
r.get('/cart', async (req, res) => {
  const userId = (req as any).userId as number
  let order = await prisma.order.findFirst({ where: { userId, status: 'PENDING' }, include: { items: { include: { course: true } } } })
  if (!order) {
    order = await prisma.order.create({ data: { userId, totalCents: 0, status: 'PENDING', provider: 'mock' } })
  }
  res.json({ order })
})

r.post('/cart/items', async (req, res) => {
  const userId = (req as any).userId as number
  const { courseId } = req.body ?? {}
  const course = await prisma.course.findUnique({ where: { id: Number(courseId) } })
  if (!course || !course.isPublished) return res.status(404).json({ error: 'Course not purchasable' })
  let order = await prisma.order.findFirst({ where: { userId, status: 'PENDING' }, include: { items: true } })
  if (!order) order = await prisma.order.create({ data: { userId, totalCents: 0, status: 'PENDING', provider: 'mock' } })
  const exists = order.items.find(i => i.courseId === course.id)
  if (exists) return res.json({ order })
  await prisma.orderItem.create({ data: { orderId: order.id, courseId: course.id, priceCents: course.priceCents } })
  const items = await prisma.orderItem.findMany({ where: { orderId: order.id } })
  const total = items.reduce((s, i) => s + cents(i.priceCents), 0)
  const updated = await prisma.order.update({ where: { id: order.id }, data: { totalCents: total } , include: { items: { include: { course: true } } } })
  res.json({ order: updated })
})

r.delete('/cart/items/:courseId', async (req, res) => {
  const userId = (req as any).userId as number
  const courseId = Number(req.params.courseId)
  const order = await prisma.order.findFirst({ where: { userId, status: 'PENDING' } })
  if (!order) return res.status(404).json({ error: 'No cart' })
  await prisma.orderItem.deleteMany({ where: { orderId: order.id, courseId } })
  const items = await prisma.orderItem.findMany({ where: { orderId: order.id } })
  const total = items.reduce((s, i) => s + cents(i.priceCents), 0)
  const updated = await prisma.order.update({ where: { id: order.id }, data: { totalCents: total }, include: { items: { include: { course: true } } } })
  res.json({ order: updated })
})

export default r
