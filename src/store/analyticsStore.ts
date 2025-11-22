import { create } from 'zustand';
import apiClient from '../api/client';

interface CategoryData {
    category: string;
    total_amount: number;
    transaction_count: number;
    percentage: number;
}

interface RedFlag {
    category: string;
    amount: number;
    date: string;
    description: string;
}

interface RecurringPayment {
    merchant: string;
    avg_amount: number;
    frequency: string;
    next_expected: string;
}

interface CashFlow {
    monthly_average_in: number;
    monthly_average_out: number;
    net_cash_flow: number;
    burn_rate: number;
}

interface AnalyticsState {
    categories: CategoryData[];
    redFlags: {
        risk_score: number;
        red_flag_count: number;
        gambling: RedFlag[];
        overdraft_fees: RedFlag[];
        late_fees: RedFlag[];
    } | null;
    recurringPayments: RecurringPayment[];
    cashFlow: CashFlow | null;
    loading: boolean;
    error: string | null;

    fetchCategories: (type?: string) => Promise<void>;
    fetchInsights: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
    categories: [],
    redFlags: null,
    recurringPayments: [],
    cashFlow: null,
    loading: false,
    error: null,

    fetchCategories: async (type = 'DEBIT') => {
        try {
            set({ loading: true, error: null });
            const response = await apiClient.get(`/analytics/categories?transaction_type=${type}`);
            set({ categories: response.data.categories, loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },

    fetchInsights: async () => {
        try {
            set({ loading: true, error: null });

            const [redFlagsRes, recurringRes, cashFlowRes] = await Promise.all([
                apiClient.get('/analytics/red-flags'),
                apiClient.get('/analytics/recurring-payments'),
                apiClient.get('/analytics/cash-flow')
            ]);

            set({
                redFlags: redFlagsRes.data,
                recurringPayments: recurringRes.data.recurring_payments,
                cashFlow: cashFlowRes.data,
                loading: false
            });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    }
}));
