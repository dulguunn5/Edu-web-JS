import { Router } from 'express'
import slugify from 'slugify'
import { prisma } from '../db'
import { requireRole } from '../auth'

const r = Router()
r.use(requireRole('INSTRUCTOR', 'ADMIN'))

async function ensureOwner(userId: number, courseId: number) {
  const c = await prisma.course.findUnique({ where: { id: courseId } })
  if (!c) throw new Error('NOT_FOUND')
  if (c.instructorId !== userId) throw new Error('FORBIDDEN')
  return c
}

r.post('/courses', async (req, res) => {
  const userId = (req as any).userId as number
  const { title, priceCents = 0, description, subtitle, category, level, language } = req.body ?? {}
  if (!title) return res.status(400).json({ error: 'Title required' })
  const slug = slugify(title, { lower: true, strict: true }) + '-' + Math.floor(Math.random() * 10000)
  const course = await prisma.course.create({
    data: { title, subtitle, description, category, level, language, slug, priceCents: Number(priceCents) || 0, instructorId: userId }
  })
  res.status(201).json({ course })
})

r.put('/courses/:id', async (req, res) => {
  const userId = (req as any).userId as number
  const id = Number(req.params.id)
  try {
    await ensureOwner(userId, id)
  } catch (e: any) {
    return res.status(e.message === 'NOT_FOUND' ? 404 : 403).json({ error: e.message })
  }
  const data = req.body ?? {}
  if (data.priceCents) data.priceCents = Number(data.priceCents)
  const course = await prisma.course.update({ where: { id }, data })
  res.json({ course })
})

r.post('/courses/:id/publish', async (req, res) => {
  const userId = (req as any).userId as number
  const id = Number(req.params.id)
  try {
    await ensureOwner(userId, id)
  } catch (e: any) {
    return res.status(e.message === 'NOT_FOUND' ? 404 : 403).json({ error: e.message })
  }
  const course = await prisma.course.update({ where: { id }, data: { isPublished: true } })
  res.json({ course })
})

r.post('/courses/:id/unpublish', async (req, res) => {
  const userId = (req as any).userId as number
  const id = Number(req.params.id)
  try {
    await ensureOwner(userId, id)
  } catch (e: any) {
    return res.status(e.message === 'NOT_FOUND' ? 404 : 403).json({ error: e.message })
  }
  const course = await prisma.course.update({ where: { id }, data: { isPublished: false } })
  res.json({ course })
})

r.post('/courses/:courseId/sections', async (req, res) => {
  const userId = (req as any).userId as number
  const courseId = Number(req.params.courseId)
  const { title, index = 0 } = req.body ?? {}
  if (!title) return res.status(400).json({ error: 'Title required' })
  try {
    await ensureOwner(userId, courseId)
  } catch (e: any) {
    return res.status(e.message === 'NOT_FOUND' ? 404 : 403).json({ error: e.message })
  }
  const section = await prisma.section.create({ data: { title, index, courseId } })
  res.status(201).json({ section })
})

r.put('/sections/:id', async (req, res) => {
  const userId = (req as any).userId as number
  const id = Number(req.params.id)
  const section = await prisma.section.findUnique({ where: { id }, include: { course: true } })
  if (!section) return res.status(404).json({ error: 'Not found' })
  if (section.course.instructorId !== userId) return res.status(403).json({ error: 'Forbidden' })
  const updated = await prisma.section.update({ where: { id }, data: req.body ?? {} })
  res.json({ section: updated })
})

r.post('/sections/:sectionId/lectures', async (req, res) => {
  const userId = (req as any).userId as number
  const sectionId = Number(req.params.sectionId)
  const section = await prisma.section.findUnique({ where: { id: sectionId }, include: { course: true } })
  if (!section) return res.status(404).json({ error: 'Section not found' })
  if (section.course.instructorId !== userId) return res.status(403).json({ error: 'Forbidden' })
  const { title, index = 0, content, videoUrl, assetUrl, durationSeconds, isPreview = false } = req.body ?? {}
  if (!title) return res.status(400).json({ error: 'Title required' })
  const lecture = await prisma.lecture.create({ data: { title, index, content, videoUrl, assetUrl, durationSeconds, isPreview, sectionId } })
  res.status(201).json({ lecture })
})

r.put('/lectures/:id', async (req, res) => {
  const userId = (req as any).userId as number
  const id = Number(req.params.id)
  const lec = await prisma.lecture.findUnique({ where: { id }, include: { section: { include: { course: true } } } })
  if (!lec) return res.status(404).json({ error: 'Not found' })
  if (lec.section.course.instructorId !== userId) return res.status(403).json({ error: 'Forbidden' })
  const updated = await prisma.lecture.update({ where: { id }, data: req.body ?? {} })
  res.json({ lecture: updated })
})

export default r
