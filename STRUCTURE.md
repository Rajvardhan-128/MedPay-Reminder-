# Project Structure

```
medical-store-reminder/
├── electron/                   # Electron desktop app
│   ├── main.js                # Main process
│   └── preload.js             # Preload script
│
├── public/                    # Static assets
│   ├── icon.png              # App icon
│   ├── icon-192.png          # PWA icon (192x192)
│   ├── icon-512.png          # PWA icon (512x512)
│   └── logo.svg              # App logo
│
├── server/                    # Backend API (future sync)
│   ├── index.ts              # Express server
│   ├── package.json          # Server dependencies
│   └── tsconfig.json         # TypeScript config
│
├── src/                       # Frontend source
│   ├── components/           # Reusable components
│   │   ├── auth/
│   │   │   └── ProtectedRoute.tsx
│   │   └── layout/
│   │       └── MainLayout.tsx
│   │
│   ├── database/             # Database layer
│   │   └── db.ts            # Dexie database setup
│   │
│   ├── screens/              # Main application screens
│   │   ├── LoginScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── CustomersScreen.tsx
│   │   ├── MessagesScreen.tsx
│   │   ├── TemplatesScreen.tsx
│   │   └── SettingsScreen.tsx
│   │
│   ├── services/             # Business logic
│   │   ├── templateEngine.ts    # Template rendering
│   │   └── channelBridge.ts     # Message sending
│   │
│   ├── stores/               # State management
│   │   └── authStore.ts     # Authentication state
│   │
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
│
├── .eslintrc.cjs            # ESLint configuration
├── .gitignore               # Git ignore rules
├── index.html               # HTML entry point
├── package.json             # Project dependencies
├── postcss.config.js        # PostCSS config
├── tailwind.config.js       # Tailwind CSS config
├── tsconfig.json            # TypeScript config
├── tsconfig.node.json       # Node TypeScript config
├── vite.config.ts           # Vite configuration
└── README.md                # This file
```

## Key Directories

### `/src/components`
Reusable React components that are used across multiple screens.

### `/src/screens`
Full-page components representing major application views.

### `/src/database`
Database schema and Dexie configuration for IndexedDB.

### `/src/services`
Business logic services isolated from UI components:
- Template rendering engine
- Multi-channel message sending
- Future: Sync service, backup service

### `/src/stores`
Zustand stores for global state management.

### `/electron`
Electron main process files for desktop app packaging.

### `/server`
Backend API skeleton ready for future cloud sync implementation.

## File Naming Conventions

- **Components**: PascalCase with `.tsx` extension
- **Services**: camelCase with `.ts` extension
- **Screens**: PascalCase with `Screen` suffix
- **Types**: Defined inline or in component files

## Import Structure

```typescript
// External libraries
import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';

// Database and types
import { db, Customer } from '@/database/db';

// Stores and context
import { useAuthStore } from '@/stores/authStore';

// Services
import { channelBridge } from '@/services/channelBridge';

// Components
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
```

## Adding New Features

### New Screen
1. Create file in `/src/screens/`
2. Add route in `App.tsx`
3. Add navigation link in `MainLayout.tsx`

### New Service
1. Create file in `/src/services/`
2. Export functions or classes
3. Import where needed

### New Database Table
1. Add interface in `db.ts`
2. Add to database schema
3. Increment database version
4. Add to `MedicalStoreDB` class
