import Dexie, { Table } from 'dexie';

/**
 * User Entity
 * Represents system users (Owner or Co-worker)
 */
export interface User {
  id?: number;
  email: string;
  password: string; // In production, store hashed password
  name: string;
  role: 'owner' | 'co-worker';
  phone?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Customer Entity
 * Represents medical store customers with their details
 */
export interface Customer {
  id?: number;
  name: string;
  phone: string;
  email?: string;
  preferredLanguage: 'english' | 'hindi' | 'marathi';
  dueAmount: number;
  address?: string;
  notes?: string;
  lastPurchaseDate?: Date;
  reminderEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: number; // User ID
}

/**
 * Message Template Entity
 * Multi-language templates with placeholders
 */
export interface MessageTemplate {
  id?: number;
  name: string;
  language: 'english' | 'hindi' | 'marathi';
  channelType: 'sms' | 'whatsapp' | 'email';
  subject?: string; // For email
  content: string; // Supports placeholders: {{name}}, {{amount}}, {{date}}, etc.
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: number; // User ID
}

/**
 * Message Log Entity
 * Tracks all sent messages for audit trail
 */
export interface MessageLog {
  id?: number;
  customerId: number;
  templateId: number;
  channelType: 'sms' | 'whatsapp' | 'email';
  recipient: string; // Phone number or email
  messageContent: string; // Rendered message with placeholders replaced
  status: 'pending' | 'sent' | 'failed' | 'delivered' | 'read';
  errorMessage?: string;
  sentAt: Date;
  deliveredAt?: Date;
  sentBy: number; // User ID
  metadata?: string; // JSON string for additional data
}

/**
 * System Settings Entity
 * Store-wide configuration
 */
export interface SystemSettings {
  id?: number;
  storeName: string;
  storePhone?: string;
  storeEmail?: string;
  storeAddress?: string;
  defaultLanguage: 'english' | 'hindi' | 'marathi';
  autoRemindersEnabled: boolean;
  reminderDaysThreshold: number; // Send reminder after X days
  updatedAt: Date;
  updatedBy: number; // User ID
}

/**
 * Audit Log Entity
 * Track important system actions for security
 */
export interface AuditLog {
  id?: number;
  userId: number;
  action: string; // e.g., 'login', 'customer_created', 'message_sent'
  entityType?: string; // e.g., 'customer', 'template'
  entityId?: number;
  details?: string; // JSON string
  ipAddress?: string;
  createdAt: Date;
}

/**
 * Main Database Class
 * Uses Dexie for IndexedDB management
 */
export class MedicalStoreDB extends Dexie {
  users!: Table<User>;
  customers!: Table<Customer>;
  messageTemplates!: Table<MessageTemplate>;
  messageLogs!: Table<MessageLog>;
  systemSettings!: Table<SystemSettings>;
  auditLogs!: Table<AuditLog>;

  constructor() {
    super('MedicalStoreDB');
    
    // Define database schema
    this.version(1).stores({
      users: '++id, email, role, isActive',
      customers: '++id, name, phone, email, preferredLanguage, dueAmount, createdBy, createdAt',
      messageTemplates: '++id, name, language, channelType, isActive, createdBy',
      messageLogs: '++id, customerId, templateId, channelType, status, sentAt, sentBy',
      systemSettings: '++id',
      auditLogs: '++id, userId, action, entityType, createdAt'
    });
  }

  /**
   * Initialize database with default data
   */
  async initialize() {
    // Check if already initialized
    const userCount = await this.users.count();
    if (userCount > 0) {
      return; // Already initialized
    }

    // Create default owner account
    await this.users.add({
      email: 'owner@medicalstore.com',
      password: 'admin123', // In production, hash this
      name: 'Store Owner',
      role: 'owner',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create default system settings
    await this.systemSettings.add({
      storeName: 'My Medical Store',
      defaultLanguage: 'english',
      autoRemindersEnabled: false,
      reminderDaysThreshold: 7,
      updatedAt: new Date(),
      updatedBy: 1
    });

    // Create default message templates
    const defaultTemplates: Omit<MessageTemplate, 'id'>[] = [
      {
        name: 'Payment Reminder - English',
        language: 'english',
        channelType: 'sms',
        content: 'Dear {{name}}, this is a reminder that your payment of Rs. {{amount}} is due. Please visit our store at your earliest convenience. Thank you!',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 1
      },
      {
        name: 'Payment Reminder - Hindi',
        language: 'hindi',
        channelType: 'sms',
        content: 'प्रिय {{name}}, यह एक अनुस्मारक है कि आपका रु. {{amount}} का भुगतान बकाया है। कृपया जल्द से जल्द हमारी दुकान पर आएं। धन्यवाद!',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 1
      },
      {
        name: 'Payment Reminder - Marathi',
        language: 'marathi',
        channelType: 'sms',
        content: 'प्रिय {{name}}, हे एक स्मरणपत्र आहे की तुमचे रु. {{amount}} चे पेमेंट बाकी आहे। कृपया लवकरात लवकर आमच्या दुकानात या. धन्यवाद!',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 1
      },
      {
        name: 'Payment Reminder Email - English',
        language: 'english',
        channelType: 'email',
        subject: 'Payment Reminder - {{storeName}}',
        content: 'Dear {{name}},\n\nThis is a friendly reminder regarding your pending payment.\n\nAmount Due: Rs. {{amount}}\nDue Since: {{date}}\n\nPlease visit our store or contact us to clear your dues.\n\nThank you for your business!\n\nBest regards,\n{{storeName}}',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 1
      },
      {
        name: 'WhatsApp Reminder - English',
        language: 'english',
        channelType: 'whatsapp',
        content: '🏥 *Payment Reminder*\n\nHello {{name}},\n\nYour pending amount: *Rs. {{amount}}*\n\nPlease visit us soon to clear your dues.\n\nThank you! 🙏\n_{{storeName}}_',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 1
      }
    ];

    await this.messageTemplates.bulkAdd(defaultTemplates);

    console.log('Database initialized with default data');
  }

  /**
   * Add audit log entry
   */
  async addAuditLog(
    userId: number,
    action: string,
    entityType?: string,
    entityId?: number,
    details?: any
  ) {
    await this.auditLogs.add({
      userId,
      action,
      entityType,
      entityId,
      details: details ? JSON.stringify(details) : undefined,
      createdAt: new Date()
    });
  }
}

// Create singleton database instance
export const db = new MedicalStoreDB();

// Initialize database on import
db.initialize().catch(err => {
  console.error('Failed to initialize database:', err);
});
