import { Router } from 'express'
import { prisma } from '../db'

const r = Router()

// List/paginate courses
r.get('/courses', async (req, res) => {
  const { q, category, level, sort = 'new', page = '1', pageSize = '12' } = req.query as Record<string, string>
  const skip = (Number(page) - 1) * Number(pageSize)
  const where: any = { isPublished: true }
  if (q) where.OR = [
    { title: { contains: q, mode: 'insensitive' } },
    { subtitle: { contains: q, mode: 'insensitive' } },
    { description: { contains: q, mode: 'insensitive' } }
  ]
  if (category) where.category = category
  if (level) where.level = level
  const orderBy = sort === 'price' ? { priceCents: 'asc' } :
                  sort === 'rating' ? { avgRating: 'desc' } :
                  { createdAt: 'desc' }
  const [items, total] = await Promise.all([
    prisma.course.findMany({ where, orderBy, skip, take: Number(pageSize), select: {
      id: true, title: true, subtitle: true, priceCents: true, thumbnailUrl: true, avgRating: true, ratingCount: true, slug: true,
      instructor: { select: { id: true, name: true } }
    }}),
    prisma.course.count({ where })
  ])
  res.json({ items, total, page: Number(page), pageSize: Number(pageSize) })
})

// Course detail (public; content requires enrollment)
r.get('/courses/:slugOrId', async (req, res) => {
  const key = req.params.slugOrId
  const where = isNaN(Number(key)) ? { slug: key } : { id: Number(key) }
  const course = await prisma.course.findFirst({ where: { ...where, isPublished: true }, include: {
    instructor: { select: { id: true, name: true } },
    sections: { include: { lectures: true }, orderBy: { index: 'asc' } },
    reviews: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 10 }
  }})
  if (!course) return res.status(404).json({ error: 'Course not found' })
  res.json({ course })
})

export default r
