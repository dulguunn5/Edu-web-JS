import { prisma } from './db'
import bcrypt from 'bcryptjs'
import slugify from 'slugify'

async function main() {
  // Clear tables (order is important because of FKs)
  await prisma.progress.deleteMany()
  await prisma.review.deleteMany()
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.enrollment.deleteMany()
  await prisma.lecture.deleteMany()
  await prisma.section.deleteMany()
  await prisma.course.deleteMany()
  await prisma.user.deleteMany()

  const pass = await bcrypt.hash('password123', 10)

  const student = await prisma.user.create({
    data: { email: 'student@example.com', name: 'Student', passwordHash: pass, role: 'STUDENT' }
  })
  const instructor = await prisma.user.create({
    data: { email: 'instructor@example.com', name: 'Instructor', passwordHash: pass, role: 'INSTRUCTOR' }
  })
  await prisma.user.create({
    data: { email: 'admin@example.com', name: 'Admin', passwordHash: pass, role: 'ADMIN' }
  })

  const mkCourse = async (title: string, price: number) => {
    const slug = slugify(title, { lower: true, strict: true }) + '-' + Math.floor(Math.random() * 10000)
    const c = await prisma.course.create({
      data: {
        title,
        subtitle: 'Learn fast',
        description: 'Sample course',
        slug,
        priceCents: price,
        language: 'en',
        level: 'beginner',
        category: 'development',
        instructorId: instructor.id,
        isPublished: true
      }
    })
    const s1 = await prisma.section.create({ data: { title: 'Introduction', index: 0, courseId: c.id } })
    const s2 = await prisma.section.create({ data: { title: 'Deep Dive', index: 1, courseId: c.id } })
    await prisma.lecture.create({ data: { title: 'Welcome', index: 0, sectionId: s1.id, content: 'Welcome to the course!', isPreview: true, durationSeconds: 120 } })
    await prisma.lecture.create({ data: { title: 'Setup', index: 1, sectionId: s1.id, content: 'Install tools.' } })
    await prisma.lecture.create({ data: { title: 'Core Concepts', index: 0, sectionId: s2.id, content: "Let's learn core concepts." } })
    return c
  }

  const c1 = await mkCourse('TypeScript for Beginners', 49900)
  await mkCourse('Node.js Mastery', 79900)

  await prisma.enrollment.create({ data: { userId: student.id, courseId: c1.id } })

  console.log('Seeded users & courses')
}

main().finally(() => prisma.$disconnect())
