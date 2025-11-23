import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import Card from '../../components/common/Card';

export default function SettingsScreen() {
    const { logout } = useAuthStore();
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
                    }
                }
            ]
        );
    };

    const MenuItem = ({ icon, title, subtitle, onPress }: any) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={styles.menuLeft}>
                <Ionicons name={icon} size={22} color="#6B7280" />
                <View style={styles.menuTextContainer}>
                    <Text style={styles.menuText}>{title}</Text>
                    {subtitle && <Text style={styles.menuSubtext}>{subtitle}</Text>}
                </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView>
                <View style={styles.header}>
                    <Text style={styles.title}>Settings</Text>
                </View>

                {/* App Preferences */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>PREFERENCES</Text>
                    <Card style={styles.menuCard}>
                        <MenuItem
                            icon="notifications-outline"
                            title="Notifications"
                            subtitle="Manage notification preferences"
                            onPress={() => Alert.alert('Coming Soon', 'Notification settings will be available soon')}
                        />
                        <MenuItem
                            icon="moon-outline"
                            title="Appearance"
                            subtitle="Light mode"
                            onPress={() => Alert.alert('Coming Soon', 'Theme settings will be available soon')}
                        />
                        <MenuItem
                            icon="language-outline"
                            title="Language"
                            subtitle="English"
                            onPress={() => Alert.alert('Coming Soon', 'Language settings will be available soon')}
                        />
                    </Card>
                </View>

                {/* Data & Privacy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>DATA & PRIVACY</Text>
                    <Card style={styles.menuCard}>
                        <MenuItem
                            icon="shield-checkmark-outline"
                            title="Privacy Policy"
                            onPress={() => Alert.alert('Privacy Policy', 'Your data is encrypted and secure. We never share your information.')}
                        />
                        <MenuItem
                            icon="document-text-outline"
                            title="Terms of Service"
                            onPress={() => Alert.alert('Terms of Service', 'Please read our terms and conditions.')}
                        />
                        <MenuItem
                            icon="finger-print-outline"
                            title="Data Usage"
                            subtitle="Last synced: Today"
                            onPress={() => Alert.alert('Data Usage', '90 days of transaction data analyzed')}
                        />
                    </Card>
                </View>

                {/* Support & About */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>SUPPORT</Text>
                    <Card style={styles.menuCard}>
                        <MenuItem
                            icon="help-circle-outline"
                            title="Help Center"
                            onPress={() => Alert.alert('Help', 'Visit our help center for support')}
                        />
                        <MenuItem
                            icon="information-circle-outline"
                            title="About Open Score"
                            onPress={() => Alert.alert('Open Score', 'Open Score is a transparent credit scoring system based on your banking data.')}
                        />
                        <MenuItem
                            icon="bug-outline"
                            title="Report a Problem"
                            onPress={() => Alert.alert('Report', 'Contact support@openscore.com')}
                        />
                    </Card>
                </View>

                {/* Logout */}
                <Card style={styles.logoutCard}>
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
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
        flex: 1,
        gap: 12,
    },
    menuTextContainer: {
        flex: 1,
    },
    menuText: {
        fontSize: 16,
        color: '#1F2937',
        fontWeight: '500',
    },
    menuSubtext: {
        fontSize: 13,
        color: '#9CA3AF',
        marginTop: 2,
    },
    logoutCard: {
        marginHorizontal: 24,
        marginBottom: 24,
        padding: 0,
        overflow: 'hidden',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 8,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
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
