import express from 'express'
import cors from 'cors'
import path from 'path'
import fs from 'fs'
import swaggerUi from 'swagger-ui-express'
import { CORS_ORIGIN, PORT, UPLOAD_DIR } from './env'
import { auth } from './auth'
import { prisma } from './db'

// Routers
import authRouter from './routes/auth'
import publicRouter from './routes/public'
import instructorRouter from './routes/instructor'
import cartRouter from './routes/cart'
import checkoutRouter from './routes/checkout'
import meRouter from './routes/me'
import progressRouter from './routes/progress'
import reviewsRouter from './routes/reviews'
import uploadsRouter from './routes/uploads'

const app = express()
app.use(cors({ origin: CORS_ORIGIN, credentials: true }))
app.use(express.json())

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })
app.use('/uploads', express.static(path.resolve(UPLOAD_DIR)))

// Swagger (minimal static spec)
const openapi = {
  openapi: "3.0.0",
  info: { title: "Edu Platform API", version: "0.1.0" },
  servers: [{ url: "http://localhost:" + PORT }],
  paths: {
    "/api/auth/register": { post: { summary: "Register" } },
    "/api/auth/login": { post: { summary: "Login" } },
    "/api/courses": { get: { summary: "List courses" } },
    "/api/courses/{id}": { get: { summary: "Course detail" } }
  }
}
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))

// Health
app.get('/api/health', async (_req, res) => {
  const users = await prisma.user.count()
  res.json({ ok: true, users })
})

// Mount routers
app.use('/api/auth', authRouter)
app.use('/api', publicRouter) // /courses, /search etc
app.use('/api/instructor', auth, instructorRouter)
app.use('/api', auth, cartRouter)
app.use('/api', auth, checkoutRouter)
app.use('/api', auth, meRouter)
app.use('/api', auth, progressRouter)
app.use('/api', auth, reviewsRouter)
app.use('/api', auth, uploadsRouter)

// Error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err)
  res.status(500).json({ error: 'Internal Server Error' })
})

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT} (docs: /docs)`))
