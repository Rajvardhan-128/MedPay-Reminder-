import { db, MessageLog } from '../database/db';
import { MessageRenderer } from './templateEngine';

/**
 * Message Channel Interface
 * Base interface for all messaging channels
 */
export interface IMessageChannel {
  send(
    recipient: string,
    message: string,
    subject?: string
  ): Promise<MessageSendResult>;
  
  getName(): string;
  isAvailable(): Promise<boolean>;
}

/**
 * Message Send Result
 */
export interface MessageSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
  deliveryStatus?: 'sent' | 'pending' | 'failed';
}

/**
 * Normalize phone numbers to include country code.
 * Defaults to India ('91') if not configured in system settings.
 */
async function normalizeMsisdn(input: string): Promise<string> {
  const settings = await db.systemSettings.toCollection().first();
  const cc = (settings as any)?.defaultCountryCode || '91';
  const raw = (input || '').replace(/\D+/g, '');
  let digits = raw;
  if (!digits) return '';
  // Strip leading zero
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  // If local 10-digit, prefix country code
  if (digits.length === 10) {
    digits = `${cc}${digits}`;
  }
  // If already prefixed with cc but too long, trim to cc + 10
  if (digits.startsWith(cc) && digits.length > (cc.length + 10)) {
    digits = digits.slice(0, cc.length + 10);
  }
  return digits;
}

/**
 * SMS Channel Adapter
 * For MVP, simulates SMS sending. Ready for Twilio/other API integration
 */
export class SMSChannel implements IMessageChannel {
  getName(): string { return 'SMS'; }
  async isAvailable(): Promise<boolean> { return true; }
  async send(recipient: string, message: string): Promise<MessageSendResult> {
    try {
      const normalized = await normalizeMsisdn(recipient);

      const enc = encodeURIComponent(message);
      const appUrl = `sms:${normalized}?body=${enc}`;

      if (typeof window !== 'undefined') {
        try {
          window.location.href = appUrl;
        } catch {
          // If protocol not supported, keep UI responsive; could fallback to backend later
        }
      }

      // Mark as pending; user must complete send in SMS app
      return { success: true, messageId: `SMS-UI-${Date.now()}`, deliveryStatus: 'pending' };
    } catch (error) {
      console.error('SMS open error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'SMS open failed', deliveryStatus: 'failed' };
    }
  }
}

/**
 * WhatsApp Channel Adapter
 * For MVP, simulates WhatsApp. Ready for WhatsApp Business API integration
 */
export class WhatsAppChannel implements IMessageChannel {
  getName(): string { return 'WhatsApp'; }
  async isAvailable(): Promise<boolean> { return true; }
  async send(recipient: string, message: string): Promise<MessageSendResult> {
    try {
      const normalized = await normalizeMsisdn(recipient);

      const enc = encodeURIComponent(message);
      const appUrl = `whatsapp://send?phone=${normalized}&text=${enc}`;
      const webUrl = `https://wa.me/${normalized}?text=${enc}`;

      if (typeof window !== 'undefined') {
        // Using the app protocol opens Desktop app quickly; fallback is Web
        // Navigate in the same tab for faster handoff
        try {
          window.location.href = appUrl;
        } catch {
          // Fallback to Web if protocol fails
          window.location.href = webUrl;
        }
      }
      // Mark as pending since user needs to hit send
      return { success: true, messageId: `WA-UI-${Date.now()}`, deliveryStatus: 'pending' };
    } catch (error) {
      console.error('WhatsApp open error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'WhatsApp open failed', deliveryStatus: 'failed' };
    }
  }
}

/**
 * Email Channel Adapter
 * For MVP, simulates email. Ready for SMTP/SendGrid integration
 */
export class EmailChannel implements IMessageChannel {
  getName(): string { return 'Email'; }
  async isAvailable(): Promise<boolean> { return true; }
  async send(recipient: string, message: string, subject?: string): Promise<MessageSendResult> {
    try {
      const response = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: recipient, subject, message })
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        return { success: false, error: data.error || 'Email send failed', deliveryStatus: 'failed' };
      }
      return { success: true, messageId: data.messageId, deliveryStatus: data.deliveryStatus || 'sent' };
    } catch (error) {
      console.error('Email send error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Email send failed', deliveryStatus: 'failed' };
    }
  }
}

