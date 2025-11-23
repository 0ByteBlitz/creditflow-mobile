import apiClient from './client';

export interface BankConnectionResponse {
    auth_url: string;
}

export interface Account {
    id: string;
    account_id: string;
    provider: string;
    display_name: string;
    currency: string;
    account_type: string;
    updated_at: string;
    account_number: string;
    balance: number;
    connection_id: string;
}

export const bankApi = {
    connect: async (): Promise<string> => {
        const response = await apiClient.get<BankConnectionResponse>('/truelayer/connect');
        return response.data.auth_url;
    },

    getAccounts: async (): Promise<Account[]> => {
        const response = await apiClient.get<Account[]>('/accounts/');
        return response.data;
    },

    deleteConnection: async (connectionId: string): Promise<void> => {
        await apiClient.delete(`/accounts/connections/${connectionId}`);
    },
};
