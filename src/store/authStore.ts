import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/client';
import { User, AuthResponse } from '../types';
import { useScoreStore } from './scoreStore';
import { useAccountStore } from './accountStore';
import { useTransactionStore } from './transactionStore';

interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    loading: boolean;
    error: string | null;

    // Actions
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, password: string, fullName: string) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    isAuthenticated: false,
    user: null,
    loading: true,
    error: null,

    login: async (email: string, password: string) => {
        try {
            set({ loading: true, error: null });

            const response = await apiClient.post<AuthResponse>('/user/login', {
                email,
                password,
            });

            const { token, user } = response.data;

            // Store token securely
            await SecureStore.setItemAsync('auth_token', token);

            set({
                isAuthenticated: true,
                user,
                loading: false,
                error: null,
            });
        } catch (error: any) {
            const errorMessage = error.response?.data?.detail || 'Login failed';
            set({
                error: errorMessage,
                loading: false,
                isAuthenticated: false,
            });
            throw error;
        }
    },

    signup: async (email: string, password: string, fullName: string) => {
        try {
            set({ loading: true, error: null });

            const response = await apiClient.post<AuthResponse>('/user/signup', {
                email,
                password,
                full_name: fullName,
            });

            const { token, user } = response.data;

            // Store token securely
            await SecureStore.setItemAsync('auth_token', token);

            set({
                isAuthenticated: true,
                user,
                loading: false,
                error: null,
            });
        } catch (error: any) {
            const errorMessage = error.response?.data?.detail || 'Signup failed';
            set({
                error: errorMessage,
                loading: false,
                isAuthenticated: false,
            });
            throw error;
        }
    },



    logout: async () => {
        try {
            // Clear token from secure storage
            await SecureStore.deleteItemAsync('auth_token');

            // Clear all other stores
            useScoreStore.getState().clearScore();
            useAccountStore.getState().clearAccounts();
            useTransactionStore.getState().clearTransactions();

            set({
                isAuthenticated: false,
                user: null,
                error: null,
            });
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

    checkAuth: async () => {
        try {
            const token = await SecureStore.getItemAsync('auth_token');

            if (token) {
                // Verify token with backend
                const response = await apiClient.get<User>('/user/me');

                set({
                    isAuthenticated: true,
                    user: response.data,
                    loading: false,
                });
            } else {
                set({ loading: false, isAuthenticated: false });
            }
        } catch (error) {
            // Token invalid or expired
            console.log('checkAuth failed, logging out...');
            await get().logout(); // Use logout to clear everything
            set({ loading: false });
        }
    },

    clearError: () => set({ error: null }),
}));
