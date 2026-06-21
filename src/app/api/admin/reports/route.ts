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

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // 1. Fetch counts
    const totalProducts = await prisma.product.count();
    const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
    const totalTechnicians = await prisma.user.count({ where: { role: 'TECHNICIAN' } });
    const totalEnquiries = await prisma.enquiry.count();
    const newEnquiries = await prisma.enquiry.count({ where: { status: 'ENQUIRY_RECEIVED' } });
    const activeWarranties = await prisma.warranty.count({ where: { status: 'ACTIVE' } });

    // Expiring warranties: ends within next 30 days
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const expiringWarranties = await prisma.warranty.count({
      where: {
        status: 'ACTIVE',
        endDate: {
          gte: new Date(),
          lte: thirtyDaysFromNow
        }
      }
    });

    const activeRequests = await prisma.serviceRequest.count({
      where: { status: { in: ['OPEN', 'ASSIGNED', 'IN_PROGRESS'] } }
    });

    // 2. Fetch Recent Activity Feed
    const recentLogs = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: { select: { name: true, email: true } }
      }
    });

    // 3. Product Performance Breakdown
    const products = await prisma.product.findMany();
    const enquiries = await prisma.enquiry.findMany();

    const productPerformance = products.map((prod) => {
      // Count matches in enquiries
      let count = 0;
      let revenue = 0;
      enquiries.forEach((enq) => {
        const itemArray = enq.products as any[];
        itemArray.forEach((item) => {
          if (item.id === prod.id) {
            count += item.quantity || 1;
            revenue += (item.price || prod.price) * (item.quantity || 1);
          }
        });
      });
      return {
        id: prod.id,
        name: prod.name,
        category: prod.category,
        enquiryCount: count,
        totalRevenue: revenue
      };
    });

    // 4. Monthly Enquiry statistics (Last 6 Months)
    const monthlyEnquiries = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthLabel = targetDate.toLocaleString('default', { month: 'short', year: '2-digit' });

      const count = await prisma.enquiry.count({
        where: {
          createdAt: {
            gte: targetDate,
            lt: nextMonth
          }
        }
      });

      const value = await prisma.enquiry.findMany({
        where: {
          createdAt: {
            gte: targetDate,
            lt: nextMonth
          }
        },
        select: { totalAmount: true }
      });

      const revenueSum = value.reduce((sum, item) => sum + item.totalAmount, 0);

      monthlyEnquiries.push({
        month: monthLabel,
        count,
        revenue: revenueSum
      });
    }

    // 5. Category distribution
    const categories = ['RO Purifiers', 'UV Purifiers', 'UF Purifiers', 'Commercial Purifiers'];
    const categoryDistribution = await Promise.all(
      categories.map(async (cat) => {
        const count = await prisma.product.count({ where: { category: cat } });
        const warrantyCount = await prisma.warranty.count({
          where: {
            product: { category: cat }
          }
        });
        return { name: cat, products: count, activeWarranties: warrantyCount };
      })
    );

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts,
        totalCustomers,
        totalTechnicians,
        totalEnquiries,
        newEnquiries,
        activeWarranties,
        expiringWarranties,
        activeRequests
      },
      productPerformance,
      monthlyEnquiries,
      categoryDistribution,
      recentLogs
    });

  } catch (error: any) {
    console.error('Fetch reports error:', error);
    return NextResponse.json({ error: 'Failed to generate metrics report: ' + error.message }, { status: 500 });
  }
}
