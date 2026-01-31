# Medical Store Reminder System

A complete cross-platform, multi-user medical store reminder system built with modern web technologies. This system is **offline-first** with optional cloud sync capabilities, designed specifically for the Indian market with multi-language support.

## 🌟 Features

### Core Functionality
- **Customer Management**: Full CRUD operations for customer data
- **Multi-Language Support**: English, Hindi, and Marathi
- **Message Templates**: Create customizable templates with placeholders
- **Multi-Channel Messaging**: Send reminders via SMS, WhatsApp, and Email
- **Role-Based Access**: Owner and Co-worker roles with different permissions
- **Dashboard Analytics**: Real-time metrics and insights
- **Offline-First Architecture**: Works completely offline using IndexedDB
- **Audit Logging**: Track all important system actions

### Platform Support
- **Web App**: Modern responsive web application
- **Desktop App**: Electron-based Windows/macOS/Linux application
- **PWA**: Progressive Web App for mobile devices
- **Future Cloud Sync**: Backend API structure ready for online synchronization

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- React 18 with TypeScript
- Vite for fast development and building
- TailwindCSS for styling
- Dexie.js for IndexedDB management
- Zustand for state management
- React Router for navigation

**Desktop:**
- Electron for cross-platform desktop apps

**Backend (Skeleton for Future):**
- Node.js + Express
- TypeScript
- JWT authentication ready
- RESTful API structure

### Database Schema

**Local Database (IndexedDB):**
- `users` - User accounts with role-based access
- `customers` - Customer information and dues
- `messageTemplates` - Multi-language message templates
- `messageLogs` - Audit trail of all sent messages
- `systemSettings` - Store configuration
- `auditLogs` - Security and action tracking

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Git

### Setup Instructions

1. **Clone or navigate to the project:**
```powershell
cd "c:\Users\ADMIN\Desktop\Sidehustle\New folder"
```

2. **Install dependencies:**
```powershell
npm install
```

3. **Install server dependencies (optional for future sync):**
```powershell
cd server
npm install
cd ..
```

## 🚀 Running the Application

### Development Mode (Web App)
```powershell
npm run dev
```
Access at: http://localhost:5173

### Production Build (Web)
```powershell
npm run build
npm run preview
```

### Desktop App Development
```powershell
npm run electron:dev
```

### Desktop App Production Build
```powershell
npm run electron:build
```
Packaged apps will be in `dist-electron/` folder.

### Backend Server (Future Sync)
```powershell
cd server
npm run dev
```
API Server at: http://localhost:3001

## 🔐 Default Login Credentials

**Owner Account:**
- Email: `owner@medicalstore.com`
- Password: `admin123`

**Note:** Change these credentials immediately in production!

## 📱 User Roles

### Owner
- Full system access
- Manage users
- Configure system settings
- Create/edit message templates
- Manage customers
- Send reminders
- View all reports and logs

### Co-worker
- View customers
- Send reminders
- View dashboard
- Cannot modify templates, users, or settings

## 🎯 Key Features Explained

### 1. Customer Management
- Add customers with phone, email, preferred language
- Track due amounts and purchase history
- Enable/disable reminders per customer
- Import/export customer data (UI ready, implementation pending)

### 2. Message Templates
- Create templates for SMS, WhatsApp, and Email
- Multi-language support (English, Hindi, Marathi)
- Placeholder system: `{{name}}`, `{{amount}}`, `{{date}}`, `{{storeName}}`
- Preview templates before sending
- Duplicate and modify existing templates

### 3. Channel Bridge System
The messaging system is modular and ready for integration:

**Current State (MVP):**
- Simulates message sending with console logs
- Complete logging and audit trail
- All business logic implemented

**Ready for Integration:**
- SMS: Twilio, AWS SNS, or any SMS gateway
- WhatsApp: WhatsApp Business API
- Email: SMTP, SendGrid, AWS SES

Integration points are clearly marked in `src/services/channelBridge.ts`

