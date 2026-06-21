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
    const { status, extendMonths } = body;

    const warranty = await prisma.warranty.findUnique({
      where: { id }
    });

    if (!warranty) {
      return NextResponse.json({ error: 'Warranty not found' }, { status: 404 });
    }

    let updatedData: any = {};
    if (status) {
      updatedData.status = status;
    }

    if (extendMonths) {
      const currentEndDate = new Date(warranty.endDate);
      currentEndDate.setMonth(currentEndDate.getMonth() + parseInt(extendMonths));
      updatedData.endDate = currentEndDate;
      // Re-activate if expired
      updatedData.status = 'ACTIVE';
    }

    const updatedWarranty = await prisma.warranty.update({
      where: { id },
      data: updatedData,
      include: { product: true }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: 'WARRANTY_UPDATED',
        details: `Warranty ${warranty.verificationCode} updated. Status: ${updatedWarranty.status}, End Date: ${updatedWarranty.endDate.toLocaleDateString()}`
      }
    });

    return NextResponse.json({ success: true, warranty: updatedWarranty });
  } catch (error: any) {
    console.error('Update warranty error:', error);
    return NextResponse.json({ error: 'Failed to update warranty: ' + error.message }, { status: 500 });
  }
}
