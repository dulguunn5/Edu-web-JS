import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import { UPLOAD_DIR } from '../env'
import { prisma } from '../db'

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random()*1e9) + path.extname(file.originalname))
})
const upload = multer({ storage })

const r = Router()

// Upload course thumbnail
r.post('/courses/:id/thumbnail', upload.single('file'), async (req, res) => {
  const id = Number(req.params.id)
  if (!req.file) return res.status(400).json({ error: 'No file' })
  const url = `/uploads/${req.file.filename}`
  const updated = await prisma.course.update({ where: { id }, data: { thumbnailUrl: url } })
  res.json({ course: updated })
})

export default r
