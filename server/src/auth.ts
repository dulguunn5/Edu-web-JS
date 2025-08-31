import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from './env'

export type Role = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'
export type JWTPayload = { userId: number; role: Role }

export function signToken(userId: number, role: Role) {
  return jwt.sign({ userId, role } as JWTPayload, JWT_SECRET, { expiresIn: '7d' })
}

export function auth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' })
  const token = h.slice(7)
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JWTPayload
    ;(req as any).userId = payload.userId
    ;(req as any).role = payload.role
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = (req as any).role as Role | undefined
    if (!role || !roles.includes(role)) return res.status(403).json({ error: 'Forbidden' })
    next()
  }
}
