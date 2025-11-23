import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useNavigation } from '@react-navigation/native';
import Card from '../../components/common/Card';

export default function ProfileScreen() {
    const { user, logout } = useAuthStore();
    const navigation = useNavigation<any>();

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        // Navigation will be handled by AppNavigator based on auth state
                    }
                }
            ]
        );
    };

    const MenuItem = ({ icon, title, onPress, danger = false }: any) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={styles.menuLeft}>
                <Ionicons name={icon} size={22} color={danger ? '#EF4444' : '#6B7280'} />
                <Text style={[styles.menuText, danger && styles.dangerText]}>{title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView>
                <View style={styles.header}>
                    <Text style={styles.title}>Profile</Text>
                </View>

                {/* User Info Card */}
                <Card style={styles.profileCard}>
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatar}>
                            <Ionicons name="person" size={48} color="#6366F1" />
                        </View>
                    </View>
                    <Text style={styles.userName}>{user?.full_name}</Text>
                    <Text style={styles.userEmail}>{user?.email}</Text>
                </Card>

                {/* Account Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>ACCOUNT</Text>
                    <Card style={styles.menuCard}>
                        <MenuItem
                            icon="person-outline"
                            title="Personal Information"
                            onPress={() => Alert.alert('Coming Soon', 'Edit profile feature will be available soon')}
                        />
                        <MenuItem
                            icon="card-outline"
                            title="Linked Bank Accounts"
                            onPress={() => navigation.navigate('MainTab', { screen: 'BankAccounts' })}
                        />
                        <MenuItem
                            icon="notifications-outline"
                            title="Notifications"
                            onPress={() => Alert.alert('Coming Soon', 'Notification settings will be available soon')}
                        />
                        <MenuItem
                            icon="settings-outline"
                            title="App Settings"
                            onPress={() => navigation.navigate('Settings')}
                        />
                    </Card>
                </View>

                {/* Logout */}
                <Card style={styles.menuCard}>
                    <MenuItem
                        icon="log-out-outline"
                        title="Logout"
                        onPress={handleLogout}
                        danger
                    />
                </Card>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Version 1.0.0</Text>
                    <Text style={styles.footerText}>© 2025 CreditFlow</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        paddingHorizontal: 24,
        paddingVertical: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#111827',
    },
    profileCard: {
        marginHorizontal: 24,
        marginBottom: 24,
        padding: 24,
        alignItems: 'center',
    },
    avatarContainer: {
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: {
        fontSize: 20,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
        color: '#6B7280',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: '#9CA3AF',
        marginLeft: 24,
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    menuCard: {
        marginHorizontal: 24,
        padding: 0,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    menuText: {
        fontSize: 16,
        color: '#1F2937',
        fontWeight: '500',
    },
    dangerText: {
        color: '#EF4444',
    },
    footer: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    footerText: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 4,
    },
});
