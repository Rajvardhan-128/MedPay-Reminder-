# Quick Start Guide

Welcome to Medical Store Reminder! This guide will help you get started quickly.

## 🚀 Installation (5 minutes)

### Step 1: Install Dependencies
```powershell
npm install
```

Wait for all packages to download and install.

### Step 2: Start the Application
```powershell
npm run dev
```

The application will open at `http://localhost:5173`

### Step 3: Login
Use the default credentials:
- **Email**: owner@medicalstore.com
- **Password**: admin123

## 📝 First Steps (10 minutes)

### 1. Configure Store Settings
1. Click **Settings** in the sidebar
2. Go to **Store Settings** tab
3. Enter your store name, phone, and address
4. Click **Save Settings**

### 2. Add Your First Customer
1. Click **Customers** in the sidebar
2. Click **Add Customer** button
3. Fill in:
   - Name
   - Phone number
   - Preferred language (English/Hindi/Marathi)
   - Due amount (if any)
4. Click **Add Customer**

### 3. Create a Message Template (Optional)
Default templates are already created, but you can customize:
1. Click **Templates** in the sidebar
2. Click on any template to preview
3. Click **Edit** to modify
4. Use placeholders: `{{name}}`, `{{amount}}`, `{{date}}`

### 4. Send Your First Reminder
1. Click **Messages** in the sidebar
2. Select customers from the list
3. Choose a message template
4. Click **Send** button
5. Check the console or Recent Messages section for results

## ✅ What You Can Do Now

### For Store Owners
- ✅ Manage customers and their dues
- ✅ Create and customize message templates
- ✅ Send payment reminders (simulated)
- ✅ View dashboard analytics
- ✅ Add co-worker users
- ✅ Configure system settings

### For Co-workers
- ✅ View customers
- ✅ Send reminders to customers
- ✅ View dashboard

## 🎯 Next Steps

### To Use Real Messaging (SMS/WhatsApp/Email)
1. Get API credentials from your provider:
   - **SMS**: Twilio, AWS SNS
   - **WhatsApp**: WhatsApp Business API
   - **Email**: Gmail, SendGrid, AWS SES

2. Open `src/services/channelBridge.ts`

3. Find the TODO comments and add your API integration

4. Test with real phone numbers/emails

### To Deploy as Desktop App
```powershell
npm run electron:build
```
Find the installer in `dist-electron/` folder

### To Enable PWA (Mobile)
1. Build the app:
```powershell
npm run build
```

2. Serve over HTTPS (required for PWA)

3. Open on mobile browser

4. Click "Add to Home Screen"

## 🔧 Common Tasks

### Add More Users
1. Go to **Settings** → **User Management**
2. Click **Add User**
3. Fill in details and select role
4. User can now login with their credentials

### Import Customers
Currently manual entry. Bulk import feature coming soon!

### View Message History
- Go to **Messages** screen
- Scroll down to "Recent Messages"
- See all sent messages with status

### Change Your Password
Currently passwords are stored in database. To change:
1. Open browser DevTools (F12)
2. Go to Application → IndexedDB → users
3. Edit your user record (in production, add UI for this)

## 🆘 Troubleshooting

### App won't start
```powershell
# Clear cache and reinstall
rm -rf node_modules
npm install
npm run dev
```

### Database issues
1. Open DevTools (F12)
2. Go to Application → IndexedDB
3. Delete `MedicalStoreDB`
4. Refresh page (database will reinitialize)

### Build fails
```powershell
# Check for TypeScript errors
npx tsc --noEmit

# If no errors, try clean build
npm run build
```

## 📚 Learn More

- **Full Documentation**: See `README.md`
- **Code Structure**: See `STRUCTURE.md`
- **Development Guide**: See `DEVELOPMENT.md`

## 💡 Tips

1. **Data is Local**: Everything is stored in your browser's IndexedDB
2. **Offline First**: App works completely offline
3. **Multi-language**: Set customer language for automatic template selection
4. **Role-based**: Owners have full access, co-workers have limited access
5. **Audit Trail**: All important actions are logged

## 🎉 You're Ready!

Start managing your customers and sending reminders. The system is designed to be intuitive and business-friendly.

**Need Help?** Check the documentation files or inspect the code comments.

---

**Current Version**: 1.0.0 (MVP)  
**Status**: ✅ Fully functional with simulated messaging  
**Ready for**: Real API integration
