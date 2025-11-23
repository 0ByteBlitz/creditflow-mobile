// Tab Navigator Types
export type MainTabParamList = {
    Dashboard: undefined;
    Transactions: undefined;
    BankAccounts: undefined;
    Profile: undefined;
};

// Navigation Types
export type RootStackParamList = {
    Welcome: undefined;
    Login: undefined;
    Signup: undefined;
    MainTab: { screen?: keyof MainTabParamList }; // Replaces Dashboard
    ScoreDetails: undefined;
    Transactions: undefined; // Keep for direct access if needed
    BankAccounts: undefined; // Keep for direct access if needed
    ConnectBank: undefined;
    Settings: undefined; // Keep for direct access if needed
    Profile: undefined;
    SpendingCategories: undefined;
    Insights: undefined;
};
