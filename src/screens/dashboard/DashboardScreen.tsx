import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { useScoreStore } from '../../store/scoreStore';
import { useAccountStore } from '../../store/accountStore';
import Card from '../../components/common/Card';
import CircularScore from '../../components/common/CircularScore';

export default function DashboardScreen() {
    const { user } = useAuthStore();
    const { score, loading, fetchScore } = useScoreStore();
    const { accounts, fetchAccounts } = useAccountStore();
    const navigation = useNavigation<any>();

    useEffect(() => {
        if (user) {
            fetchScore(user.id);
            fetchAccounts();
        }
    }, [user]);

    const handleRefresh = () => {
        if (user) {
            fetchScore(user.id, true);
            fetchAccounts();
        }
    };

    const getProgressColor = (current: number, max: number) => {
        const percentage = (current / max) * 100;
        if (percentage >= 80) return '#10B981';
        if (percentage >= 50) return '#3B82F6';
        if (percentage >= 30) return '#F59E0B';
        return '#EF4444';
    };

    // Show loading if: actively loading OR (no score but has accounts - calculating)
    const shouldShowLoading = loading || (!score && accounts.length > 0);
    const shouldShowEmpty = !loading && !score && accounts.length === 0;

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={loading && score !== null} onRefresh={handleRefresh} />
            }
        >
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello, {user?.full_name?.split(' ')[0]}!</Text>
                    <Text style={styles.subtitle}>Based on 3 months of data</Text>
                </View>
            </View>

            {shouldShowLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#6366F1" />
                    <Text style={styles.loadingText}>Calculating your credit score...</Text>
                    <Text style={styles.loadingSubtext}>This may take a few moments</Text>
                </View>
            ) : score ? (
                <>
                    {/* Score Gauge */}
                    <View style={styles.gaugeContainer}>
                        <CircularScore
                            score={score.score}
                            displayScore={score.display_score}
                            grade={score.grade}
                        />
                    </View>

                    {/* Quick Actions */}
                    <View style={styles.actionsContainer}>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => navigation.navigate('Insights')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#EEF2FF' }]}>
                                <Ionicons name="analytics" size={24} color="#6366F1" />
                            </View>
                            <Text style={styles.actionText}>Insights</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => navigation.navigate('SpendingCategories')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                                <Ionicons name="pie-chart" size={24} color="#10B981" />
                            </View>
                            <Text style={styles.actionText}>Spending</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => navigation.navigate('BankAccounts')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#FFFBEB' }]}>
                                <Ionicons name="wallet" size={24} color="#F59E0B" />
                            </View>
                            <Text style={styles.actionText}>Accounts</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Score Breakdown */}
                    <Card style={styles.breakdownCard}>
                        <Text style={styles.sectionTitle}>Score Breakdown</Text>

                        {[
                            { label: 'Payment History', value: score.breakdown.payment_history, max: 35 },
                            { label: 'Debt Management', value: score.breakdown.debt_management, max: 30 },
                            { label: 'Income Stability', value: score.breakdown.income_stability, max: 20 },
                            { label: 'Savings Behavior', value: score.breakdown.savings_behavior, max: 10 },
                            { label: 'Cash Flow Health', value: score.breakdown.cash_flow_health, max: 5 },
                        ].map((item, index) => (
                            <View key={index} style={styles.breakdownItem}>
                                <View style={styles.breakdownHeader}>
                                    <Text style={styles.breakdownLabel}>{item.label}</Text>
                                    <Text style={styles.breakdownValue}>
                                        {item.value}/{item.max}
                                    </Text>
                                </View>
                                <View style={styles.progressBarBg}>
                                    <View
                                        style={[
                                            styles.progressBarFill,
                                            {
                                                width: `${(item.value / item.max) * 100}%`,
                                                backgroundColor: getProgressColor(item.value, item.max)
                                            }
                                        ]}
                                    />
                                </View>
                            </View>
                        ))}
                    </Card>
                </>
            ) : shouldShowEmpty ? (
                <Card style={styles.emptyCard}>
                    <View style={styles.emptyIconContainer}>
                        <Ionicons name="analytics-outline" size={64} color="#9CA3AF" />
                    </View>
                    <Text style={styles.emptyTitle}>No Credit Score Yet</Text>
                    <Text style={styles.emptyText}>
                        Connect your bank account to start building your Open Score
                    </Text>
                    <TouchableOpacity
                        style={styles.connectButton}
                        onPress={() => navigation.navigate('BankAccounts')}
                    >
                        <Text style={styles.connectButtonText}>Connect Bank</Text>
                    </TouchableOpacity>
                </Card>
            ) : null}
        </ScrollView>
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
        paddingTop: 60,
        paddingBottom: 24,
    },
    greeting: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 2,
    },
    profileButton: {
        padding: 4,
    },
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    loadingText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
        marginTop: 16,
    },
    loadingSubtext: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 8,
    },
    gaugeContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        marginBottom: 24,
    },
    actionButton: {
        alignItems: 'center',
        width: '30%',
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    actionText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#4B5563',
    },
    breakdownCard: {
        marginHorizontal: 24,
        marginBottom: 32,
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 20,
    },
    breakdownItem: {
        marginBottom: 16,
    },
    breakdownHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    breakdownLabel: {
        fontSize: 14,
        color: '#4B5563',
    },
    breakdownValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#111827',
    },
    progressBarBg: {
        height: 8,
        backgroundColor: '#F3F4F6',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    emptyCard: {
        marginHorizontal: 24,
        alignItems: 'center',
        paddingVertical: 48,
    },
    emptyIconContainer: {
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
        paddingHorizontal: 24,
    },
    connectButton: {
        backgroundColor: '#4F46E5',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    connectButtonText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 16,
    },
});
