import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { verifyToken } from '@/lib/jwt';

async function getUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

// GET warranties
// Can accept `code` query param for public QR verification lookup
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    // 1. If public verification lookup
    if (code) {
      const warranty = await prisma.warranty.findUnique({
        where: { verificationCode: code.trim() },
        include: {
          product: true,
          order: true,
          services: {
            orderBy: { scheduledDate: 'asc' },
            include: { technician: { select: { name: true, phone: true } } }
          }
        }
      });

      if (!warranty) {
        return NextResponse.json({ error: 'Warranty not found' }, { status: 404 });
      }

      // Fetch customer details privately but strip sensitive info
      const customer = await prisma.user.findUnique({
        where: { id: warranty.userId },
        select: { name: true, phone: true, email: true }
      });

      return NextResponse.json({
        success: true,
        warranty: {
          ...warranty,
          customer
        }
      });
    }

    // 2. Otherwise require authentication
    const session = await getUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.role === 'ADMIN') {
      const warranties = await prisma.warranty.findMany({
        include: {
          product: true,
          services: true
        },
        orderBy: { createdAt: 'desc' }
      });

      // Get user names and emails for each warranty
      const enrichedWarranties = await Promise.all(
        warranties.map(async (w) => {
          const user = await prisma.user.findUnique({
            where: { id: w.userId },
            select: { name: true, email: true }
          });
          return { ...w, customer: user };
        })
      );

      return NextResponse.json({ success: true, warranties: enrichedWarranties });
    } else {
      const warranties = await prisma.warranty.findMany({
        where: { userId: session.userId },
        include: {
          product: true,
          services: {
            orderBy: { scheduledDate: 'asc' }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json({ success: true, warranties });
    }
  } catch (error) {
    console.error('Fetch warranties error:', error);
    return NextResponse.json({ error: 'Failed to fetch warranties' }, { status: 500 });
  }
}
