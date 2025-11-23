import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, SectionList, ActivityIndicator, RefreshControl, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Transaction } from '../../api/transactions';
import { Ionicons } from '@expo/vector-icons';
import { useTransactionStore } from '../../store/transactionStore';
import { format, isToday, isYesterday } from 'date-fns';

const FILTER_CHIPS = [
    { label: 'All', value: undefined },
    { label: 'Food', value: 'EATING_OUT' }, // Matches EATING_OUT_RESTAURANTS, EATING_OUT_FAST_FOOD, etc.
    { label: 'Groceries', value: 'GROCERIES' },
    { label: 'Transport', value: 'TRANSPORT' }, // Matches TRANSPORT_PUBLIC, TRANSPORT_FUEL, etc.
    { label: 'Shopping', value: 'SHOPPING' }, // Matches SHOPPING_CLOTHING, SHOPPING_ELECTRONICS, etc.
    { label: 'Bills', value: 'UTILITIES' }, // Matches UTILITIES_ELECTRICITY, UTILITIES_GAS, etc.
    { label: 'Entertainment', value: 'ENTERTAINMENT' }, // Matches ENTERTAINMENT_STREAMING, etc.
];

export default function TransactionsScreen() {
    const {
        transactions,
        loading,
        refreshing,
        loadingMore,
        fetchTransactions,
        loadMore,
        setFilters,
        filters
    } = useTransactionStore();

    const [searchText, setSearchText] = useState('');

    useFocusEffect(
        useCallback(() => {
            fetchTransactions();
        }, [])
    );

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters({ search: searchText });
        }, 500);
        return () => clearTimeout(timer);
    }, [searchText]);

    const handleRefresh = () => {
        fetchTransactions(true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && !loading) {
            loadMore();
        }
    };

    // Group transactions by date
    const groupedTransactions = transactions.reduce((acc, tx) => {
        const date = new Date(tx.timestamp);
        let title = format(date, 'MMMM d, yyyy');

        if (isToday(date)) title = 'Today';
        if (isYesterday(date)) title = 'Yesterday';

        if (!acc[title]) {
            acc[title] = [];
        }
        acc[title].push(tx);
        return acc;
    }, {} as Record<string, Transaction[]>);

    const sections = Object.keys(groupedTransactions).map(title => ({
        title,
        data: groupedTransactions[title]
    }));

    const renderSectionHeader = ({ section: { title } }: { section: { title: string } }) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{title}</Text>
        </View>
    );

    const renderItem = ({ item }: { item: Transaction }) => {
        const isCredit = item.transaction_type === 'CREDIT';
        const amountColor = isCredit ? '#059669' : '#1F2937';

        // Icon mapping based on category (simplified)
        let iconName: any = 'card-outline';
        if (item.category?.includes('Food')) iconName = 'fast-food-outline';
        else if (item.category?.includes('Transport')) iconName = 'car-outline';
        else if (item.category?.includes('Shopping')) iconName = 'cart-outline';
        else if (item.category?.includes('Bills')) iconName = 'flash-outline';
        else if (isCredit) iconName = 'arrow-down-circle-outline';

        return (
            <View style={styles.card}>
                <View style={[styles.iconContainer, { backgroundColor: isCredit ? '#ECFDF5' : '#F3F4F6' }]}>
                    <Ionicons name={iconName} size={24} color={isCredit ? '#059669' : '#6B7280'} />
                </View>
                <View style={styles.details}>
                    <Text style={styles.merchant} numberOfLines={1}>{item.merchant_name || item.description}</Text>
                    <Text style={styles.category}>{item.category || 'Uncategorized'}</Text>
                </View>
                <Text style={[styles.amount, { color: amountColor }]}>
                    {isCredit ? '+' : ''}
                    {new Intl.NumberFormat('en-GB', { style: 'currency', currency: item.currency }).format(item.amount)}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Transactions</Text>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color="#9CA3AF" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search transactions..."
                        value={searchText}
                        onChangeText={setSearchText}
                        placeholderTextColor="#9CA3AF"
                    />
                    {searchText.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchText('')}>
                            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Filter Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersContainer}>
                    {FILTER_CHIPS.map((chip) => (
                        <TouchableOpacity
                            key={chip.label}
                            style={[
                                styles.chip,
                                filters.category === chip.value && styles.chipActive
                            ]}
                            onPress={() => setFilters({ category: chip.value })}
                        >
                            <Text style={[
                                styles.chipText,
                                filters.category === chip.value && styles.chipTextActive
                            ]}>
                                {chip.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading && transactions.length === 0 ? (
                <ActivityIndicator size="large" color="#6366F1" style={styles.loader} />
            ) : (
                <SectionList
                    sections={sections}
                    renderItem={renderItem}
                    renderSectionHeader={renderSectionHeader}
                    keyExtractor={(item) => item.transaction_id}
                    contentContainerStyle={styles.list}
                    stickySectionHeadersEnabled={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
                    }
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        loadingMore ? <ActivityIndicator size="small" color="#6366F1" style={{ marginVertical: 20 }} /> : null
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="search-outline" size={48} color="#9CA3AF" />
                            <Text style={styles.emptyText}>No transactions found</Text>
                            <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
                        </View>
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
        padding: 20,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 16,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
        color: '#1F2937',
    },
    filtersContainer: {
        flexDirection: 'row',
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        marginRight: 8,
    },
    chipActive: {
        backgroundColor: '#111827',
    },
    chipText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4B5563',
    },
    chipTextActive: {
        color: '#FFF',
    },
    list: {
        padding: 20,
        paddingTop: 0,
    },
    sectionHeader: {
        paddingVertical: 12,
        backgroundColor: '#F9FAFB',
        marginTop: 12,
    },
    sectionHeaderText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    details: {
        flex: 1,
    },
    merchant: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    category: {
        fontSize: 13,
        color: '#6B7280',
    },
    amount: {
        fontSize: 16,
        fontWeight: '700',
    },
    loader: {
        marginTop: 40,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },
});
