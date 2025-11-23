import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { RootStackParamList } from './types';
import * as Linking from 'expo-linking';

// Import screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import MainTabNavigator from './MainTabNavigator';
import SettingsScreen from '../screens/settings/SettingsScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import SpendingCategoriesScreen from '../screens/analytics/SpendingCategoriesScreen';
import InsightsScreen from '../screens/analytics/InsightsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
    prefixes: [Linking.createURL('/'), 'creditflow://'],
    config: {
        screens: {
            MainTab: {
                screens: {
                    BankAccounts: 'bank-accounts',
                },
            },
        },
    },
} as any;

export default function AppNavigator() {
    const { isAuthenticated, loading, checkAuth } = useAuthStore();

    useEffect(() => {
        checkAuth();
    }, []);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#7C3AED" />
            </View>
        );
    }

    return (
        <NavigationContainer linking={linking}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!isAuthenticated ? (
                    // Auth Stack
                    <>
                        <Stack.Screen name="Welcome" component={WelcomeScreen} />
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Signup" component={SignupScreen} />
                    </>
                ) : (
                    // Main Stack
                    <>
                        <Stack.Screen name="MainTab" component={MainTabNavigator} />
                        {/* Modal screens that should be pushed on top of tabs */}
                        <Stack.Screen name="SpendingCategories" component={SpendingCategoriesScreen} />
                        <Stack.Screen name="Insights" component={InsightsScreen} />
                        <Stack.Screen name="Settings" component={SettingsScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAFAFA',
    },
});
