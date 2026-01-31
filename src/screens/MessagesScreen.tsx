import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, MessageLog, Customer } from '@/database/db';
import { useAuthStore } from '@/stores/authStore';
import { channelBridge } from '@/services/channelBridge';
import { Send, CheckCircle, XCircle } from 'lucide-react';

/**
 * Send Message Screen Component
 * Send reminders to customers
 */
export const MessagesScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<any>(null);
  const [waQueue, setWaQueue] = useState<{
    ids: number[];
    index: number;
    templateId: number;
    success: number;
    failed: number;
  } | null>(null);
  const [paymentModal, setPaymentModal] = useState<{
    customerId: number;
    customerName: string;
    defaultAmount: number;
  } | null>(null);
  const [paymentForm, setPaymentForm] = useState<{
    amount: number;
    date: string;
    notes: string;
  }>({ amount: 0, date: new Date().toISOString().slice(0, 10), notes: '' });

  // Live queries
  const customers = useLiveQuery(() =>
    db.customers.where('dueAmount').above(0).toArray()
  ) || [];
  
  const templates = useLiveQuery(async () => {
    const all = await db.messageTemplates.toArray();
    return all.filter((t: any) => t.isActive);
  }) || [];

  const systemSettings = useLiveQuery(() =>
    db.systemSettings.toCollection().first()
  );

  const openPaymentModal = (customer: Customer) => {
    const due = customer.dueAmount || 0;
    setPaymentModal({
      customerId: customer.id!,
      customerName: customer.name,
      defaultAmount: due
    });
    setPaymentForm({ amount: due, date: new Date().toISOString().slice(0, 10), notes: '' });
  };

  const submitPayment = async () => {
    if (!paymentModal) return;
    const amt = Number(paymentForm.amount) || 0;
    if (amt <= 0) {
      alert('Enter a valid payment amount');
      return;
    }
    const customer = await db.customers.get(paymentModal.customerId);
    if (!customer) {
      alert('Customer not found');
      return;
    }
    const newDue = Math.max(0, (customer.dueAmount || 0) - amt);
    await db.customers.update(customer.id!, {
      dueAmount: newDue,
      lastPurchaseDate: new Date(paymentForm.date),
      updatedAt: new Date(),
      reminderEnabled: newDue > 0
    });
    await db.addAuditLog(user?.id || 0, 'payment_received', 'customer', customer.id!, {
      amount: amt,
      date: paymentForm.date,
      notes: paymentForm.notes
    });
    setPaymentModal(null);
  };

  const handleCustomerToggle = (customerId: number) => {
    setSelectedCustomers(prev =>
      prev.includes(customerId)
        ? prev.filter(id => id !== customerId)
        : [...prev, customerId]
    );
  };

  const handleSelectAll = () => {
    if (selectedCustomers.length === customers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(customers.map((c: any) => c.id!));
    }
  };

  const handleSend = async () => {
    if (!selectedTemplate || selectedCustomers.length === 0) {
      alert('Please select customers and a template');
      return;
    }

    if (!confirm(`Send ${selectedCustomers.length} message(s)?`)) {
      return;
    }

    const tmpl = templates.find((t: any) => t.id === selectedTemplate);

    // For WhatsApp, use a queue: open one chat per click to avoid popup blocking
    if (tmpl && tmpl.channelType === 'whatsapp') {
      setWaQueue({ ids: selectedCustomers, index: 0, templateId: selectedTemplate, success: 0, failed: 0 });
      setSendResult(null);
      return;
    }

    setIsSending(true);
    setSendResult(null);

    try {
      const storeData = {
        storeName: systemSettings?.storeName || 'Medical Store',
        storePhone: systemSettings?.storePhone || '',
        storeEmail: systemSettings?.storeEmail || ''
      };

      const result = await channelBridge.sendBulkMessages(
        selectedCustomers,
        selectedTemplate,
        user?.id || 0,
        storeData
      );

      setSendResult(result);
      setSelectedCustomers([]);
      setSelectedTemplate(null);
    } catch (error) {
      console.error('Send error:', error);
      alert('Failed to send messages');
    } finally {
      setIsSending(false);
    }
  };

  const selectedTemplateData = templates.find((t: any) => t.id === selectedTemplate);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Send Reminders</h1>
        <p className="text-gray-600 mt-1">
          Send payment reminders to customers with pending dues
        </p>
      </div>

      {/* Send Result */}
      {sendResult && (
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Messages Sent Successfully!
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Successful</p>
                  <p className="text-2xl font-bold text-green-600">
                    {sendResult.success}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Failed</p>
                  <p className="text-2xl font-bold text-red-600">
                    {sendResult.failed}
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={() => setSendResult(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Selection */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Select Customers ({selectedCustomers.length})
            </h2>
            <button
              onClick={handleSelectAll}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              {selectedCustomers.length === customers.length
                ? 'Deselect All'
                : 'Select All'}
            </button>
          </div>

          {customers.length === 0 ? (
            <div className="text-center py-8 text-gray-600">
              No customers with pending dues
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {customers.map((customer: any) => (
                <label
                  key={customer.id}
                  className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedCustomers.includes(customer.id!)}
                    onChange={() => handleCustomerToggle(customer.id!)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">
                      {customer.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {customer.phone} • {customer.preferredLanguage}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-red-600">
                      ₹{customer.dueAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Template Selection */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Select Message Template
          </h2>

          <div className="space-y-2 mb-6">
            {templates.map((template: any) => (
              <label
                key={template.id}
                className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name="template"
                  checked={selectedTemplate === template.id}
                  onChange={() => setSelectedTemplate(template.id!)}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">
                    {template.name}
                  </div>
                  <div className="flex gap-2 mt-1">
                    <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                      {template.channelType.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 text-xs font-medium bg-purple-100 text-purple-800 rounded">
                      {template.language}
                    </span>
                  </div>
                </div>
              </label>
            ))}
          </div>

          {/* Template Preview */}
          {selectedTemplateData && (
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                Preview
              </h3>
              {selectedTemplateData.subject && (
                <div className="mb-2">
                  <span className="text-xs text-gray-600">Subject: </span>
                  <span className="text-sm font-medium text-gray-900">
                    {selectedTemplateData.subject}
                  </span>
                </div>
              )}
              <div className="text-sm text-gray-900 whitespace-pre-wrap">
                {selectedTemplateData.content}
              </div>
              <div className="mt-3 text-xs text-gray-500">
                Available placeholders: {'{'}{'{'} name {'}'}{'}'}, {'{'}{'{'}  amount {'}'}{'}'}, {'{'}{'{'} date {'}'}{'}'},  {'{'}{'{'} storeName {'}'}{'}'} 
              </div>
            </div>
          )}

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={
              isSending ||
              selectedCustomers.length === 0 ||
              !selectedTemplate
            }
            className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSending ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Send to {selectedCustomers.length} Customer
                {selectedCustomers.length !== 1 ? 's' : ''}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Message History */}
      <MessageHistory onRecordPayment={(customer: any) => openPaymentModal(customer)} />

      {/* WhatsApp Send Queue Modal */}
      {waQueue && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">WhatsApp Send Queue</h3>
            <p className="text-sm text-gray-600 mb-4">Open WhatsApp for each customer and press Send.</p>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Progress</span>
                <span className="text-sm font-medium text-gray-900">{waQueue.index} / {waQueue.ids.length}</span>
              </div>
              <div className="h-2 bg-gray-200 rounded">
                <div className="h-2 bg-green-500 rounded" style={{ width: `${(waQueue.index / waQueue.ids.length) * 100}%` }} />
              </div>
              <div className="text-sm text-gray-700">
                Success: <span className="text-green-700 font-medium">{waQueue.success}</span> • Failed: <span className="text-red-700 font-medium">{waQueue.failed}</span>
              </div>
            </div>

            <div className="mt-4">
              {waQueue.index < waQueue.ids.length ? (
                <button
                  onClick={async () => {
                    const customerId = waQueue.ids[waQueue.index];
                    const storeData = {
                      storeName: systemSettings?.storeName || 'Medical Store',
                      storePhone: systemSettings?.storePhone || '',
                      storeEmail: systemSettings?.storeEmail || ''
                    };
                    try {
                      const log = await channelBridge.sendMessage(customerId, waQueue.templateId, user?.id || 0, storeData);
                      const s = (log.status === 'sent' || log.status === 'pending') ? 1 : 0;
                      const f = s === 1 ? 0 : 1;
                      setWaQueue(prev => prev ? { ...prev, index: prev.index + 1, success: prev.success + s, failed: prev.failed + f } : prev);
                    } catch (err) {
                      setWaQueue(prev => prev ? { ...prev, index: prev.index + 1, failed: prev.failed + 1 } : prev);
                    }
                  }}
                  className="w-full bg-green-600 text-white py-2 rounded-md font-medium hover:bg-green-700"
                >
                  Open WhatsApp for {customerNameById(waQueue.ids[waQueue.index], customers)}
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="text-sm text-gray-700">
                    Finished sending. Success: <span className="text-green-700 font-medium">{waQueue.success}</span> • Failed: <span className="text-red-700 font-medium">{waQueue.failed}</span>
                  </div>
                  <button
                    onClick={() => {
                      setSendResult({ success: waQueue.success, failed: waQueue.failed, logs: [] });
                      setSelectedCustomers([]);
                      setSelectedTemplate(null);
                      setWaQueue(null);
                    }}
                    className="w-full bg-blue-600 text-white py-2 rounded-md font-medium hover:bg-blue-700"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setWaQueue(null)}
              className="mt-4 w-full border border-gray-300 text-gray-700 py-2 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {paymentModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Record Payment — {paymentModal.customerName}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid</label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">Due: ₹{paymentModal.defaultAmount.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                <input
                  type="date"
                  value={paymentForm.date}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                <textarea
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setPaymentModal(null)}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={submitPayment}
                className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Save Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Message History Component
 */
const MessageHistory: React.FC<{ onRecordPayment: (customer: Customer) => void }> = ({ onRecordPayment }) => {
  const messageLogs = useLiveQuery(() =>
    db.messageLogs.orderBy('sentAt').reverse().limit(20).toArray()
  ) || [];

  const customers = useLiveQuery(() => db.customers.toArray()) || [];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Recent Messages
      </h2>

      {messageLogs.length === 0 ? (
        <div className="text-center py-8 text-gray-600">
          No messages sent yet
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Customer
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Channel
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Recipient
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Sent At
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Update
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {messageLogs.map((log: MessageLog) => {
                const customer = customers.find((c: any) => c.id === log.customerId);
                return (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {customer?.name || 'Unknown'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                        {log.channelType.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {log.recipient}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${
                          log.status === 'sent'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {log.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(log.sentAt).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <StatusUpdater log={log} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => customer && onRecordPayment(customer)}
                        disabled={!customer || (customer.dueAmount || 0) <= 0}
                        className="px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Record Payment
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/**
 * Inline status updater for a message log
 */
const StatusUpdater: React.FC<{ log: MessageLog }> = ({ log }) => {
  const [value, setValue] = useState<MessageLog['status']>(log.status);
  const [saving, setSaving] = useState(false);

  const options: MessageLog['status'][] = ['pending', 'sent', 'failed', 'delivered', 'read'];

  const onChange = async (next: MessageLog['status']) => {
    try {
      setValue(next);
      setSaving(true);
      await db.messageLogs.update(log.id!, {
        status: next,
        deliveredAt: next === 'delivered' || next === 'read' ? new Date() : undefined
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as MessageLog['status'])}
        disabled={saving}
        className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:ring-blue-500 focus:border-blue-500"
      >
        {options.map(opt => (
          <option key={opt} value={opt}>{opt.toUpperCase()}</option>
        ))}
      </select>
      {saving && (
        <span className="text-xs text-gray-500">Saving...</span>
      )}
    </div>
  );
};

function customerNameById(id: number, list: any[]) {
  const c = list.find((x: any) => x.id === id);
  return c?.name || `Customer #${id}`;
}
