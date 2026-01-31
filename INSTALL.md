# Medical Store Reminder - Installation & Setup

## System Requirements

- Windows 10/11, macOS 10.13+, or Linux
- Node.js 18.0.0 or higher
- npm 8.0.0 or higher
- 4GB RAM minimum
- 500MB free disk space

## Quick Installation

### Step 1: Verify Prerequisites

Check if Node.js is installed:
```powershell
node --version
npm --version
```

If not installed, download from: https://nodejs.org/

### Step 2: Navigate to Project
```powershell
cd "c:\Users\ADMIN\Desktop\Sidehustle\New folder"
```

### Step 3: Install Dependencies
```powershell
npm install
```

This will install all required packages. It may take 2-5 minutes.

### Step 4: Start the Application
```powershell
npm run dev
```

### Step 5: Open in Browser
The app will automatically open at: http://localhost:5173

If not, open your browser and navigate to that URL.

### Step 6: Login
Use the default credentials:
- **Email**: owner@medicalstore.com
- **Password**: admin123

## 🎉 You're Done!

The application is now running. You can:
- Add customers
- Create message templates
- Send reminders (simulated)
- Manage settings

## Build for Production

### Web Application
```powershell
npm run build
```
Output will be in `dist/` folder

### Desktop Application
```powershell
npm run electron:build
```
Installer will be in `dist-electron/` folder

## Optional: Install Server (Future Sync)

```powershell
cd server
npm install
npm run dev
```

Server will run on: http://localhost:3001

## Troubleshooting

### Issue: "npm not found"
**Solution**: Install Node.js from https://nodejs.org/

### Issue: "npm install" fails
**Solution**: 
```powershell
# Clear npm cache
npm cache clean --force

# Try again
npm install
```

### Issue: Port 5173 already in use
**Solution**: 
```powershell
# Stop other applications using the port
# Or edit vite.config.ts to use different port
```

### Issue: "Cannot find module"
**Solution**:
```powershell
# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

### Issue: Electron won't start
**Solution**:
```powershell
# Ensure web app is built first
npm run build

# Then run electron
npm run electron:dev
```

## Database Location

The application stores data in your browser's IndexedDB:
- **Database Name**: MedicalStoreDB
- **Location**: Browser storage (check DevTools → Application → IndexedDB)

To reset database:
1. Open DevTools (F12)
2. Go to Application → IndexedDB
3. Delete MedicalStoreDB
4. Refresh page

## Support

- Check `README.md` for full documentation
- See `QUICKSTART.md` for quick start guide
- Read `DEVELOPMENT.md` for development info
- Review `IMPLEMENTATION.md` for implementation details

## Security Notes

⚠️ **Important for Production:**
1. Change default login credentials
2. Implement password hashing (bcrypt)
3. Use HTTPS in production
4. Add proper authentication for API

## Next Steps

After installation:
1. Configure store settings (Settings → Store Settings)
2. Add your customers
3. Customize message templates
4. Send test reminders
5. Integrate real SMS/WhatsApp/Email APIs (optional)

## Updating the Application

```powershell
# Pull latest changes (if using git)
git pull

# Reinstall dependencies
npm install

# Restart the application
npm run dev
```

## Uninstallation

To remove the application:
1. Delete the project folder
2. Clear browser data (IndexedDB) if needed

## Getting Help

If you encounter issues:
1. Check the console for error messages (F12)
2. Review the documentation files
3. Check the code comments
4. Inspect the browser's Application tab for database

---

**Version**: 1.0.0  
**Last Updated**: January 2026  
**License**: MIT
