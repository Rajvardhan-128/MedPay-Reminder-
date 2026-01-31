import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, User, SystemSettings } from '@/database/db';
import { useAuthStore } from '@/stores/authStore';
import { Save, Plus, Edit, Trash2, Store, Bell, Database } from 'lucide-react';

/**
 * Settings Screen Component
 * System configuration and user management (Owner only)
 */
export const SettingsScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'store' | 'users' | 'reminders'>('store');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">
          Configure system settings and manage users
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="flex border-b border-gray-200">
          {[
            { id: 'store', label: 'Store Settings', icon: Store },
            { id: 'users', label: 'User Management', icon: Database },
            { id: 'reminders', label: 'Reminders', icon: Bell }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'store' && <StoreSettings />}
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'reminders' && <ReminderSettings />}
        </div>
      </div>
    </div>
  );
};

/**
 * Store Settings Component
 */
const StoreSettings: React.FC = () => {
  const { user } = useAuthStore();
  const settings = useLiveQuery(() => db.systemSettings.toCollection().first());
  const [formData, setFormData] = useState<Partial<SystemSettings>>({});

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSave = async () => {
    if (settings?.id) {
      await db.systemSettings.update(settings.id, {
        ...formData,
        updatedAt: new Date(),
        updatedBy: user?.id || 0
      });
      await db.addAuditLog(user?.id || 0, 'settings_updated');
      alert('Settings saved successfully!');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Store Name *
        </label>
        <input
          type="text"
          required
          value={formData.storeName || ''}
          onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Store Phone
          </label>
          <input
            type="tel"
            value={formData.storePhone || ''}
            onChange={(e) =>
              setFormData({ ...formData, storePhone: e.target.value })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Store Email
          </label>
          <input
            type="email"
            value={formData.storeEmail || ''}
            onChange={(e) =>
              setFormData({ ...formData, storeEmail: e.target.value })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Store Address
        </label>
        <textarea
          value={formData.storeAddress || ''}
          onChange={(e) =>
            setFormData({ ...formData, storeAddress: e.target.value })
          }
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Default Language
        </label>
        <select
          value={formData.defaultLanguage || 'english'}
          onChange={(e) =>
            setFormData({ ...formData, defaultLanguage: e.target.value as any })
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="english">English</option>
          <option value="hindi">Hindi</option>
          <option value="marathi">Marathi</option>
        </select>
      </div>

      <button
        onClick={handleSave}
        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Save className="w-5 h-5" />
        Save Settings
      </button>
    </div>
  );
};

/**
 * User Management Component
 */
const UserManagement: React.FC = () => {
  const { user: currentUser } = useAuthStore();
  const users = useLiveQuery(() => db.users.toArray()) || [];
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const handleDelete = async (id: number) => {
    if (id === currentUser?.id) {
      alert('You cannot delete your own account');
      return;
    }
    if (confirm('Are you sure you want to delete this user?')) {
      await db.users.delete(id);
      await db.addAuditLog(currentUser?.id || 0, 'user_deleted', 'user', id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-gray-600">Manage system users and their roles</p>
        <button
          onClick={() => {
            setEditingUser(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add User
        </button>
      </div>

      <div className="space-y-3">
        {users.map((user: any) => (
          <div
            key={user.id}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-semibold text-lg">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="font-medium text-gray-900">{user.name}</div>
                <div className="text-sm text-gray-600">{user.email}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 text-sm font-medium rounded ${
                  user.role === 'owner'
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {user.role}
              </span>
              <span
                className={`px-3 py-1 text-sm font-medium rounded ${
                  user.isActive
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {user.isActive ? 'Active' : 'Inactive'}
              </span>
              <button
                onClick={() => {
                  setEditingUser(user);
                  setShowModal(true);
                }}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
              >
                <Edit className="w-4 h-4" />
              </button>
              {user.id !== currentUser?.id && (
                <button
                  onClick={() => handleDelete(user.id!)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <UserModal
          user={editingUser}
          onClose={() => {
            setShowModal(false);
            setEditingUser(null);
          }}
        />
      )}
    </div>
  );
};

/**
 * User Modal Component
 */
interface UserModalProps {
  user: User | null;
  onClose: () => void;
}

const UserModal: React.FC<UserModalProps> = ({ user, onClose }) => {
  const { user: currentUser } = useAuthStore();
  const [formData, setFormData] = useState<Partial<User>>(
    user || {
      name: '',
      email: '',
      password: '',
      role: 'co-worker',
      phone: '',
      isActive: true
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (user?.id) {
      await db.users.update(user.id, {
        ...formData,
        updatedAt: new Date()
      });
      await db.addAuditLog(currentUser?.id || 0, 'user_updated', 'user', user.id);
    } else {
      await db.users.add({
        ...formData,
        createdAt: new Date(),
        updatedAt: new Date()
      } as User);
      await db.addAuditLog(currentUser?.id || 0, 'user_created', 'user');
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {user ? 'Edit User' : 'Add New User'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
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
                Email *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {!user && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role *
              </label>
              <select
                required
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value as any })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="co-worker">Co-worker</option>
                <option value="owner">Owner</option>
              </select>
            </div>

            <div className="flex items-center">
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
                Active User
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                {user ? 'Update User' : 'Add User'}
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

/**
 * Reminder Settings Component
 */
const ReminderSettings: React.FC = () => {
  const { user } = useAuthStore();
  const settings = useLiveQuery(() => db.systemSettings.toCollection().first());
  const [formData, setFormData] = useState<Partial<SystemSettings>>({});

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSave = async () => {
    if (settings?.id) {
      await db.systemSettings.update(settings.id, {
        ...formData,
        updatedAt: new Date(),
        updatedBy: user?.id || 0
      });
      await db.addAuditLog(user?.id || 0, 'reminder_settings_updated');
      alert('Reminder settings saved!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div>
          <h3 className="font-medium text-blue-900">Automatic Reminders</h3>
          <p className="text-sm text-blue-700 mt-1">
            Enable automatic reminder sending to customers with pending dues
          </p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={formData.autoRemindersEnabled}
            onChange={(e) =>
              setFormData({ ...formData, autoRemindersEnabled: e.target.checked })
            }
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Reminder Threshold (Days)
        </label>
        <input
          type="number"
          min="1"
          max="365"
          value={formData.reminderDaysThreshold || 7}
          onChange={(e) =>
            setFormData({
              ...formData,
              reminderDaysThreshold: parseInt(e.target.value) || 7
            })
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <p className="text-sm text-gray-500 mt-1">
          Send automatic reminders after this many days of pending dues
        </p>
      </div>

      <button
        onClick={handleSave}
        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Save className="w-5 h-5" />
        Save Settings
      </button>

      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <p className="text-sm text-yellow-800">
          ⚠️ <strong>Note:</strong> Automatic reminder scheduling will be available in a future update. 
          For now, use the Messages screen to manually send reminders.
        </p>
      </div>
    </div>
  );
};
