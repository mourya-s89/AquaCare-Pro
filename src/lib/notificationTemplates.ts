export interface TemplateResult {
  title: string;
  message: string;
}

export const notificationTemplates = {
  ENQUIRY_RECEIVED: (customerName: string): TemplateResult => ({
    title: 'Enquiry Received',
    message: `Dear ${customerName}, confirmation that your water purifier enquiry was received. Our team will review your requirements shortly.`
  }),
  CONTACTED: (customerName: string): TemplateResult => ({
    title: 'Enquiry Under Review',
    message: `Dear ${customerName}, your purification request is now under review. A sales representative has initiated contact.`
  }),
  QUOTATION_SENT: (customerName: string, totalAmount: number): TemplateResult => ({
    title: 'Quotation Proposal Available',
    message: `Dear ${customerName}, your customized quotation proposal is available for review. Total: ₹${totalAmount.toLocaleString()}. Please review and approve in your dashboard.`
  }),
  ORDER_CONFIRMED: (customerName: string, orderId: string, totalAmount: number): TemplateResult => ({
    title: 'Order Confirmed',
    message: `Dear ${customerName}, your order has been confirmed successfully! Reference ID: ${orderId.toUpperCase()}. Total Amount: ₹${totalAmount.toLocaleString()}. We are now preparing your system for delivery and installation.`
  }),
  INSTALLATION_SCHEDULED_CUSTOMER: (
    customerName: string, 
    dateStr: string, 
    techName: string, 
    techPhone: string, 
    address: string
  ): TemplateResult => ({
    title: 'Installation Scheduled',
    message: `Dear ${customerName}, your purifier installation is scheduled for ${dateStr}. Technician ${techName} (${techPhone}) will visit your address: ${address}.`
  }),
  INSTALLATION_SCHEDULED_TECH: (
    customerName: string, 
    customerPhone: string, 
    dateStr: string, 
    address: string, 
    orderId: string
  ): TemplateResult => ({
    title: 'New Installation Assigned',
    message: `You have been assigned to install a purifier for ${customerName} (${customerPhone}) at ${address} on ${dateStr}. Order Reference: ${orderId.toUpperCase()}.`
  }),
  INSTALLATION_COMPLETED: (customerName: string): TemplateResult => ({
    title: 'Installation Completed',
    message: `Dear ${customerName}, your purifier installation has been completed successfully. Your warranty certificate activation is now pending admin signoff.`
  }),
  WARRANTY_ACTIVATED: (customerName: string, code: string, endDateStr: string): TemplateResult => ({
    title: 'Warranty Activated!',
    message: `Dear ${customerName}, your warranty has been successfully activated. Verification Code: ${code.toUpperCase()}. Coverage period is active until ${endDateStr}. AMC schedules have been automatically generated.`
  }),
  WARRANTY_EXPIRING: (customerName: string, prodName: string, endDateStr: string, code: string): TemplateResult => ({
    title: 'Warranty Expiry Alert',
    message: `Dear ${customerName}, your warranty coverage for "${prodName}" (Code: ${code.toUpperCase()}) is expiring soon on ${endDateStr}. Please extend your coverage to avoid standard AMC charges.`
  }),
  AMC_REMINDER: (customerName: string, serviceType: string, dateStr: string, techName: string): TemplateResult => ({
    title: 'Upcoming Service Reminder',
    message: `Dear ${customerName}, your scheduled ${serviceType} is coming up on ${dateStr}. Technician ${techName} will visit your address.`
  }),
  REJECTED: (customerName: string, reason?: string): TemplateResult => ({
    title: 'Enquiry Cancelled',
    message: `Dear ${customerName}, your quotation/enquiry request has been cancelled/rejected. Reason: ${reason || 'Not specified'}. Please contact support if this is in error.`
  })
};
