import React from 'react';

// User Types
export interface User {
    id: string;
    email: string;
    full_name: string;
    created_at: string;
    updated_at?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

// Open Score Types
export interface OpenScore {
    user_id: string;
    score: number;
    display_score: number;
    grade: string;
    breakdown: ScoreBreakdown;
    positive_factors: string[];
    negative_factors: string[];
    recommendations: Recommendation[];
    formula_version: string;
    calculated_at: string;
    data_period_start: string;
    data_period_end: string;
}

export interface ScoreBreakdown {
    payment_history: number;
    debt_management: number;
    income_stability: number;
    savings_behavior: number;
    cash_flow_health: number;
}

export interface Recommendation {
    action: string;
    impact: string;
    effort: string;
    category: string;
}

export interface ScoreHistory {
    score: number;
    display_score: number;
    grade: string;
    calculated_at: string;
    formula_version: string;
    breakdown: ScoreBreakdown;
}

// Bank Account Types
export interface BankAccount {
    id: string;
    user_id: string;
    provider: string;
    account_id: string;
    account_number: string;
    sort_code?: string;
    account_type: string;
    balance: number;
    currency: string;
    display_name?: string;
    created_at: string;
    updated_at?: string;
}

export interface TrueLayerAuthUrl {
    auth_url: string;
    state: string;
}

// Transaction Types
export interface Transaction {
    id: string;
    user_id: string;
    account_id: string;
    transaction_id: string;
    timestamp: string;
    description: string;
    amount: number;
    currency: string;
    transaction_type: 'DEBIT' | 'CREDIT';
    transaction_category: string;
    merchant_name?: string;
    running_balance?: number;
}

export interface TransactionCategory {
    category: string;
    total_amount: number;
    transaction_count: number;
    percentage: number;
}

// API Error Types
export interface ApiError {
    detail: string;
    status_code?: number;
}

// Navigation Types
export type RootStackParamList = {
    Welcome: undefined;
    Login: undefined;
    Signup: undefined;
    Dashboard: undefined;
    ScoreDetails: undefined;
    Transactions: undefined;
    BankAccounts: undefined;
    ConnectBank: undefined;
    Settings: undefined;
    Profile: undefined;
};

// Component Props Types
export interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    loading?: boolean;
    icon?: React.ReactNode;
}

export interface CardProps {
    children: React.ReactNode;
    style?: any;
    onPress?: () => void;
}

export interface InputProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    label?: string;
    error?: string;
    secureTextEntry?: boolean;
    keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    disabled?: boolean;
}

// Score Grade Mapping
export type ScoreGrade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';

export interface ScoreGradeInfo {
    grade: ScoreGrade;
    minScore: number;
    maxScore: number;
    color: string;
    description: string;
}
