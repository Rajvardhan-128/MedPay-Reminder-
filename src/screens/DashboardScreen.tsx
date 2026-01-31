import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Customer, MessageLog, AuditLog } from '@/database/db';
import {
  Users,
  DollarSign,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  Search
} from 'lucide-react';
import { format, subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns';

/**
 * Dashboard Screen Component
 * Shows summary cards and key metrics
 */
export const DashboardScreen: React.FC = () => {
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month' | 'year'>('today');
  const [searchTerm, setSearchTerm] = useState('');

  // Live queries for real-time data
  const customers = useLiveQuery(() => db.customers.toArray()) || [];
  const messageLogs = useLiveQuery(() => db.messageLogs.toArray()) || [];
  const systemSettings = useLiveQuery(() => db.systemSettings.toCollection().first());
  const paymentAuditLogs = useLiveQuery(() => db.auditLogs.where('action').equals('payment_received').toArray()) || [];

  // Calculate date range based on filter
  const getDateRange = () => {
    const now = new Date();
    switch (dateFilter) {
      case 'today':
        return { start: startOfDay(now), end: endOfDay(now) };
      case 'week':
        return { start: subDays(now, 7), end: now };
      case 'month':
        return { start: subDays(now, 30), end: now };
      case 'year':
        return { start: subDays(now, 365), end: now };
      default:
        return { start: startOfDay(now), end: endOfDay(now) };
    }
  };

  const dateRange = getDateRange();

  // Filter messages by date range
  const filteredMessages = messageLogs.filter((log: MessageLog) =>
    isWithinInterval(log.sentAt, { start: dateRange.start, end: dateRange.end })
  );

  // Filter payment audits by date range and calculate totals
  const filteredPayments = paymentAuditLogs.filter((log: AuditLog) =>
    isWithinInterval(log.createdAt, { start: dateRange.start, end: dateRange.end })
  );

  const paymentsReceivedCount = filteredPayments.length;
  const paymentsReceivedTotal = filteredPayments.reduce((sum: number, log: AuditLog) => {
    try {
      const details = log.details ? JSON.parse(log.details) : {};
      const amount = Number(details.amount) || 0;
      return sum + amount;
    } catch {
      return sum;
    }
  }, 0);

  // Calculate metrics
  const totalCustomers = customers.length;
  const customersWithDues = customers.filter((c: Customer) => c.dueAmount > 0);
  const totalDues = customers.reduce((sum: number, c: Customer) => sum + c.dueAmount, 0);
  const messagesSent = filteredMessages.length;
  const successfulMessages = filteredMessages.filter((m: MessageLog) => m.status === 'sent').length;

  // Get overdue customers (example: no purchase in 30 days with dues)
  const overdueCustomers = customers.filter((c: Customer) => {
    if (c.dueAmount === 0) return false;
    if (!c.lastPurchaseDate) return true;
    const daysSince = (Date.now() - c.lastPurchaseDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysSince > 30;
  });

  // Search filter
  const filteredCustomers = customers.filter((c: Customer) =>
    searchTerm === '' ||
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome to {systemSettings?.storeName || 'Medical Store'}
          </p>
        </div>

        {/* Date Filter */}
        <div className="flex gap-2">
          {(['today', 'week', 'month', 'year'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setDateFilter(filter)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                dateFilter === filter
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Customers */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Total Customers</h3>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{totalCustomers}</p>
          <p className="text-sm text-gray-500 mt-1">
            {customersWithDues.length} with pending dues
          </p>
        </div>

        {/* Total Dues */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Total Dues</h3>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            ₹{totalDues.toLocaleString('en-IN')}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            From {customersWithDues.length} customers
          </p>
        </div>

        {/* Messages Sent */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Messages Sent</h3>
            <MessageSquare className="w-8 h-8 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{messagesSent}</p>
          <p className="text-sm text-gray-500 mt-1">
            {successfulMessages} successful
          </p>
        </div>

        {/* Payments Received */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-teal-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Payments Received ({dateFilter})</h3>
            <TrendingUp className="w-8 h-8 text-teal-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            ₹{paymentsReceivedTotal.toLocaleString('en-IN')}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {paymentsReceivedCount} payment{paymentsReceivedCount !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Overdue Payments */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Overdue</h3>
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {overdueCustomers.length}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Customers need reminder
          </p>
        </div>
      </div>

      {/* Recent Customers with Dues */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Customers with Pending Dues
          </h2>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {customersWithDues.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No pending dues! 🎉</p>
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
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Language
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Due Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Last Purchase
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCustomers
                  .filter((c: Customer) => c.dueAmount > 0)
                  .slice(0, 10)
                  .map((customer: Customer) => (
                    <tr
                      key={customer.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">
                          {customer.name}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {customer.phone}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                          {customer.preferredLanguage}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-red-600">
                        ₹{customer.dueAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {customer.lastPurchaseDate
                          ? format(customer.lastPurchaseDate, 'MMM dd, yyyy')
                          : 'N/A'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Messages */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Recent Messages ({dateFilter})
        </h2>

        {filteredMessages.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No messages sent in this period</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMessages.slice(0, 5).map((log: MessageLog) => {
              const customer = customers.find((c: Customer) => c.id === log.customerId);
              return (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        log.status === 'sent'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-red-100 text-red-600'
                      }`}
                    >
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {customer?.name || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {log.channelType.toUpperCase()} • {log.recipient}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-medium ${
                        log.status === 'sent'
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {log.status.toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(log.sentAt, 'MMM dd, HH:mm')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
