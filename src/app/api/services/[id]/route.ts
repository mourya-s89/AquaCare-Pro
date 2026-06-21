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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, technicianNotes, technicianId, scheduledDate } = body;

    const schedule = await prisma.serviceSchedule.findUnique({
      where: { id }
    });

    if (!schedule) {
      return NextResponse.json({ error: 'Service schedule not found' }, { status: 404 });
    }

    // Authorization checks:
    // Admin can update anything.
    // Technician can only update if assigned to them.
    if (session.role === 'TECHNICIAN' && schedule.technicianId !== session.userId) {
      return NextResponse.json({ error: 'Unauthorized. You are not assigned to this service' }, { status: 403 });
    }

    let updatedData: any = {};
    if (status) updatedData.status = status;
    if (technicianNotes !== undefined) updatedData.technicianNotes = technicianNotes;
    if (technicianId && session.role === 'ADMIN') updatedData.technicianId = technicianId;
    if (scheduledDate && session.role === 'ADMIN') updatedData.scheduledDate = new Date(scheduledDate);

    const updatedSchedule = await prisma.serviceSchedule.update({
      where: { id },
      data: updatedData,
      include: {
        warranty: true
      }
    });

    // If this was an INSTALLATION and it was marked COMPLETED,
    // transition Order and Enquiry to INSTALLATION_COMPLETED
    if (schedule.type === 'INSTALLATION' && status === 'COMPLETED' && updatedSchedule.warranty) {
      const warranty = updatedSchedule.warranty;
      
      // Update Order
      await prisma.order.update({
        where: { id: warranty.orderId },
        data: { status: 'INSTALLATION_COMPLETED' }
      });

      // Find Enquiry and update it
      const order = await prisma.order.findUnique({
        where: { id: warranty.orderId }
      });

      if (order && order.enquiryId) {
        await prisma.enquiry.update({
          where: { id: order.enquiryId },
          data: { status: 'INSTALLATION_COMPLETED' }
        });
      }
    }

    return NextResponse.json({ success: true, service: updatedSchedule });
  } catch (error: any) {
    console.error('Update service schedule error:', error);
    return NextResponse.json({ error: 'Failed to update schedule: ' + error.message }, { status: 500 });
  }
}
