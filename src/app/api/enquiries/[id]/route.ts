import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { verifyToken } from '@/lib/jwt';
import bcrypt from 'bcryptjs';
import { sendCustomerNotification, sendTechnicianNotification } from '@/lib/notificationService';
import { notificationTemplates } from '@/lib/notificationTemplates';

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return false;
  const decoded = verifyToken(token);
  return decoded?.role === 'ADMIN';
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const enquiry = await prisma.enquiry.findUnique({
      where: { id }
    });

    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, enquiry });
  } catch (error) {
    console.error('Fetch enquiry detail error:', error);
    return NextResponse.json({ error: 'Failed to fetch details' }, { status: 500 });
  }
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
    const { status, technicianId, scheduledDate } = body;

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    const enquiry = await prisma.enquiry.findUnique({
      where: { id }
    });

    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    const oldStatus = enquiry.status;

    // Step 1: Update Enquiry Status
    const updatedEnquiry = await prisma.enquiry.update({
      where: { id },
      data: { status }
    });

    // Step 2: Handle Workflow Steps
    let associatedUserId = enquiry.userId;

    // A. If transition is ORDER_CONFIRMED or beyond, verify user exists.
    // If not, automatically provision a CUSTOMER account for them.
    if (
      (status === 'ORDER_CONFIRMED' || 
       status === 'INSTALLATION_SCHEDULED' || 
       status === 'INSTALLATION_COMPLETED' || 
       status === 'WARRANTY_ACTIVATED') && 
      !associatedUserId
    ) {
      let existingUser = await prisma.user.findUnique({
        where: { email: enquiry.email.toLowerCase() }
      });

      if (!existingUser) {
        // Create user with default password (phone number or 'welcome123')
        const salt = await bcrypt.genSalt(10);
        const defaultPassword = await bcrypt.hash('welcome123', salt);
        
        existingUser = await prisma.user.create({
          data: {
            name: enquiry.name,
            email: enquiry.email.toLowerCase(),
            phone: enquiry.phone,
            password: defaultPassword,
            role: 'CUSTOMER'
          }
        });
      }
      associatedUserId = existingUser.id;

      // Link enquiry to this newly linked/created user
      await prisma.enquiry.update({
        where: { id },
        data: { userId: associatedUserId }
      });
    }

    // B. Maintain Order record if confirmed
    if (
      status === 'ORDER_CONFIRMED' || 
      status === 'INSTALLATION_SCHEDULED' || 
      status === 'INSTALLATION_COMPLETED' || 
      status === 'WARRANTY_ACTIVATED'
    ) {
      let order = await prisma.order.findUnique({
        where: { enquiryId: id }
      });

      // Create Order if it doesn't exist
      if (!order && associatedUserId) {
        order = await prisma.order.create({
          data: {
            userId: associatedUserId,
            enquiryId: id,
            totalAmount: enquiry.totalAmount,
            status: status // Use same status mapping
          }
        });

        // Insert Order Items individually to prevent transactions
        const productList = enquiry.products as any[];
        for (const item of productList) {
          await prisma.orderItem.create({
            data: {
              orderId: order.id,
              productId: item.id,
              quantity: parseInt(item.quantity) || 1,
              price: parseFloat(item.price) || 0
            }
          });
        }
      } else if (order) {
        // Synchronize status
        await prisma.order.update({
          where: { id: order.id },
          data: { status: status }
        });
      }
    }

    // C. Handle Warranty and Installation Scheduling
    let warranty = null;
    if (associatedUserId && (status === 'INSTALLATION_SCHEDULED' || status === 'INSTALLATION_COMPLETED' || status === 'WARRANTY_ACTIVATED')) {
      const order = await prisma.order.findUnique({
        where: { enquiryId: id },
        include: { orderItems: true }
      });

      if (order && order.orderItems.length > 0) {
        // Find if warranty already exists
        warranty = await prisma.warranty.findUnique({
          where: { orderId: order.id }
        });

        if (!warranty) {
          const sampleItem = order.orderItems[0];
          const product = await prisma.product.findUnique({
            where: { id: sampleItem.productId }
          });

          const months = product?.warrantyMonths || 12;
          const sDate = new Date();
          const eDate = new Date();
          eDate.setMonth(sDate.getMonth() + months);
          const randomCode = `WAR-${product?.name.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

          warranty = await prisma.warranty.create({
            data: {
              orderId: order.id,
              productId: sampleItem.productId,
              userId: associatedUserId,
              status: 'ACTIVE',
              startDate: sDate,
              endDate: eDate,
              verificationCode: randomCode
            }
          });
        }
      }
    }

    // D. Schedule Installation
    if (status === 'INSTALLATION_SCHEDULED' && warranty && technicianId) {
      // Find if an installation schedule already exists
      const existingInstall = await prisma.serviceSchedule.findFirst({
        where: {
          warrantyId: warranty.id,
          type: 'INSTALLATION'
        }
      });

      if (!existingInstall) {
        const sched = await prisma.serviceSchedule.create({
          data: {
            warrantyId: warranty.id,
            serviceNo: null,
            type: 'INSTALLATION',
            scheduledDate: new Date(scheduledDate || Date.now() + 24 * 60 * 60 * 1000), // Default 1 day ahead
            status: 'PENDING',
            technicianId: technicianId
          },
          include: {
            technician: true
          }
        });

        // 1. Log Notification for Technician using notificationService
        const techName = sched.technician?.name || 'Technician';
        const techPhone = sched.technician?.phone || 'N/A';
        const formattedDate = new Date(sched.scheduledDate).toLocaleString();

        const techTemplate = notificationTemplates.INSTALLATION_SCHEDULED_TECH(
          enquiry.name,
          enquiry.phone,
          formattedDate,
          `${enquiry.address}, ${enquiry.city}`,
          id
        );

        await sendTechnicianNotification(
          technicianId,
          'INSTALLATION',
          techTemplate.title,
          techTemplate.message,
          { enquiryId: id, scheduleId: sched.id }
        );

        // 2. Log Notification for Customer using notificationService
        const customerId = associatedUserId || enquiry.userId;
        if (customerId) {
          const custTemplate = notificationTemplates.INSTALLATION_SCHEDULED_CUSTOMER(
            enquiry.name,
            formattedDate,
            techName,
            techPhone,
            `${enquiry.address}, ${enquiry.city}`
          );

          await sendCustomerNotification(
            customerId,
            'INSTALLATION',
            custTemplate.title,
            custTemplate.message,
            { enquiryId: id, scheduleId: sched.id }
          );
        }
      }
    }

    // E. Auto-generate maintenance schedules on activation
    if (status === 'WARRANTY_ACTIVATED' && warranty) {
      // Check if maintenance schedules already exist for this warranty
      const existingMaintenance = await prisma.serviceSchedule.findFirst({
        where: {
          warrantyId: warranty.id,
          type: 'MAINTENANCE'
        }
      });

      if (!existingMaintenance) {
        // Automatically generate 3 maintenance service schedules (3, 6, and 9 months)
        const serviceIntervals = [3, 6, 9];
        const sDate = new Date(warranty.startDate);
        for (let i = 0; i < serviceIntervals.length; i++) {
          const scheduleDate = new Date(sDate);
          scheduleDate.setMonth(sDate.getMonth() + serviceIntervals[i]);
          
          await prisma.serviceSchedule.create({
            data: {
              warrantyId: warranty.id,
              serviceNo: i + 1,
              type: 'MAINTENANCE',
              scheduledDate: scheduleDate,
              status: 'PENDING'
            }
          });
        }

        // Create notification for Customer using notificationService
        const customerId = associatedUserId || enquiry.userId;
        if (customerId) {
          const formattedEnd = new Date(warranty.endDate).toLocaleDateString();
          const warrantyTemplate = notificationTemplates.WARRANTY_ACTIVATED(
            enquiry.name,
            warranty.verificationCode,
            formattedEnd
          );

          await sendCustomerNotification(
            customerId,
            'WARRANTY',
            warrantyTemplate.title,
            warrantyTemplate.message,
            { warrantyId: warranty.id, enquiryId: id }
          );
        }
      }
    }

    // F. Send Notification on Status Changes (prevent duplicates when status is re-saved)
    if (oldStatus !== status) {
      const customerId = associatedUserId || enquiry.userId;
      
      if (customerId) {
        let templateObj = null;
        let notifType: any = 'ENQUIRY';

        if (status === 'CONTACTED') {
          templateObj = notificationTemplates.CONTACTED(enquiry.name);
          notifType = 'ENQUIRY';
        } else if (status === 'QUOTATION_SENT') {
          templateObj = notificationTemplates.QUOTATION_SENT(enquiry.name, enquiry.totalAmount);
          notifType = 'QUOTATION';
        } else if (status === 'ORDER_CONFIRMED') {
          templateObj = notificationTemplates.ORDER_CONFIRMED(enquiry.name, id, enquiry.totalAmount);
          notifType = 'ORDER';
        } else if (status === 'INSTALLATION_COMPLETED') {
          templateObj = notificationTemplates.INSTALLATION_COMPLETED(enquiry.name);
          notifType = 'INSTALLATION';
        } else if (status === 'REJECTED') {
          templateObj = notificationTemplates.REJECTED(enquiry.name, body.rejectionReason || 'No reason provided');
          notifType = 'SYSTEM';
        }

        if (templateObj) {
          await sendCustomerNotification(
            customerId,
            notifType,
            templateObj.title,
            templateObj.message,
            { enquiryId: id }
          );
        }
      }
    }

    return NextResponse.json({ success: true, enquiry: updatedEnquiry });
  } catch (error: any) {
    console.error('Update enquiry error:', error);
    return NextResponse.json(
      { error: 'Failed to update enquiry status: ' + error.message },
      { status: 500 }
    );
  }
}