### 4. Dashboard
- Real-time metrics
- Filter by day, week, month, year
- Overdue payments tracking
- Recent message logs
- Customer search and filtering

### 5. Security Features
- Role-based access control
- Audit logging for all critical actions
- Session management
- Data isolation per user

## 🔧 Configuration

### System Settings (Owner Only)
Navigate to Settings → Store Settings:
- Store name, phone, email, address
- Default language
- Automatic reminder configuration

### Message Template Placeholders

Available placeholders:
- `{{name}}` - Customer name
- `{{amount}}` - Due amount
- `{{date}}` - Current date
- `{{storeName}}` - Your store name
- `{{storePhone}}` - Store phone number
- `{{storeEmail}}` - Store email

## 📊 Database Structure

### Offline-First Design
All data is stored locally in IndexedDB using Dexie:
- Instant access, no network required
- Automatic persistence
- Cross-tab synchronization
- Ready for cloud sync layer

### Future Cloud Sync
The architecture supports adding:
- Conflict resolution
- Incremental sync
- Multi-device support
- Automatic backups

## 🛠️ Extending the System

### Adding Real SMS/WhatsApp/Email Integration

1. **Open** `src/services/channelBridge.ts`
2. **Find** the TODO comments in each channel adapter
3. **Add** your API credentials and implementation
4. **Example for Twilio SMS:**

```typescript
// In SMSChannel.send()
if (this.apiKey && this.apiEndpoint) {
  const response = await fetch(this.apiEndpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      to: recipient,
      message: message
    })
  });
  
  const data = await response.json();
  return {
    success: response.ok,
    messageId: data.messageId,
    deliveryStatus: 'sent'
  };
}
```

### Adding Cloud Sync

1. **Implement backend** in `server/index.ts`
2. **Add database** (PostgreSQL, MongoDB, etc.)
3. **Create sync service** in frontend
4. **Add conflict resolution logic**

## 📱 PWA Features

The app is PWA-ready:
- Installable on mobile devices
- Offline functionality
- Service worker for caching
- App manifest configured

**To test PWA:**
1. Build the app: `npm run build`
2. Serve with HTTPS (required for PWA)
3. Open in mobile browser
4. Add to home screen

## 🎨 Customization

### Theming
- Modify colors in `tailwind.config.js`
- Primary color: Blue (customizable)
- Supports dark mode (can be added)

### Branding
- Update store logo in `public/` folder
- Modify app name in `index.html` and `vite.config.ts`
- Change window title in `electron/main.js`

## 🧪 Testing

### Manual Testing Checklist
- [ ] Login with owner account
- [ ] Add customers
- [ ] Create message templates
- [ ] Send test reminders
- [ ] Check message logs
- [ ] Test role-based access (create co-worker)
- [ ] Verify offline functionality
- [ ] Test on mobile browser

## 📈 Future Enhancements

### Planned Features
1. **Automated Reminders**: Schedule-based automatic sending
2. **Analytics & Reports**: Advanced reporting with charts
3. **Payment Tracking**: Record payments and generate receipts
4. **Contact Import**: Mobile contact sync
5. **Bulk Operations**: Mass import/export with Excel
6. **Cloud Backup**: Automatic data backup
7. **Multi-Store**: Support for multiple store locations
8. **Real API Integration**: Pre-configured integrations for popular services

## 🤝 Support

### Common Issues

**Database initialization fails:**
- Clear IndexedDB in browser DevTools
- Refresh the page

**Electron app won't start:**
- Ensure web app is built: `npm run build`
- Check Electron is installed: `npm install electron`

**Build errors:**
- Delete `node_modules` and reinstall
- Clear npm cache: `npm cache clean --force`

## 📄 License

MIT License - Feel free to use and modify for your needs.

## 🙏 Credits

Built with ❤️ using modern web technologies for the Indian medical store community.

---

**Version:** 1.0.0  
**Last Updated:** January 2026  
**Status:** Production Ready (MVP with simulated messaging)
