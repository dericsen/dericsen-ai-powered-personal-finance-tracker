import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransactionInput {
    transactionType: TransactionType;
    date: bigint;
    notes?: string;
    category: string;
    amount: bigint;
}
export interface AggregatedData {
    expensesByCategory: Array<[string, bigint]>;
    totalIncome: bigint;
    totalExpenses: bigint;
    netBalance: bigint;
}
export interface UserInsights {
    predictedNextMonthExpenses: bigint;
    aggregatedData: AggregatedData;
    anomalyDetected: boolean;
}
export interface UserProfile {
    name: string;
    createdAt: bigint;
    email?: string;
}
export interface Transaction {
    id: string;
    transactionType: TransactionType;
    owner: Principal;
    date: bigint;
    notes?: string;
    category: string;
    amount: bigint;
}
export enum TransactionType {
    expense = "expense",
    income = "income"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addTransaction(input: TransactionInput): Promise<string>;
    adminGetUserData(user: Principal): Promise<{
        transactions: Array<Transaction>;
        profile?: UserProfile;
    }>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearAllData(): Promise<void>;
    deleteTransaction(id: string): Promise<void>;
    getAggregatedDataForMonth(month: bigint | null, year: bigint | null): Promise<AggregatedData>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getTransactions(): Promise<Array<Transaction>>;
    getUserInsights(): Promise<UserInsights>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
