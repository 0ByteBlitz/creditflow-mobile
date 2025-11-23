import { create } from 'zustand';
import { transactionsApi, Transaction, TransactionFilters } from '../api/transactions';

interface TransactionState {
    transactions: Transaction[];
    loading: boolean;
    refreshing: boolean;
    loadingMore: boolean;
    error: string | null;
    hasMore: boolean;
    offset: number;
    limit: number;
    filters: TransactionFilters;

    fetchTransactions: (refresh?: boolean) => Promise<void>;
    loadMore: () => Promise<void>;
    setFilters: (filters: TransactionFilters) => void;
    clearFilters: () => void;
    clearTransactions: () => void;
}

const INITIAL_FILTERS: TransactionFilters = {
    search: '',
    category: undefined,
    from_date: undefined,
    to_date: undefined,
    min_amount: undefined,
    max_amount: undefined,
};

export const useTransactionStore = create<TransactionState>((set, get) => ({
    transactions: [],
    loading: false,
    refreshing: false,
    loadingMore: false,
    error: null,
    hasMore: true,
    offset: 0,
    limit: 20,
    filters: INITIAL_FILTERS,

    fetchTransactions: async (refresh = false) => {
        const { limit, filters } = get();

        if (refresh) {
            set({ refreshing: true, error: null, offset: 0, hasMore: true });
        } else {
            set({ loading: true, error: null, offset: 0, hasMore: true });
        }

        try {
            const data = await transactionsApi.getAll(limit, 0, filters);
            set({
                transactions: data,
                offset: limit,
                hasMore: data.length === limit,
                loading: false,
                refreshing: false
            });
        } catch (error: any) {
            set({ error: error.message, loading: false, refreshing: false });
        }
    },

    loadMore: async () => {
        const { transactions, limit, offset, filters, hasMore, loadingMore } = get();

        if (!hasMore || loadingMore) return;

        set({ loadingMore: true });

        try {
            const data = await transactionsApi.getAll(limit, offset, filters);
            set({
                transactions: [...transactions, ...data],
                offset: offset + limit,
                hasMore: data.length === limit,
                loadingMore: false
            });
        } catch (error: any) {
            set({ error: error.message, loadingMore: false });
        }
    },

    setFilters: (newFilters: TransactionFilters) => {
        set((state) => ({
            filters: { ...state.filters, ...newFilters }
        }));
        // Debounce fetching could be handled in the component or here with a timeout
        // For simplicity, we'll let the component trigger the fetch
        get().fetchTransactions(false);
    },

    clearFilters: () => {
        set({ filters: INITIAL_FILTERS });
        get().fetchTransactions(false);
    },

    clearTransactions: () => set({
        transactions: [],
        loading: false,
        refreshing: false,
        loadingMore: false,
        error: null,
        hasMore: true,
        offset: 0,
        filters: INITIAL_FILTERS
    })
}));
