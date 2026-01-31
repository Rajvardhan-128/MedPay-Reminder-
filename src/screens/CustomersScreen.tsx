import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Customer } from '@/database/db';
import { useAuthStore } from '@/stores/authStore';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MessageSquare,
  Filter,
  Download,
  Upload
} from 'lucide-react';
import { format } from 'date-fns';

/**
 * Customers Screen Component
 * Full CRUD for customer management
 */
export const CustomersScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [contactPrefill, setContactPrefill] = useState<Partial<Customer> | null>(null);

  // Live query for customers
  const customers = useLiveQuery(() => db.customers.toArray()) || [];

  // Filter customers
  const filteredCustomers = customers.filter((customer: any) => {
    const matchesSearch =
      searchTerm === '' ||
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLanguage =
      languageFilter === 'all' || customer.preferredLanguage === languageFilter;

    return matchesSearch && matchesLanguage;
  });

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      await db.customers.delete(id);
      await db.addAuditLog(
        user?.id || 0,
        'customer_deleted',
        'customer',
        id
      );
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setShowAddModal(true);
  };

  const isContactPickerSupported = () => {
    const nav: any = navigator as any;
    return !!(nav && nav.contacts && typeof nav.contacts.select === 'function');
  };

  const handleImportFromContacts = async () => {
    if (!isContactPickerSupported()) {
      alert('Contact Picker is not supported on this browser. You can still add manually.');
      setEditingCustomer(null);
      setContactPrefill(null);
      setShowAddModal(true);
      return;
    }
    try {
      const nav: any = navigator as any;
      const contacts = await nav.contacts.select(['name', 'tel'], { multiple: false });
      if (contacts && contacts.length > 0) {
        const c = contacts[0];
        const name = Array.isArray(c.name) ? c.name[0] : (c.name || '');
        const tel = Array.isArray(c.tel) ? c.tel[0] : (c.tel || '');
        setEditingCustomer(null);
        setContactPrefill({ name, phone: tel });
        setShowAddModal(true);
      }
    } catch (err) {
      alert('Unable to access contacts. Please try manual add.');
      setEditingCustomer(null);
      setContactPrefill(null);
      setShowAddModal(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600 mt-1">
            Manage your customer database
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setEditingCustomer(null);
              setContactPrefill(null);
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Customer
          </button>
          <button
            onClick={handleImportFromContacts}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors"
            title="Import from mobile contacts"
          >
            <Upload className="w-5 h-5" />
            Add From Contacts
          </button>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Language Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Languages</option>
              <option value="english">English</option>
              <option value="hindi">Hindi</option>
              <option value="marathi">Marathi</option>
            </select>
          </div>

          {/* Import/Export Buttons */}
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Upload className="w-5 h-5" />
            Import
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download className="w-5 h-5" />
            Export
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Total Customers</p>
          <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">With Dues</p>
          <p className="text-2xl font-bold text-red-600">
            {customers.filter((c: any) => c.dueAmount > 0).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Total Due Amount</p>
          <p className="text-2xl font-bold text-orange-600">
            ₹{customers.reduce((sum: number, c: any) => sum + c.dueAmount, 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Reminders Enabled</p>
          <p className="text-2xl font-bold text-green-600">
            {customers.filter((c: any) => c.reminderEnabled).length}
          </p>
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">
              {searchTerm || languageFilter !== 'all'
                ? 'No customers match your filters'
                : 'No customers yet. Add your first customer!'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Language
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Due Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Last Purchase
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCustomers.map((customer: any) => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">
                          {customer.name}
                        </div>
                        {customer.reminderEnabled && (
                          <span className="text-xs text-green-600">
                            ✓ Reminders ON
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="text-gray-900">{customer.phone}</div>
                        {customer.email && (
                          <div className="text-gray-500">{customer.email}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                        {customer.preferredLanguage}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`font-semibold ${
                          customer.dueAmount > 0
                            ? 'text-red-600'
                            : 'text-green-600'
                        }`}
                      >
                        ₹{customer.dueAmount.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {customer.lastPurchaseDate
                        ? format(customer.lastPurchaseDate, 'MMM dd, yyyy')
                        : 'Never'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {/* Navigate to send message */}}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Send Message"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id!)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      {showAddModal && (
        <CustomerModal
          customer={editingCustomer}
          initialData={contactPrefill || undefined}
          onClose={() => {
            setShowAddModal(false);
            setEditingCustomer(null);
            setContactPrefill(null);
          }}
        />
      )}
    </div>
  );
};

/**
 * Customer Modal Component for Add/Edit
 */
interface CustomerModalProps {
  customer: Customer | null;
  initialData?: Partial<Customer>;
  onClose: () => void;
}

const CustomerModal: React.FC<CustomerModalProps> = ({ customer, initialData, onClose }) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState<Partial<Customer>>(
    customer || initialData || {
      name: '',
      phone: '',
      email: '',
      preferredLanguage: 'english',
      dueAmount: 0,
      address: '',
      notes: '',
      reminderEnabled: true
    }
  );

  const normalizePhone = (input?: string) => {
    const raw = (input || '').trim();
    let digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('91') && digits.length === 12) return digits;
    if (digits.startsWith('0') && digits.length === 11) {
      digits = digits.slice(1);
    }
    if (digits.length === 10) return '91' + digits;
    if (digits.startsWith('91') && digits.length > 12) {
      digits = digits.slice(0, 12);
    }
    return digits;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Normalize phone for consistency (E.164 without '+')
    const normalizedPhone = normalizePhone(formData.phone as string);
    const payload: Partial<Customer> = { ...formData, phone: normalizedPhone };

    if (customer?.id) {
      // Update existing customer
      await db.customers.update(customer.id, {
        ...payload,
        updatedAt: new Date()
      });
      await db.addAuditLog(
        user?.id || 0,
        'customer_updated',
        'customer',
        customer.id,
        payload
      );
    } else {
      // Add new customer
      await db.customers.add({
        ...payload,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: user?.id || 0
      } as Customer);
      await db.addAuditLog(
        user?.id || 0,
        'customer_created',
        'customer',
        undefined,
        payload
      );
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {customer ? 'Edit Customer' : 'Add New Customer'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preferred Language *
              </label>
              <select
                required
                value={formData.preferredLanguage}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    preferredLanguage: e.target.value as any
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
                <option value="marathi">Marathi</option>
              </select>
            </div>

            {/* Due Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.dueAmount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    dueAmount: parseFloat(e.target.value) || 0
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <textarea
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Reminder Enabled */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="reminderEnabled"
                checked={formData.reminderEnabled}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    reminderEnabled: e.target.checked
                  })
                }
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label
                htmlFor="reminderEnabled"
                className="ml-2 text-sm text-gray-700"
              >
                Enable automatic reminders
              </label>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                {customer ? 'Update Customer' : 'Add Customer'}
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
