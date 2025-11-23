import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PieChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useAnalyticsStore } from '../../store/analyticsStore';

const screenWidth = Dimensions.get('window').width;

const CHART_COLORS = [
    '#6366F1', // Indigo
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#14B8A6', // Teal
    '#F97316', // Orange
    '#64748B', // Slate
];

export default function SpendingCategoriesScreen() {
    const { categories, loading, fetchCategories } = useAnalyticsStore();
    const [type, setType] = useState<'DEBIT' | 'CREDIT'>('DEBIT');

    useEffect(() => {
        fetchCategories(type);
    }, [type]);

    const chartData = categories.map((cat, index) => ({
        name: cat.category,
        population: cat.total_amount,
        color: CHART_COLORS[index % CHART_COLORS.length],
        legendFontColor: '#4B5563',
        legendFontSize: 12,
    }));

    // Sort by amount desc
    const sortedCategories = [...categories].sort((a, b) => b.total_amount - a.total_amount);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                style={styles.container}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={() => fetchCategories(type)} />
                }
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Spending Breakdown</Text>
                    <Text style={styles.subtitle}>Last 3 months of transactions</Text>
                </View>

                {/* Type Toggle */}
                <View style={styles.toggleContainer}>
                    <TouchableOpacity
                        style={[styles.toggleButton, type === 'DEBIT' && styles.activeToggle]}
                        onPress={() => setType('DEBIT')}
                    >
                        <Text style={[styles.toggleText, type === 'DEBIT' && styles.activeToggleText]}>Expenses</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toggleButton, type === 'CREDIT' && styles.activeToggle]}
                        onPress={() => setType('CREDIT')}
                    >
                        <Text style={[styles.toggleText, type === 'CREDIT' && styles.activeToggleText]}>Income</Text>
                    </TouchableOpacity>
                </View>

                {categories.length > 0 ? (
                    <>
                        <View style={styles.chartContainer}>
                            <PieChart
                                data={chartData}
                                width={screenWidth - 48}
                                height={220}
                                chartConfig={{
                                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                                }}
                                accessor="population"
                                backgroundColor="transparent"
                                paddingLeft="0"
                                center={[10, 0]}
                                absolute
                                hasLegend={false}
                            />
                        </View>

                        <View style={styles.listContainer}>
                            {sortedCategories.map((cat, index) => (
                                <View key={index} style={styles.listItem}>
                                    <View style={styles.itemLeft}>
                                        <View style={[styles.colorDot, { backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }]} />
                                        <View>
                                            <Text style={styles.categoryName}>{cat.category}</Text>
                                            <Text style={styles.transactionCount}>{cat.transaction_count} transactions</Text>
                                        </View>
                                    </View>
                                    <View style={styles.itemRight}>
                                        <Text style={styles.amount}>£{cat.total_amount.toFixed(2)}</Text>
                                        <Text style={styles.percentage}>{cat.percentage.toFixed(1)}%</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="pie-chart-outline" size={64} color="#9CA3AF" />
                        <Text style={styles.emptyText}>No data available for this period</Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        padding: 24,
        paddingBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
        marginTop: 4,
    },
    toggleContainer: {
        flexDirection: 'row',
        marginHorizontal: 24,
        backgroundColor: '#E5E7EB',
        borderRadius: 8,
        padding: 4,
        marginBottom: 24,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 6,
    },
    activeToggle: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    toggleText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    activeToggleText: {
        color: '#111827',
    },
    chartContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    listContainer: {
        paddingHorizontal: 24,
        paddingBottom: 32,
    },
    listItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    colorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 12,
    },
    categoryName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1F2937',
    },
    transactionCount: {
        fontSize: 12,
        color: '#6B7280',
    },
    itemRight: {
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
    },
    percentage: {
        fontSize: 12,
        color: '#6B7280',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 64,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: '#6B7280',
    },
});
