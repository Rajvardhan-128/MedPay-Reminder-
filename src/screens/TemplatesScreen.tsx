import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, MessageTemplate } from '@/database/db';
import { useAuthStore } from '@/stores/authStore';
import { TemplateEngine } from '@/services/templateEngine';
import { Plus, Edit, Trash2, Eye, Copy } from 'lucide-react';

/**
 * Templates Screen Component
 * Manage message templates (Owner only)
 */
export const TemplatesScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);
  const [filterChannel, setFilterChannel] = useState<string>('all');
  const [filterLanguage, setFilterLanguage] = useState<string>('all');

  const templates = useLiveQuery(() => db.messageTemplates.toArray()) || [];

  const filteredTemplates = templates.filter((template: any) => {
    const matchesChannel = filterChannel === 'all' || template.channelType === filterChannel;
    const matchesLanguage = filterLanguage === 'all' || template.language === filterLanguage;
    return matchesChannel && matchesLanguage;
  });

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this template?')) {
      await db.messageTemplates.delete(id);
      await db.addAuditLog(user?.id || 0, 'template_deleted', 'template', id);
    }
  };

  const handleEdit = (template: MessageTemplate) => {
    setEditingTemplate(template);
    setShowModal(true);
  };

  const handleDuplicate = async (template: MessageTemplate) => {
    const newTemplate = {
      ...template,
      id: undefined,
      name: `${template.name} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: user?.id || 0
    };
    await db.messageTemplates.add(newTemplate as MessageTemplate);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Message Templates</h1>
          <p className="text-gray-600 mt-1">
            Create and manage message templates for reminders
          </p>
        </div>

        <button
          onClick={() => {
            setEditingTemplate(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Template
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Channel Type
            </label>
            <select
              value={filterChannel}
              onChange={(e) => setFilterChannel(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Channels</option>
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Language
            </label>
            <select
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Languages</option>
              <option value="english">English</option>
              <option value="hindi">Hindi</option>
              <option value="marathi">Marathi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template: any) => (
          <TemplateCard
            key={template.id}
            template={template}
            onEdit={() => handleEdit(template)}
            onDelete={() => handleDelete(template.id!)}
            onDuplicate={() => handleDuplicate(template)}
          />
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <p className="text-gray-600">No templates found</p>
        </div>
      )}

      {/* Template Modal */}
      {showModal && (
        <TemplateModal
          template={editingTemplate}
          onClose={() => {
            setShowModal(false);
            setEditingTemplate(null);
          }}
        />
      )}
    </div>
  );
};

/**
 * Template Card Component
 */
interface TemplateCardProps {
  template: MessageTemplate;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onEdit,
  onDelete,
  onDuplicate
}) => {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900">{template.name}</h3>
        <div className="flex gap-1">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="p-1.5 text-purple-600 hover:bg-purple-50 rounded transition-colors"
            title="Preview"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={onEdit}
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="Edit"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={onDuplicate}
            className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
            title="Duplicate"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-3">
        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
          {template.channelType.toUpperCase()}
        </span>
        <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
          {template.language}
        </span>
        {!template.isActive && (
          <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded">
            INACTIVE
          </span>
        )}
      </div>

      <div className="text-sm text-gray-600 line-clamp-3 mb-3">
        {template.content}
      </div>

      {showPreview && (
        <div className="mt-3 p-3 bg-gray-50 rounded border border-gray-200 text-sm">
          <p className="font-medium text-gray-700 mb-2">Preview:</p>
          <p className="text-gray-900 whitespace-pre-wrap">
            {TemplateEngine.preview(template.content, template.language)}
          </p>
        </div>
      )}
    </div>
  );
};

/**
 * Template Modal Component
 */
interface TemplateModalProps {
  template: MessageTemplate | null;
  onClose: () => void;
}

const TemplateModal: React.FC<TemplateModalProps> = ({ template, onClose }) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState<Partial<MessageTemplate>>(
    template || {
      name: '',
      language: 'english',
      channelType: 'sms',
      subject: '',
      content: '',
      isActive: true
    }
  );
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate template
    const validation = TemplateEngine.validate(formData.content || '');
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    if (template?.id) {
      await db.messageTemplates.update(template.id, {
        ...formData,
        updatedAt: new Date()
      });
      await db.addAuditLog(user?.id || 0, 'template_updated', 'template', template.id);
    } else {
      await db.messageTemplates.add({
        ...formData,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: user?.id || 0
      } as MessageTemplate);
      await db.addAuditLog(user?.id || 0, 'template_created', 'template');
    }

    onClose();
  };

  const preview = formData.content
    ? TemplateEngine.preview(formData.content, formData.language as any)
    : '';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {template ? 'Edit Template' : 'Create New Template'}
          </h2>

          {errors.length > 0 && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-600 font-medium mb-1">Validation Errors:</p>
              <ul className="list-disc list-inside text-sm text-red-600">
                {errors.map((error, i) => (
                  <li key={i}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Template Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Language *
                </label>
                <select
                  required
                  value={formData.language}
                  onChange={(e) =>
                    setFormData({ ...formData, language: e.target.value as any })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="english">English</option>
                  <option value="hindi">Hindi</option>
                  <option value="marathi">Marathi</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Channel Type *
                </label>
                <select
                  required
                  value={formData.channelType}
                  onChange={(e) =>
                    setFormData({ ...formData, channelType: e.target.value as any })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="sms">SMS</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                </select>
              </div>

              <div className="flex items-center pt-6">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Active Template
                </label>
              </div>
            </div>

            {formData.channelType === 'email' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Subject
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Payment Reminder - {{storeName}}"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message Content *
              </label>
              <textarea
                required
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                placeholder="Dear {{name}}, your payment of Rs. {{amount}} is due..."
              />
              <p className="text-xs text-gray-500 mt-1">
                Available placeholders: {'{'}{'{'} name {'}'}{'}'}, {'{'}{'{'} amount {'}'}{'}'}, {'{'}{'{'} date {'}'}{'}'}, {'{'}{'{'} storeName {'}'}{'}'}, {'{'}{'{'} storePhone {'}'}{'}'}, {'{'}{'{'} storeEmail {'}'}{'}'}
              </p>
            </div>

            {preview && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="font-medium text-blue-900 mb-2">Preview:</p>
                <p className="text-blue-800 whitespace-pre-wrap">{preview}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                {template ? 'Update Template' : 'Create Template'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
