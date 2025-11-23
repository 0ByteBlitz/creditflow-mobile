import { create } from 'zustand';
import apiClient from '../api/client';
import { OpenScore, ScoreHistory } from '../types';

interface ScoreState {
    score: OpenScore | null;
    history: ScoreHistory[];
    loading: boolean;
    error: string | null;

    // Actions
    fetchScore: (userId: string, forceRefresh?: boolean) => Promise<void>;
    fetchHistory: (userId: string, limit?: number) => Promise<void>;
    clearError: () => void;
    clearScore: () => void;
}

export const useScoreStore = create<ScoreState>((set) => ({
    score: null,
    history: [],
    loading: false,
    error: null,

    fetchScore: async (userId: string, forceRefresh: boolean = false) => {
        try {
            set({ loading: true, error: null });

            // Use the dedicated Open Score endpoint for correct weighted breakdown
            const url = `/open-score/${userId}`;

            const response = await apiClient.get<any>(url);
            const data = response.data;

            // Map backend response to OpenScore interface
            const mappedScore: OpenScore = {
                user_id: data.user_id,
                score: data.score,
                display_score: data.display_score,
                grade: data.grade,
                breakdown: {
                    payment_history: data.breakdown.payment_history,
                    debt_management: data.breakdown.debt_management,
                    income_stability: data.breakdown.income_stability,
                    savings_behavior: data.breakdown.savings,
                    cash_flow_health: data.breakdown.cash_flow,
                },
                positive_factors: data.factors?.positive || [],
                negative_factors: data.factors?.negative || [],
                recommendations: data.recommendations || [],
                formula_version: data.metadata?.version || '1.1',
                calculated_at: data.metadata?.calculated_at || new Date().toISOString(),
                data_period_start: data.metadata?.data_period?.start || new Date().toISOString(),
                data_period_end: data.metadata?.data_period?.end || new Date().toISOString(),
            };

            set({
                score: mappedScore,
                loading: false,
                error: null,
            });
        } catch (error: any) {
            const errorMessage = error.response?.data?.detail || 'Failed to fetch score';

            // If insufficient data (new user), don't treat as error - just leave score null
            if (errorMessage.includes('Insufficient data') || errorMessage.includes('no transactions')) {
                console.log('ℹ️ New user detected - no transaction data yet. Showing empty state.');
                set({
                    score: null,
                    error: null,
                    loading: false,
                });
                return; // Don't throw - this is expected for new users
            }

            set({
                error: errorMessage,
                loading: false,
            });
            throw error;
        }
    },

    fetchHistory: async (userId: string, limit: number = 12) => {
        try {
            set({ loading: true, error: null });

            const response = await apiClient.get<{ history: ScoreHistory[] }>(
                `/open-score/${userId}/history?limit=${limit}`
            );

            set({
                history: response.data.history,
                loading: false,
                error: null,
            });
        } catch (error: any) {
            const errorMessage = error.response?.data?.detail || 'Failed to fetch history';
            set({
                error: errorMessage,
                loading: false,
            });
            throw error;
        }
    },

    clearError: () => set({ error: null }),

    clearScore: () => set({
        score: null,
        history: [],
        loading: false,
        error: null
    }),
}));
