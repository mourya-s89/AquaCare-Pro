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

// GET service requests
export async function GET() {
  try {
    const session = await getUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.role === 'ADMIN') {
      const requests = await prisma.serviceRequest.findMany({
        include: {
          user: { select: { name: true, phone: true, email: true } }
        },
        orderBy: { createdAt: 'desc' }
      });
      return NextResponse.json({ success: true, requests });
    } else {
      const requests = await prisma.serviceRequest.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: 'desc' }
      });
      return NextResponse.json({ success: true, requests });
    }
  } catch (error) {
    console.error('Fetch service requests error:', error);
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }
}

// POST create service request (Customer ticket submission)
export async function POST(request: Request) {
  try {
    const session = await getUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { problemType, description, preferredDate } = body;

    if (!problemType || !description || !preferredDate) {
      return NextResponse.json(
        { error: 'Problem type, description, and preferred date are required' },
        { status: 400 }
      );
    }

    const ticket = await prisma.serviceRequest.create({
      data: {
        userId: session.userId,
        problemType,
        description,
        preferredDate: new Date(preferredDate),
        status: 'OPEN'
      }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId: session.userId,
        action: 'TICKET_CREATED',
        details: `Created maintenance ticket: ${problemType}`
      }
    });

    return NextResponse.json({ success: true, ticket });
  } catch (error: any) {
    console.error('Create service ticket error:', error);
    return NextResponse.json({ error: 'Failed to submit ticket: ' + error.message }, { status: 500 });
  }
}
