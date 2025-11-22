import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { transactionsApi, Transaction } from '../../api/transactions';
import { Ionicons } from '@expo/vector-icons';

export default function TransactionsScreen() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const data = await transactionsApi.getAll();
            setTransactions(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchTransactions();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchTransactions();
    };

    const renderItem = ({ item }: { item: Transaction }) => {
        const isCredit = item.transaction_type === 'CREDIT';
        const amountColor = isCredit ? '#059669' : '#1F2937';
        const iconName = isCredit ? 'arrow-down-circle' : 'arrow-up-circle';
        const iconColor = isCredit ? '#10B981' : '#6B7280';

        return (
            <View style={styles.card}>
                <View style={styles.iconContainer}>
                    <Ionicons name={iconName} size={24} color={iconColor} />
                </View>
                <View style={styles.details}>
                    <Text style={styles.merchant}>{item.merchant_name || item.description}</Text>
                    <Text style={styles.category}>{item.category}</Text>
                    <Text style={styles.date}>{new Date(item.timestamp).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.amount, { color: amountColor }]}>
                    {isCredit ? '+' : ''}
                    {new Intl.NumberFormat('en-GB', { style: 'currency', currency: item.currency }).format(item.amount)}
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Recent Transactions</Text>
            </View>

            {loading && !refreshing && transactions.length === 0 ? (
                <ActivityIndicator size="large" color="#6366F1" style={styles.loader} />
            ) : (
                <FlatList
                    data={transactions}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.transaction_id}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
                            <Text style={styles.emptyText}>No transactions found</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        padding: 20,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },
    list: {
        padding: 16,
        gap: 12,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    iconContainer: {
        marginRight: 12,
    },
    details: {
        flex: 1,
    },
    merchant: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    category: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
        textTransform: 'capitalize',
    },
    date: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 2,
    },
    amount: {
        fontSize: 16,
        fontWeight: '600',
    },
    loader: {
        marginTop: 40,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#6B7280',
        marginTop: 12,
    },
});
