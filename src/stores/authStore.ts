import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db, User } from '../database/db';

/**
 * Authentication State Interface
 */
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
}

/**
 * Authentication Store
 * Manages user authentication state using Zustand
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      /**
       * Login user
       */
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });

        try {
          // Find user by email
          const user = await db.users
            .where('email')
            .equalsIgnoreCase(email)
            .first();

          if (!user) {
            set({ error: 'Invalid email or password', isLoading: false });
            return false;
          }

          // Check if user is active
          if (!user.isActive) {
            set({ error: 'Account is deactivated. Contact administrator.', isLoading: false });
            return false;
          }

          // Verify password (in production, use bcrypt)
          if (user.password !== password) {
            set({ error: 'Invalid email or password', isLoading: false });
            return false;
          }

          // Log successful login
          await db.addAuditLog(user.id!, 'login', undefined, undefined, {
            timestamp: new Date().toISOString()
          });

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null
          });

          return true;
        } catch (error) {
          console.error('Login error:', error);
          set({
            error: 'Login failed. Please try again.',
            isLoading: false
          });
          return false;
        }
      },

      /**
       * Logout user
       */
      logout: async () => {
        const { user } = get();
        
        if (user?.id) {
          await db.addAuditLog(user.id, 'logout');
        }

        set({
          user: null,
          isAuthenticated: false,
          error: null
        });
      },

      /**
       * Check authentication status
       */
      checkAuth: async () => {
        const { user } = get();
        
        if (user?.id) {
          // Verify user still exists and is active
          const currentUser = await db.users.get(user.id);
          
          if (!currentUser || !currentUser.isActive) {
            set({
              user: null,
              isAuthenticated: false
            });
          }
        }
      },

      /**
       * Update user profile
       */
      updateProfile: async (updates: Partial<User>) => {
        const { user } = get();
        
        if (!user?.id) {
          throw new Error('No user logged in');
        }

        await db.users.update(user.id, {
          ...updates,
          updatedAt: new Date()
        });

        const updatedUser = await db.users.get(user.id);
        
        if (updatedUser) {
          set({ user: updatedUser });
          
          await db.addAuditLog(
            user.id,
            'profile_updated',
            'user',
            user.id,
            { updates }
          );
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);

/**
 * Hook to check if user has specific role
 */
export const useHasRole = (role: 'owner' | 'co-worker') => {
  const user = useAuthStore((state) => state.user);
  return user?.role === role;
};

/**
 * Hook to check if user is owner
 */
export const useIsOwner = () => {
  return useHasRole('owner');
};

/**
 * Hook to require authentication
 */
export const useRequireAuth = () => {
  const { isAuthenticated, user } = useAuthStore();
  return { isAuthenticated, user };
};
