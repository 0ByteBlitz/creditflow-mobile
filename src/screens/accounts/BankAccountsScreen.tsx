import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, SectionList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { bankApi, Account } from '../../api/bank';
import { Ionicons } from '@expo/vector-icons';
import { useAccountStore } from '../../store/accountStore';
import { useScoreStore } from '../../store/scoreStore';
import { useAuthStore } from '../../store/authStore';
import { useTransactionStore } from '../../store/transactionStore';

export default function BankAccountsScreen() {
    const { accounts, loading, fetchAccounts, removeConnection } = useAccountStore();
    const { fetchScore } = useScoreStore();
    const { user } = useAuthStore();
    const [connecting, setConnecting] = useState(false);

    useFocusEffect(
        useCallback(() => {
            fetchAccounts();
        }, [])
    );

    useEffect(() => {
        const handleDeepLink = (event: { url: string }) => {
            if (event.url.includes('connect-success')) {
                Alert.alert('Success', 'Bank account connected successfully!');
                fetchAccounts();
                if (user) fetchScore(user.id, true);
            } else if (event.url.includes('connect-error')) {
                Alert.alert('Error', 'Failed to connect bank account.');
            }
        };

        const subscription = Linking.addEventListener('url', handleDeepLink);

        // Only check initial URL once on mount
        Linking.getInitialURL().then((url: string | null) => {
            if (url) handleDeepLink({ url });
        });

        return () => {
            subscription.remove();
        };
    }, []); // Empty deps = only run on mount

    const handleConnect = async () => {
        setConnecting(true);
        try {
            const url = await bankApi.connect();
            await Linking.openURL(url);
        } catch (error) {
            console.error('Connect error:', error);
            Alert.alert('Error', 'Failed to initiate connection.');
        } finally {
            setConnecting(false);
        }
    };

    const handleRemoveConnection = (provider: string, connectionId: string) => {
        Alert.alert(
            'Remove Connection',
            `Are you sure you want to remove all accounts from ${provider}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await removeConnection(connectionId);

                            // Clear transactions and score from stores
                            useTransactionStore.getState().clearTransactions();
                            useScoreStore.getState().clearScore();

                            Alert.alert('Success', 'Connection removed.');

                            // Refresh score (will show "no data" state)
                            if (user) fetchScore(user.id, true);
                        } catch (error) {
                            Alert.alert('Error', 'Failed to remove connection.');
                        }
                    }
                }
            ]
        );
    };

    // Group accounts by provider
    const groupedAccounts = accounts.reduce((acc, account) => {
        const provider = account.provider;
        if (!acc[provider]) {
            acc[provider] = [];
        }
        acc[provider].push(account);
        return acc;
    }, {} as Record<string, Account[]>);

    const sections = Object.keys(groupedAccounts).map(provider => ({
        title: provider,
        data: groupedAccounts[provider]
    }));

    const renderSectionHeader = ({ section: { title, data } }: { section: { title: string, data: Account[] } }) => {
        const connectionId = data[0]?.connection_id;

        return (
            <View style={styles.sectionHeader}>
                <View style={styles.providerInfo}>
                    <View style={styles.providerIcon}>
                        <Text style={styles.providerInitial}>{title.charAt(0)}</Text>
                    </View>
                    <Text style={styles.providerName}>{title}</Text>
                </View>
                {connectionId && (
                    <TouchableOpacity
                        onPress={() => handleRemoveConnection(title, connectionId)}
                        style={styles.removeButton}
                    >
                        <Ionicons name="trash-outline" size={20} color="#EF4444" />
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    const renderItem = ({ item, index }: { item: Account, index: number }) => {
        // Alternate gradients based on index
        const gradients = [
            ['#4F46E5', '#7C3AED'], // Indigo to Purple
            ['#059669', '#10B981'], // Emerald
            ['#2563EB', '#3B82F6'], // Blue
        ];
        const gradient = gradients[index % gradients.length];

        return (
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                    Alert.alert(
                        item.display_name,
                        `Account Number: ****${item.account_number?.slice(-4) || '0000'}\nBalance: ${item.currency} ${(item.balance || 0).toFixed(2)}`,
                        [{ text: 'OK' }]
                    );
                }}
            >
                <LinearGradient
                    colors={gradient as any}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.card}
                >
                    <View style={styles.cardTop}>
                        <Text style={styles.accountName}>{item.display_name}</Text>
                        <Text style={styles.accountType}>{item.account_type}</Text>
                    </View>

                    <View style={styles.cardMiddle}>
                        <Text style={styles.accountNumber}>**** **** **** {item.account_number?.slice(-4) || '0000'}</Text>
                    </View>

                    <View style={styles.cardBottom}>
                        <View>
                            <Text style={styles.balanceLabel}>Current Balance</Text>
                            <Text style={styles.balance}>
                                {item.currency} {(item.balance || 0).toFixed(2)}
                            </Text>
                        </View>
                        <Ionicons name="wifi" size={24} color="rgba(255,255,255,0.6)" style={{ transform: [{ rotate: '90deg' }] }} />
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Linked Accounts</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={handleConnect}
                    disabled={connecting}
                >
                    {connecting ? (
                        <ActivityIndicator color="#FFF" size="small" />
                    ) : (
                        <>
                            <Ionicons name="add" size={24} color="#FFF" />
                            <Text style={styles.addButtonText}>Link Bank</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {loading && accounts.length === 0 ? (
                <ActivityIndicator size="large" color="#6366F1" style={styles.loader} />
            ) : (
                <SectionList
                    sections={sections}
                    renderItem={renderItem}
                    renderSectionHeader={renderSectionHeader}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    stickySectionHeadersEnabled={false}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <View style={styles.emptyIconBg}>
                                <Ionicons name="wallet" size={48} color="#6366F1" />
                            </View>
                            <Text style={styles.emptyText}>No accounts linked yet</Text>
                            <Text style={styles.emptySubtext}>Link your bank account to start tracking your finances and credit score.</Text>
                        </View>
                    }
                    refreshControl={
                        <RefreshControl refreshing={loading} onRefresh={fetchAccounts} />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 20,
        backgroundColor: '#FFF',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#111827',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 30,
        gap: 4,
    },
    addButtonText: {
        color: '#FFF',
        fontWeight: '600',
        fontSize: 14,
    },
    list: {
        padding: 24,
        paddingTop: 0,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 12,
    },
    providerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    providerIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#E0E7FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    providerInitial: {
        fontSize: 16,
        fontWeight: '700',
        color: '#4F46E5',
    },
    providerName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
    },
    removeButton: {
        padding: 8,
    },
    card: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        height: 180,
        justifyContent: 'space-between',
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    accountName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFF',
    },
    accountType: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        textTransform: 'uppercase',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        overflow: 'hidden',
    },
    cardMiddle: {
        marginTop: 20,
    },
    accountNumber: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.9)',
        letterSpacing: 2,
        fontFamily: 'monospace',
    },
    cardBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    balanceLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.7)',
        marginBottom: 4,
    },
    balance: {
        fontSize: 24,
        fontWeight: '700',
        color: '#FFF',
    },
    loader: {
        marginTop: 40,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
    },
    emptyIconBg: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        paddingHorizontal: 32,
        lineHeight: 24,
    },
});
