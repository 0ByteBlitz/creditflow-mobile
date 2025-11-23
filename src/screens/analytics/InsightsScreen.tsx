import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAnalyticsStore } from '../../store/analyticsStore';
import Card from '../../components/common/Card';

export default function InsightsScreen() {
    const { redFlags, recurringPayments, cashFlow, loading, fetchInsights } = useAnalyticsStore();

    useEffect(() => {
        fetchInsights();
    }, []);

    const formatCurrency = (amount: number | undefined | null) => {
        if (amount === undefined || amount === null || isNaN(amount)) {
            return '£0.00';
        }
        return `£${Math.abs(amount).toFixed(2)}`;
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                style={styles.container}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={fetchInsights} />
                }
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Financial Insights</Text>
                    <Text style={styles.subtitle}>Analysis of the last 3 months</Text>
                </View>

                {/* Cash Flow Section */}
                {cashFlow && (
                    <Card style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Ionicons name="swap-vertical" size={24} color="#6366F1" />
                            <Text style={styles.cardTitle}>Cash Flow Analysis</Text>
                        </View>

                        <View style={styles.cashFlowRow}>
                            <View style={styles.cashFlowItem}>
                                <Text style={styles.label}>Monthly In</Text>
                                <Text style={[styles.value, { color: '#10B981' }]}>
                                    +{formatCurrency(cashFlow.monthly_average_in)}
                                </Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.cashFlowItem}>
                                <Text style={styles.label}>Monthly Out</Text>
                                <Text style={[styles.value, { color: '#EF4444' }]}>
                                    -{formatCurrency(cashFlow.monthly_average_out)}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.netFlowContainer}>
                            <Text style={styles.label}>Net Cash Flow</Text>
                            <Text style={[
                                styles.netValue,
                                { color: cashFlow.net_cash_flow >= 0 ? '#10B981' : '#EF4444' }
                            ]}>
                                {cashFlow.net_cash_flow >= 0 ? '+' : '-'}{formatCurrency(cashFlow.net_cash_flow)}
                            </Text>
                        </View>
                    </Card>
                )}

                {/* Recurring Payments */}
                <Card style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Ionicons name="calendar" size={24} color="#F59E0B" />
                        <Text style={styles.cardTitle}>Recurring Payments</Text>
                    </View>

                    {recurringPayments.length > 0 ? (
                        recurringPayments.map((payment, index) => (
                            <View key={index} style={styles.paymentItem}>
                                <View>
                                    <Text style={styles.merchantName}>{payment.merchant}</Text>
                                    <Text style={styles.frequency}>{payment.frequency}</Text>
                                </View>
                                <Text style={styles.paymentAmount}>{formatCurrency(payment.avg_amount)}</Text>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>No recurring payments detected</Text>
                    )}
                </Card>

                {/* Red Flags */}
                <Card style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Ionicons name="warning" size={24} color="#EF4444" />
                        <Text style={styles.cardTitle}>Risk Factors</Text>
                    </View>

                    {redFlags && redFlags.red_flag_count > 0 ? (
                        <>
                            {redFlags.gambling.length > 0 && (
                                <View style={styles.riskGroup}>
                                    <Text style={styles.riskLabel}>Gambling Activity</Text>
                                    {redFlags.gambling.map((item, index) => (
                                        <View key={index} style={styles.riskItem}>
                                            <Text style={styles.riskDesc}>{item.description}</Text>
                                            <Text style={styles.riskAmount}>{formatCurrency(item.amount)}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}

                            {redFlags.overdraft_fees.length > 0 && (
                                <View style={styles.riskGroup}>
                                    <Text style={styles.riskLabel}>Overdraft Fees</Text>
                                    {redFlags.overdraft_fees.map((item, index) => (
                                        <View key={index} style={styles.riskItem}>
                                            <Text style={styles.riskDesc}>Overdraft Fee</Text>
                                            <Text style={styles.riskAmount}>{formatCurrency(item.amount)}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </>
                    ) : (
                        <View style={styles.cleanSlate}>
                            <Ionicons name="checkmark-circle" size={48} color="#10B981" />
                            <Text style={styles.cleanText}>No financial red flags detected!</Text>
                        </View>
                    )}
                </Card>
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
    card: {
        marginHorizontal: 24,
        marginBottom: 24,
        padding: 20,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginLeft: 12,
    },
    cashFlowRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    cashFlowItem: {
        flex: 1,
        alignItems: 'center',
    },
    divider: {
        width: 1,
        backgroundColor: '#E5E7EB',
        marginHorizontal: 16,
    },
    label: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 4,
    },
    value: {
        fontSize: 16,
        fontWeight: '600',
    },
    netFlowContainer: {
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        padding: 12,
        borderRadius: 8,
    },
    netValue: {
        fontSize: 24,
        fontWeight: '700',
    },
    paymentItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    merchantName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1F2937',
    },
    frequency: {
        fontSize: 12,
        color: '#6B7280',
    },
    paymentAmount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    emptyText: {
        color: '#6B7280',
        fontStyle: 'italic',
        textAlign: 'center',
        marginTop: 8,
    },
    riskGroup: {
        marginBottom: 16,
    },
    riskLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#EF4444',
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    riskItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    riskDesc: {
        fontSize: 14,
        color: '#4B5563',
    },
    riskAmount: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    cleanSlate: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    cleanText: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: '500',
        color: '#10B981',
    },
});
