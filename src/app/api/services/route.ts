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

// GET service schedules based on role
export async function GET() {
  try {
    const session = await getUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.role === 'ADMIN') {
      const services = await prisma.serviceSchedule.findMany({
        include: {
          technician: { select: { name: true, phone: true } },
          warranty: {
            include: {
              product: true
            }
          }
        },
        orderBy: { scheduledDate: 'asc' }
      });

      // Fetch customer names dynamically to populate calendar & lists
      const enrichedServices = await Promise.all(
        services.map(async (s) => {
          let customer = null;
          if (s.warranty) {
            customer = await prisma.user.findUnique({
              where: { id: s.warranty.userId },
              select: { name: true, phone: true, email: true }
            });
          }
          return { ...s, customer };
        })
      );

      return NextResponse.json({ success: true, services: enrichedServices });
    } else if (session.role === 'TECHNICIAN') {
      // Find assigned services
      const services = await prisma.serviceSchedule.findMany({
        where: { technicianId: session.userId },
        include: {
          warranty: {
            include: {
              product: true
            }
          }
        },
        orderBy: { scheduledDate: 'asc' }
      });

      // Enrich with customer details
      const enrichedServices = await Promise.all(
        services.map(async (s) => {
          let customer = null;
          if (s.warranty) {
            customer = await prisma.user.findUnique({
              where: { id: s.warranty.userId },
              select: { name: true, phone: true, email: true }
            });
          }
          return { ...s, customer };
        })
      );

      return NextResponse.json({ success: true, services: enrichedServices });
    } else {
      // Customer views their own service schedules
      const warranties = await prisma.warranty.findMany({
        where: { userId: session.userId },
        select: { id: true }
      });

      const warrantyIds = warranties.map((w) => w.id);

      const services = await prisma.serviceSchedule.findMany({
        where: {
          warrantyId: { in: warrantyIds }
        },
        include: {
          technician: { select: { name: true } },
          warranty: {
            include: { product: true }
          }
        },
        orderBy: { scheduledDate: 'asc' }
      });

      return NextResponse.json({ success: true, services });
    }
  } catch (error) {
    console.error('Fetch service schedules error:', error);
    return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 });
  }
}

// POST create manual schedule (Admin only)
export async function POST(request: Request) {
  try {
    const session = await getUserSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { warrantyId, serviceNo, type, scheduledDate, technicianId, status } = body;

    if (!type || !scheduledDate) {
      return NextResponse.json({ error: 'Type and scheduledDate are required' }, { status: 400 });
    }

    const service = await prisma.serviceSchedule.create({
      data: {
        warrantyId: warrantyId || null,
        serviceNo: serviceNo ? parseInt(serviceNo) : null,
        type: type || 'MAINTENANCE',
        scheduledDate: new Date(scheduledDate),
        status: status || 'PENDING',
        technicianId: technicianId || null
      }
    });

    return NextResponse.json({ success: true, service });
  } catch (error: any) {
    console.error('Create service schedule error:', error);
    return NextResponse.json({ error: 'Failed to create schedule: ' + error.message }, { status: 500 });
  }
}
