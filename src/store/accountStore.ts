import { create } from 'zustand';
import { bankApi, Account } from '../api/bank';

interface AccountState {
    accounts: Account[];
    loading: boolean;
    error: string | null;

    fetchAccounts: () => Promise<void>;
    removeConnection: (connectionId: string) => Promise<void>;
    clearAccounts: () => void;
}

export const useAccountStore = create<AccountState>((set, get) => ({
    accounts: [],
    loading: false,
    error: null,

    fetchAccounts: async () => {
        set({ loading: true, error: null });
        try {
            const data = await bankApi.getAccounts();
            set({ accounts: data, loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },

    removeConnection: async (connectionId: string) => {
        set({ loading: true, error: null });
        try {
            await bankApi.deleteConnection(connectionId);

            // Remove accounts locally
            const remainingAccounts = get().accounts.filter(a => a.connection_id !== connectionId);
            set({ accounts: remainingAccounts, loading: false });

        } catch (error: any) {
            set({ error: error.message, loading: false });
            throw error; // Re-throw to let component handle success/failure UI
        }
    },

    clearAccounts: () => set({ accounts: [], loading: false, error: null }),
}));
