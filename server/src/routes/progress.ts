import { Router } from 'express'
import { prisma } from '../db'

const r = Router()

r.post('/progress/lectures/:lectureId', async (req, res) => {
  const userId = (req as any).userId as number
  const lectureId = Number(req.params.lectureId)
  const { completed, positionSeconds } = req.body ?? {}

  // Ensure user is enrolled in the course that this lecture belongs to
  const lec = await prisma.lecture.findUnique({ where: { id: lectureId }, include: { section: { include: { course: true } } } })
  if (!lec) return res.status(404).json({ error: 'Lecture not found' })
  const enrolled = await prisma.enrollment.findFirst({ where: { userId, courseId: lec.section.courseId } })
  if (!enrolled) return res.status(403).json({ error: 'Not enrolled' })

  const prog = await prisma.progress.upsert({
    where: { userId_lectureId: { userId, lectureId } },
    create: { userId, lectureId, lastPosition: positionSeconds || null, completedAt: completed ? new Date() : null },
    update: { lastPosition: positionSeconds || null, completedAt: completed ? new Date() : null }
  })
  res.json({ progress: prog })
})

export default r
