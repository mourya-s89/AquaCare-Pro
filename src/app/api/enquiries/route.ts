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

// POST create a new enquiry (Cart checkout Quote request)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, email, address, city, state, products, totalAmount } = body;

    if (!name || !phone || !email || !address || !city || !state || !products || products.length === 0) {
      return NextResponse.json(
        { error: 'All fields and products are required to submit an enquiry' },
        { status: 400 }
      );
    }

    const session = await getUserSession();

    const enquiry = await prisma.enquiry.create({
      data: {
        name,
        phone,
        email,
        address,
        city,
        state,
        products, // JSON list of items
        totalAmount: parseFloat(totalAmount) || 0,
        status: 'ENQUIRY_RECEIVED',
        userId: session?.userId || null
      }
    });

    // Create Activity Log
    await prisma.activityLog.create({
      data: {
        userId: session?.userId || null,
        action: 'ENQUIRY_CREATED',
        details: `Enquiry received from ${name} for products: ${products.map((p: any) => p.name).join(', ')}`
      }
    });

    return NextResponse.json({ success: true, enquiry });
  } catch (error: any) {
    console.error('Create enquiry error:', error);
    return NextResponse.json(
      { error: 'Failed to create enquiry record' },
      { status: 500 }
    );
  }
}

// GET enquiries (Admin views all, Customer views their own)
export async function GET() {
  try {
    const session = await getUserSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.role === 'ADMIN') {
      const enquiries = await prisma.enquiry.findMany({
        orderBy: { createdAt: 'desc' }
      });
      return NextResponse.json({ success: true, enquiries });
    } else {
      const enquiries = await prisma.enquiry.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: 'desc' }
      });
      return NextResponse.json({ success: true, enquiries });
    }
  } catch (error) {
    console.error('Fetch enquiries error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch enquiries' },
      { status: 500 }
    );
  }
}
