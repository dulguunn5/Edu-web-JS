import { Router } from 'express'
import { prisma } from '../db'
import { PAYMENTS_PROVIDER } from '../env'

const r = Router()

// Start checkout (returns either mock confirmation or Stripe session data)
r.post('/checkout', async (req, res) => {
  const userId = (req as any).userId as number
  const order = await prisma.order.findFirst({ where: { userId, status: 'PENDING' }, include: { items: { include: { course: true } } } })
  if (!order || order.items.length === 0) return res.status(400).json({ error: 'Cart is empty' })

  if (PAYMENTS_PROVIDER === 'stripe') {
    // Placeholder: integrate Stripe here if STRIPE_SECRET is set
    // Return a fake session to keep flow unblocked
    return res.json({ provider: 'stripe', sessionId: 'sess_fake', redirectUrl: '/success' })
  }
  // Mock provider: directly mark as PAID & enroll user
  const updated = await prisma.order.update({ where: { id: order.id }, data: { status: 'PAID' } })
  for (const item of order.items) {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId, courseId: item.courseId } },
      create: { userId, courseId: item.courseId },
      update: {}
    })
  }
  return res.json({ provider: 'mock', status: 'PAID', orderId: order.id })
})

export default r
