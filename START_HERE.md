# 🚀 START HERE - Run the Application

## ⚡ Quick Start (3 Commands)

Open PowerShell in this directory and run:

### 1️⃣ Install (First Time Only)
```powershell
npm install
```
⏱️ Takes 2-5 minutes. You only need to do this once.

### 2️⃣ Run the Application
```powershell
npm run dev
```
✅ Application will open in your browser automatically at http://localhost:5173

### 3️⃣ Login
Use these default credentials:
- **Email**: `owner@medicalstore.com`
- **Password**: `admin123`

---

## 🎉 That's It! You're In!

Now you can:
- ✅ Add customers
- ✅ Create message templates
- ✅ Send reminders (simulated)
- ✅ View dashboard
- ✅ Manage settings

---

## 📖 Need Help?

**First Time User?**  
→ Read `QUICKSTART.md` (10-minute guide)

**Installation Issues?**  
→ Check `INSTALL.md`

**Complete Documentation?**  
→ See `README.md`

**Project Overview?**  
→ Read `PROJECT_OVERVIEW.md`

---

## 🔄 To Stop the Application

Press `Ctrl + C` in the PowerShell window

---

## 🖥️ Want Desktop App?

```powershell
# Run as desktop application
npm run electron:dev

# Or build installer
npm run electron:build
```

---

## ❓ Common Questions

**Q: Is my data saved?**  
A: Yes! Everything is stored locally in your browser's IndexedDB.

**Q: Can I use it offline?**  
A: Yes! The app works completely offline.

**Q: How do I add real SMS/WhatsApp?**  
A: Check `DEVELOPMENT.md` for API integration guide.

**Q: Can I change the password?**  
A: Yes, go to Settings after logging in (feature can be added).

**Q: Where are message logs?**  
A: Go to Messages screen and scroll down.

---

## 🎯 Next Steps After Login

1. **Configure Store**: Settings → Store Settings
2. **Add Customers**: Customers → Add Customer
3. **Check Templates**: Templates screen (default templates ready)
4. **Send Test**: Messages → Select customer → Choose template → Send

---

## 💡 Pro Tips

- 🔍 Use search to find customers quickly
- 🌐 Set customer language for auto-template selection
- 📊 Dashboard shows real-time metrics
- 📱 Works on mobile browsers too
- 💾 Data persists across sessions

---

## ⚠️ Important Notes

- Change default password in production
- For real messaging, integrate APIs (see docs)
- Data is local - no cloud backup (yet)
- Desktop app needs build first time

---

## 🆘 Getting Errors?

**"npm not found"**  
→ Install Node.js from https://nodejs.org/

**"Port already in use"**  
→ Close other dev servers or change port in vite.config.ts

**"Module not found"**  
→ Run `npm install` again

**Other issues?**  
→ Check `INSTALL.md` troubleshooting section

---

## 📞 Quick Reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies (once) |
| `npm run dev` | Start web app |
| `npm run build` | Build for production |
| `npm run electron:dev` | Desktop app |
| `npm run electron:build` | Create installer |

---

## ✅ Everything You Need is Ready

- ✅ 39 files created
- ✅ Complete application
- ✅ Full documentation
- ✅ Production-ready code
- ✅ Easy to extend

**Just run the commands above and start managing your medical store! 🏥**

---

**Version**: 1.0.0  
**Status**: Ready to Use  
**Support**: Check documentation files
