import { Router } from 'express'
import { prisma } from '../db'

const r = Router()

r.post('/courses/:courseId/reviews', async (req, res) => {
  const userId = (req as any).userId as number
  const courseId = Number(req.params.courseId)
  const { rating, comment } = req.body ?? {}
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating 1-5 required' })

  const enrolled = await prisma.enrollment.findFirst({ where: { userId, courseId } })
  if (!enrolled) return res.status(403).json({ error: 'Only enrolled students can review' })

  const review = await prisma.review.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId, rating, comment },
    update: { rating, comment }
  })

  // Update aggregates
  const stats = await prisma.review.groupBy({
    by: ['courseId'],
    where: { courseId },
    _avg: { rating: true },
    _count: { rating: true }
  })
  const avg = stats[0]?._avg.rating || 0
  const cnt = stats[0]?._count.rating || 0
  await prisma.course.update({ where: { id: courseId }, data: { avgRating: avg, ratingCount: cnt } })

  res.json({ review })
})

export default r