/**
 * Channel Bridge
 * Central service for sending messages through different channels
 */
export class ChannelBridge {
  private channels: Map<string, IMessageChannel> = new Map();

  constructor() {
    // Initialize channels
    this.channels.set('sms', new SMSChannel());
    this.channels.set('whatsapp', new WhatsAppChannel());
    this.channels.set('email', new EmailChannel());
  }

  /**
   * Configure channel with API credentials
   */
  configureChannel(
    channelType: 'sms' | 'whatsapp' | 'email',
    _config: any
  ) {
    switch (channelType) {
      case 'sms':
        this.channels.set('sms', new SMSChannel());
        break;
      case 'whatsapp':
        this.channels.set('whatsapp', new WhatsAppChannel());
        break;
      case 'email':
        this.channels.set('email', new EmailChannel());
        break;
    }
  }

  /**
   * Send message through specified channel
   */
  async sendMessage(
    customerId: number,
    templateId: number,
    userId: number,
    storeData?: Record<string, string>
  ): Promise<MessageLog> {
    // Fetch customer and template
    const customer = await db.customers.get(customerId);
    const template = await db.messageTemplates.get(templateId);

    if (!customer) {
      throw new Error('Customer not found');
    }

    if (!template) {
      throw new Error('Template not found');
    }

    // Get channel
    const channel = this.channels.get(template.channelType);
    
    if (!channel) {
      throw new Error(`Channel ${template.channelType} not available`);
    }

    // Render message
    const renderedMessage = MessageRenderer.renderForCustomer(
      template,
      customer,
      storeData
    );

    let renderedSubject: string | undefined;
    if (template.channelType === 'email' && template.subject) {
      renderedSubject = MessageRenderer.renderSubject(
        template.subject,
        customer,
        storeData
      );
    }

    // Determine recipient
    let recipient: string;
    if (template.channelType === 'email') {
      if (!customer.email) {
        throw new Error('Customer email not available');
      }
      recipient = customer.email;
    } else {
      recipient = customer.phone;
    }

    // Send message
    const result = await channel.send(
      recipient,
      renderedMessage,
      renderedSubject
    );

    // Create log entry
    const finalStatus: MessageLog['status'] = result.deliveryStatus === 'pending'
      ? 'pending'
      : (result.success ? 'sent' : 'failed');

    const logEntry: Omit<MessageLog, 'id'> = {
      customerId,
      templateId,
      channelType: template.channelType,
      recipient,
      messageContent: renderedMessage,
      status: finalStatus,
      errorMessage: result.error,
      sentAt: new Date(),
      sentBy: userId,
      metadata: JSON.stringify({
        messageId: result.messageId,
        channelName: channel.getName()
      })
    };

    // Save to database
    const logId = await db.messageLogs.add(logEntry);

    // Add audit log
    await db.addAuditLog(
      userId,
      'message_sent',
      'customer',
      customerId,
      {
        templateId,
        channelType: template.channelType,
        status: result.success ? 'success' : 'failed'
      }
    );

    return { ...logEntry, id: logId as number };
  }

  /**
   * Send bulk messages to multiple customers
   */
  async sendBulkMessages(
    customerIds: number[],
    templateId: number,
    userId: number,
    storeData?: Record<string, string>
  ): Promise<{ success: number; failed: number; logs: MessageLog[] }> {
    const logs: MessageLog[] = [];
    let success = 0;
    let failed = 0;

    for (const customerId of customerIds) {
      try {
        const log = await this.sendMessage(
          customerId,
          templateId,
          userId,
          storeData
        );
        logs.push(log);
        
        if (log.status === 'sent') {
          success++;
        } else {
          failed++;
        }
      } catch (error) {
        console.error(`Failed to send to customer ${customerId}:`, error);
        failed++;
      }

      // Small delay between messages to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return { success, failed, logs };
  }

  /**
   * Get available channels
   */
  async getAvailableChannels(): Promise<string[]> {
    const available: string[] = [];
    
    for (const [name, channel] of this.channels) {
      if (await channel.isAvailable()) {
        available.push(name);
      }
    }

    // For MVP, return all channels as available (simulated)
    return ['sms', 'whatsapp', 'email'];
  }
}

// Export singleton instance
export const channelBridge = new ChannelBridge();
