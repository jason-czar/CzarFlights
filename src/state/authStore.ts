import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });

        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1000));

          // For demo purposes, accept any email/password
          // In production, this would call a real auth API
          const user: User = {
            id: `user-${Date.now()}`,
            email,
            name: email.split("@")[0],
            createdAt: new Date().toISOString(),
          };

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw new Error("Login failed. Please check your credentials.");
        }
      },

      register: async (name: string, email: string, password: string, phone?: string) => {
        set({ isLoading: true });

        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1000));

          // For demo purposes, create user immediately
          // In production, this would call a real auth API
          const user: User = {
            id: `user-${Date.now()}`,
            email,
            name,
            phone,
            createdAt: new Date().toISOString(),
          };

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw new Error("Registration failed. Please try again.");
        }
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      updateProfile: (updates: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...updates },
          });
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
