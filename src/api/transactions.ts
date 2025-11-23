import apiClient from './client';

export interface Transaction {
    transaction_id: string;
    account_id: string;
    amount: number;
    currency: string;
    description: string;
    merchant_name?: string;
    category: string;
    transaction_type: 'CREDIT' | 'DEBIT';
    timestamp: string;
    status: string;
}

export interface TransactionFilters {
    search?: string;
    category?: string;
    from_date?: string;
    to_date?: string;
    min_amount?: number;
    max_amount?: number;
}

export const transactionsApi = {
    getAll: async (limit = 50, offset = 0, filters?: TransactionFilters): Promise<Transaction[]> => {
        const response = await apiClient.get<Transaction[]>('/transactions/', {
            params: {
                limit,
                offset,
                ...filters
            },
        });
        return response.data;
    },

    getByAccount: async (accountId: string, limit = 50, offset = 0): Promise<Transaction[]> => {
        const response = await apiClient.get<Transaction[]>(`/transactions/${accountId}`, {
            params: { limit, offset },
        });
        // The endpoint returns { transactions: [...] }
        return (response.data as any).transactions;
    },
};
