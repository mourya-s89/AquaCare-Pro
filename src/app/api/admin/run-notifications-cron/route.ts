import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { verifyToken } from '@/lib/jwt';
import { sendCustomerNotification } from '@/lib/notificationService';
import { notificationTemplates } from '@/lib/notificationTemplates';

// Helper to check admin authorization
async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return false;
  const decoded = verifyToken(token);
  return decoded?.role === 'ADMIN';
}

export async function POST() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const logs: string[] = [];
    let warrantyAlertsSent = 0;
    let serviceAlertsSent = 0;

    // 1. SCAN FOR EXPIRING WARRANTIES (Ends within next 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const now = new Date();

    const activeWarranties = await prisma.warranty.findMany({
      where: {
        status: 'ACTIVE',
        endDate: {
          gte: now,
          lte: thirtyDaysFromNow
        }
      },
      include: {
        product: true,
        order: {
          include: {
            user: true
          }
        }
      }
    });

    for (const warranty of activeWarranties) {
      const customer = warranty.order?.user;
      if (!customer) continue;

      // Check if alert already logged recently (within last 30 days)
      const existingAlert = await prisma.notification.findFirst({
        where: {
          userId: customer.id,
          type: 'WARRANTY',
          title: 'Warranty Expiry Alert'
        }
      });

      if (!existingAlert) {
        const formattedEnd = new Date(warranty.endDate).toLocaleDateString();
        const templates = notificationTemplates.WARRANTY_EXPIRING(
          customer.name,
          warranty.product.name,
          formattedEnd,
          warranty.verificationCode
        );

        await sendCustomerNotification(
          customer.id,
          'WARRANTY',
          templates.title,
          templates.message,
          { warrantyId: warranty.id }
        );

        // Also add an Activity Log
        await prisma.activityLog.create({
          data: {
            userId: customer.id,
            action: 'NOTIFICATION_SENT',
            details: `Auto WhatsApp Warranty Expiry reminder sent to ${customer.name} for code: ${warranty.verificationCode}`
          }
        });

        logs.push(`Warranty Expiry Alert generated for customer ${customer.name} (Code: ${warranty.verificationCode})`);
        warrantyAlertsSent++;
      }
    }

    // 2. SCAN FOR UPCOMING PENDING SERVICES (Scheduled in next 3 days)
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const upcomingServices = await prisma.serviceSchedule.findMany({
      where: {
        status: 'PENDING',
        scheduledDate: {
          gte: now,
          lte: threeDaysFromNow
        }
      },
      include: {
        technician: true,
        warranty: {
          include: {
            product: true,
            order: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    for (const schedule of upcomingServices) {
      const customer = schedule.warranty?.order?.user;
      if (!customer) continue;

      // Check if alert already logged for this schedule
      const existingAlert = await prisma.notification.findFirst({
        where: {
          userId: customer.id,
          type: schedule.type === 'INSTALLATION' ? 'INSTALLATION' : 'AMC',
          message: {
            contains: `service no. ${schedule.serviceNo || 'Installation'}`
          }
        }
      });

      if (!existingAlert) {
        const serviceType = schedule.type === 'INSTALLATION' ? 'Installation' : `Maintenance Service No. ${schedule.serviceNo}`;
        const formattedDate = new Date(schedule.scheduledDate).toLocaleDateString();
        const techName = schedule.technician?.name || 'John';
        const templates = notificationTemplates.AMC_REMINDER(
          customer.name,
          serviceType,
          formattedDate,
          techName
        );

        await sendCustomerNotification(
          customer.id,
          'AMC',
          templates.title,
          templates.message,
          { scheduleId: schedule.id }
        );

        // Log system activity
        await prisma.activityLog.create({
          data: {
            userId: customer.id,
            action: 'NOTIFICATION_SENT',
            details: `Auto WhatsApp Service Reminder sent to ${customer.name} for ${serviceType}`
          }
        });

        logs.push(`Upcoming Service Alert generated for customer ${customer.name} for schedule ID ${schedule.id}`);
        serviceAlertsSent++;
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        warrantyAlertsSent,
        serviceAlertsSent,
      },
      logs
    });
  } catch (error: any) {
    console.error('Cron Simulation error:', error);
    return NextResponse.json({ error: 'Failed to run notifications cron simulation: ' + error.message }, { status: 500 });
  }
}
