import { MessageTemplate, Customer } from '../database/db';

/**
 * Template Engine
 * Handles placeholder replacement in message templates
 */
export class TemplateEngine {
  private static placeholders = [
    'name',
    'amount',
    'date',
    'storeName',
    'storePhone',
    'storeEmail',
    'customField1',
    'customField2'
  ];

  /**
   * Replace placeholders in template with actual values
   */
  static render(
    template: string,
    data: Record<string, any>
  ): string {
    let rendered = template;

    // Replace all placeholders
    for (const key of this.placeholders) {
      const placeholder = `{{${key}}}`;
      const value = data[key] || '';
      rendered = rendered.replace(new RegExp(placeholder, 'g'), String(value));
    }

    return rendered;
  }

  /**
   * Get available placeholders
   */
  static getAvailablePlaceholders(): string[] {
    return this.placeholders;
  }

  /**
   * Validate template for syntax errors
   */
  static validate(template: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check for unmatched brackets
    const openBrackets = (template.match(/{{/g) || []).length;
    const closeBrackets = (template.match(/}}/g) || []).length;
    
    if (openBrackets !== closeBrackets) {
      errors.push('Unmatched curly brackets in template');
    }

    // Check for invalid placeholders
    const placeholderRegex = /{{(\w+)}}/g;
    let match;
    
    while ((match = placeholderRegex.exec(template)) !== null) {
      const placeholderName = match[1];
      if (!this.placeholders.includes(placeholderName)) {
        errors.push(`Invalid placeholder: {{${placeholderName}}}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Preview template with sample data
   */
  static preview(
    template: string,
    language: 'english' | 'hindi' | 'marathi'
  ): string {
    const sampleData: Record<string, Record<string, string>> = {
      english: {
        name: 'John Doe',
        amount: '5000',
        date: new Date().toLocaleDateString('en-IN'),
        storeName: 'ABC Medical Store',
        storePhone: '+91 98765 43210',
        storeEmail: 'contact@abcmedical.com'
      },
      hindi: {
        name: 'राज कुमार',
        amount: '5000',
        date: new Date().toLocaleDateString('hi-IN'),
        storeName: 'ABC मेडिकल स्टोर',
        storePhone: '+91 98765 43210',
        storeEmail: 'contact@abcmedical.com'
      },
      marathi: {
        name: 'राज कुमार',
        amount: '5000',
        date: new Date().toLocaleDateString('mr-IN'),
        storeName: 'ABC मेडिकल स्टोअर',
        storePhone: '+91 98765 43210',
        storeEmail: 'contact@abcmedical.com'
      }
    };

    return this.render(template, sampleData[language]);
  }
}

/**
 * Message Renderer
 * Prepares messages for sending by combining template with customer data
 */
export class MessageRenderer {
  /**
   * Render message for a specific customer
   */
  static renderForCustomer(
    template: MessageTemplate,
    customer: Customer,
    storeData?: Record<string, string>
  ): string {
    const data = {
      name: customer.name,
      amount: customer.dueAmount.toFixed(2),
      date: new Date().toLocaleDateString('en-IN'),
      storeName: storeData?.storeName || 'Medical Store',
      storePhone: storeData?.storePhone || '',
      storeEmail: storeData?.storeEmail || '',
      customField1: '',
      customField2: ''
    };

    return TemplateEngine.render(template.content, data);
  }

  /**
   * Render email subject
   */
  static renderSubject(
    subject: string | undefined,
    customer: Customer,
    storeData?: Record<string, string>
  ): string {
    if (!subject) return '';

    const data = {
      name: customer.name,
      amount: customer.dueAmount.toFixed(2),
      date: new Date().toLocaleDateString('en-IN'),
      storeName: storeData?.storeName || 'Medical Store',
      storePhone: storeData?.storePhone || '',
      storeEmail: storeData?.storeEmail || ''
    };

    return TemplateEngine.render(subject, data);
  }
}
