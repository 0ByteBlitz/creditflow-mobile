import { Platform } from 'react-native';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// API Configuration
const API_URL = __DEV__
    ? Platform.OS === 'android'
        ? 'http://10.0.2.2:8000'
        : 'http://localhost:8000'
    : 'https://api.creditflow.app';

// Create axios instance
const apiClient = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add auth token to all requests
apiClient.interceptors.request.use(
    async (config) => {
        try {
            const token = await SecureStore.getItemAsync('auth_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Error retrieving auth token:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle errors globally
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        if (error.response) {
            const errorMessage = error.response.data?.detail || error.response.statusText;

            // Don't log "insufficient data" as an error - it's expected for new users
            if (errorMessage?.includes('Insufficient data') || errorMessage?.includes('no transactions')) {
                // Silently pass through - the specific handler will deal with it
                return Promise.reject(error);
            }

            console.error('API Error Response:', {
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data,
                url: error.config?.url
            });

            // Handle 401 Unauthorized - Token expired or invalid
            if (error.response.status === 401) {
                console.warn('401 Unauthorized - clearing token');
                try {
                    await SecureStore.deleteItemAsync('auth_token');
                    // TODO: Navigate to login screen
                    // This will be handled by the auth store
                } catch (e) {
                    console.error('Error clearing auth token:', e);
                }
            }

            // Handle other HTTP errors
            console.error('API Error:', errorMessage);
        } else if (error.request) {
            // Network error
            console.error('Network Error:', error.message);
        } else {
            console.error('Error:', error.message);
        }

        return Promise.reject(error);
    }
);

export default apiClient;
