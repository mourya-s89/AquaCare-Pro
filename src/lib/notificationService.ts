import prisma from './db';
import { NotificationType, NotificationChannel, NotificationStatus } from '@prisma/client';

export interface NotificationInput {
  userId: string;
  type: NotificationType;
  channel?: NotificationChannel;
  title: string;
  message: string;
  metadata?: any;
}

export async function sendNotification(input: NotificationInput) {
  try {
    const { userId, type, channel = 'DATABASE', title, message, metadata } = input;

    // 1. Fetch user details to get contact details
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      console.warn(`[Notification Service] Recipient user not found: ${userId}`);
      return null;
    }

    // 2. Determine initial status
    let status: NotificationStatus = 'SENT';

    // 3. Save to database
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        channel,
        status,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
        isRead: false
      }
    });

    // 4. Console WhatsApp Simulation
    if (channel === 'WHATSAPP') {
      const phone = user.phone ? user.phone.trim() : '';
      let formattedPhone = phone.replace(/\D/g, '');
      if (formattedPhone.length === 10) {
        formattedPhone = '91' + formattedPhone;
      }
      if (!formattedPhone.startsWith('+') && formattedPhone.length > 0) {
        formattedPhone = '+' + formattedPhone;
      }
      if (!formattedPhone) {
        formattedPhone = '+919876543210'; // Fallback for console demo
      }

      console.log('\n=========================================');
      console.log('WHATSAPP DISPATCH');
      console.log(`To: ${formattedPhone}`);
      console.log(`Type: ${type}`);
      console.log(`Title: ${title}\n`);
      console.log(message);
      console.log('=========================================');
    }

    return notification;
  } catch (error) {
    console.error('[Notification Service] Failed to send notification:', error);
    return null;
  }
}

// Wrapper for customer notifications
export async function sendCustomerNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  metadata?: any
) {
  return sendNotification({
    userId,
    type,
    channel: 'WHATSAPP',
    title,
    message,
    metadata
  });
}

// Wrapper for technician notifications
export async function sendTechnicianNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  metadata?: any
) {
  return sendNotification({
    userId,
    type,
    channel: 'WHATSAPP',
    title,
    message,
    metadata
  });
}
