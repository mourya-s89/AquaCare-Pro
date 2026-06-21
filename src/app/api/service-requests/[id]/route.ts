import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { verifyToken } from '@/lib/jwt';

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return false;
  const decoded = verifyToken(token);
  return decoded?.role === 'ADMIN';
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, technicianNotes } = body;

    const requestTicket = await prisma.serviceRequest.findUnique({
      where: { id }
    });

    if (!requestTicket) {
      return NextResponse.json({ error: 'Service request not found' }, { status: 404 });
    }

    let updatedData: any = {};
    if (status) updatedData.status = status;
    if (technicianNotes !== undefined) updatedData.technicianNotes = technicianNotes;

    const updatedTicket = await prisma.serviceRequest.update({
      where: { id },
      data: updatedData
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: 'TICKET_UPDATED',
        details: `Ticket ID ${id} updated to status ${status}`
      }
    });

    return NextResponse.json({ success: true, ticket: updatedTicket });
  } catch (error: any) {
    console.error('Update ticket error:', error);
    return NextResponse.json({ error: 'Failed to update ticket: ' + error.message }, { status: 500 });
  }
}
