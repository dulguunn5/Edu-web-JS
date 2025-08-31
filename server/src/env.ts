import 'dotenv/config'

export const PORT = Number(process.env.PORT || 4000)
export const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'
export const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads'
export const PAYMENTS_PROVIDER = (process.env.PAYMENTS_PROVIDER || 'mock').toLowerCase()
export const STRIPE_SECRET = process.env.STRIPE_SECRET || ''
