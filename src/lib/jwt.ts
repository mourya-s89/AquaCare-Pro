import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'aquacare-pro-super-secret-token-key-2026';

export interface TokenPayload {
  userId: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'TECHNICIAN';
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}
