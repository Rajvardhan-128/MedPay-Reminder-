# Development Guide

## Getting Started with Development

### 1. Environment Setup

```powershell
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

### 2. Database Exploration

The app uses IndexedDB. To inspect the database:
1. Open Chrome DevTools (F12)
2. Go to Application tab
3. Expand IndexedDB
4. Browse `MedicalStoreDB`

### 3. Code Organization

**Follow these principles:**
- Keep components small and focused
- Use TypeScript strictly
- Add comments for complex logic
- Follow existing naming patterns

### 4. Adding New Features

#### Example: Adding a new customer field

**Step 1:** Update database schema in `src/database/db.ts`
```typescript
export interface Customer {
  // ... existing fields
  newField: string;
}
```

**Step 2:** Update version and migration
```typescript
this.version(2).stores({
  customers: '++id, name, phone, email, ..., newField'
});
```

**Step 3:** Update UI in `CustomersScreen.tsx`
```typescript
// Add to form
<input
  type="text"
  value={formData.newField}
  onChange={(e) => setFormData({ ...formData, newField: e.target.value })}
/>
```

## Testing

### Manual Testing Flow

1. **Login** with default credentials
2. **Add Customer**: Create test customer with dues
3. **Create Template**: Make a message template
4. **Send Message**: Test message sending (check console)
5. **Check Logs**: Verify in Messages screen
6. **Test Offline**: Disconnect network, verify app works
7. **Test Roles**: Create co-worker, test access restrictions

### Browser Testing

Test on:
- Chrome/Edge (primary)
- Firefox
- Safari (if available)
- Mobile browsers (Chrome/Safari)

## Integration Checklist

### SMS Integration (Twilio Example)

1. **Sign up** for Twilio account
2. **Get credentials**: Account SID, Auth Token, Phone Number
3. **Update** `src/services/channelBridge.ts`:

```typescript
// In SMSChannel constructor
constructor(config?: { apiKey?: string; apiEndpoint?: string }) {
  this.apiKey = config?.apiKey || process.env.TWILIO_AUTH_TOKEN;
  this.apiEndpoint = config?.apiEndpoint || 'https://api.twilio.com/2010-04-01/Accounts/YOUR_ACCOUNT_SID/Messages.json';
}

// In send method
const response = await fetch(this.apiEndpoint!, {
  method: 'POST',
  headers: {
    'Authorization': 'Basic ' + btoa(`${ACCOUNT_SID}:${this.apiKey}`),
    'Content-Type': 'application/x-www-form-urlencoded'
  },
  body: new URLSearchParams({
    To: recipient,
    From: process.env.TWILIO_PHONE_NUMBER!,
    Body: message
  })
});
```

4. **Test** with real phone number
5. **Handle errors** appropriately

### WhatsApp Integration

1. **Apply** for WhatsApp Business API access
2. **Get** Phone Number ID and Access Token
3. **Update** `WhatsAppChannel` similar to SMS
4. **Follow** WhatsApp template guidelines

### Email Integration

1. **Choose** provider (Gmail, SendGrid, AWS SES)
2. **Get** SMTP credentials or API keys
3. **Update** `EmailChannel` with provider details
4. **Test** with real email addresses

## Performance Optimization

### Database
- Use indexes for frequently queried fields
- Limit query results when displaying lists
- Use `useLiveQuery` sparingly for large datasets

### UI
- Implement virtual scrolling for large lists
- Lazy load components
- Optimize images
- Use React.memo for expensive components

## Security Best Practices

1. **Never commit** `.env` file
2. **Hash passwords** before storing (use bcrypt)
3. **Validate** all user inputs
4. **Sanitize** data before database operations
5. **Use HTTPS** in production
6. **Implement** rate limiting for API calls
7. **Add** CSRF protection for forms

## Building for Production

### Web App
```powershell
npm run build
# Output in dist/
```

### Electron App
```powershell
npm run electron:build
# Output in dist-electron/
```

### Server
```powershell
cd server
npm run build
# Output in server/dist/
```

## Debugging Tips

### Common Issues

**"Database not initialized"**
- Check browser console
- Clear IndexedDB and refresh

**"Component not rendering"**
- Check React DevTools
- Verify data flow with console.logs

**"Build fails"**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npx tsc --noEmit`

### Debug Tools

**React DevTools**: Install browser extension  
**Redux DevTools**: For Zustand (configure in store)  
**Network Tab**: Monitor API calls (future)  
**Console**: Use liberally during development

## Code Style

### TypeScript
```typescript
// Use interfaces for data structures
interface MyData {
  id: number;
  name: string;
}

// Use type for unions
type Status = 'pending' | 'sent' | 'failed';

// Explicit return types for functions
async function fetchData(): Promise<MyData[]> {
  // ...
}
```

### React Components
```typescript
// Functional components with TypeScript
interface Props {
  title: string;
  onSave: () => void;
}

export const MyComponent: React.FC<Props> = ({ title, onSave }) => {
  // ...
};
```

### Styling
- Use Tailwind utilities first
- Extract repeated patterns to components
- Follow mobile-first approach

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

### Commit Message Format
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting
- `refactor:` Code restructuring
- `test:` Adding tests
- `chore:` Maintenance

## Deployment

### Web App (Static Hosting)
- Build: `npm run build`
- Deploy `dist/` to Netlify, Vercel, or similar
- Configure environment variables

### Desktop App
- Build for each platform
- Sign applications (production)
- Distribute via direct download or auto-updater

### Backend
- Deploy to VPS, AWS, Azure, or Heroku
- Set environment variables
- Configure HTTPS
- Setup monitoring

## Support & Resources

- **Dexie Docs**: https://dexie.org/
- **React Docs**: https://react.dev/
- **Electron Docs**: https://electronjs.org/
- **Tailwind Docs**: https://tailwindcss.com/

---

Happy coding! 🚀
