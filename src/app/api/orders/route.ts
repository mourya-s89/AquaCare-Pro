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

export async function GET() {
  try {
    const session = await getUserSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isCustomer = session.role === 'CUSTOMER';
    const isAdmin = session.role === 'ADMIN';

    if (!isCustomer && !isAdmin) {
      return NextResponse.json({ success: true, orders: [], enquiries: [] });
    }

    // 1. Fetch Confirmed Orders
    const orders = await prisma.order.findMany({
      where: isAdmin ? {} : { userId: session.userId },
      include: {
        orderItems: {
          include: {
            product: true
          }
        },
        warranty: {
          include: {
            product: true,
            services: {
              where: {
                type: 'INSTALLATION'
              },
              include: {
                technician: {
                  select: {
                    name: true,
                    phone: true,
                    email: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // 2. Fetch Unconfirmed Enquiries (stages: ENQUIRY_RECEIVED, CONTACTED, QUOTATION_SENT, REJECTED)
    // For rejected enquiries, we show them as enquiries too.
    const enquiries = await prisma.enquiry.findMany({
      where: isAdmin
        ? {
            status: {
              in: ['ENQUIRY_RECEIVED', 'CONTACTED', 'QUOTATION_SENT', 'REJECTED']
            }
          }
        : {
            userId: session.userId,
            status: {
              in: ['ENQUIRY_RECEIVED', 'CONTACTED', 'QUOTATION_SENT', 'REJECTED']
            }
          },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({ success: true, orders, enquiries });
  } catch (error: any) {
    console.error('Fetch orders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders: ' + error.message },
      { status: 500 }
    );
  }
}
