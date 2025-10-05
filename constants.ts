import { View, Language } from './types';

export const NAV_ITEMS = [
  { id: View.Dashboard, label: 'Dashboard' },
  { id: View.TaxFiling, label: 'Tax Filing' },
  { id: View.ExpenseTracker, label: 'Expense Tracker' },
  { id: View.Forum, label: 'Community Forum' },
  { id: View.AIChat, label: 'Tax Assistant' },
];

export const LANGUAGES: Language[] = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
];

export const EXPENSE_CATEGORIES = [
    'Food',
    'Transport',
    'Housing',
    'Utilities',
    'Entertainment',
    'Health',
    'Shopping',
    'Other',
];

// As per Assessment Year 2025-26 (Financial Year 2024-25)
export const STANDARD_DEDUCTION = 50000;

export const DEDUCTION_LIMITS = {
    C80: 150000,
    D80: 25000, // For non-senior citizens
    HOUSE_LOAN_INTEREST: 200000,
};

export const REBATE_LIMIT_OLD = 500000;
export const REBATE_LIMIT_NEW = 700000;

export const HEALTH_AND_EDUCATION_CESS_RATE = 0.04;

export const TAX_SLABS_OLD_REGIME_AY2526 = [
    { limit: 250000, rate: 0 },
    { limit: 500000, rate: 0.05 },
    { limit: 1000000, rate: 0.20 },
    { limit: Infinity, rate: 0.30 },
];

export const TAX_SLABS_NEW_REGIME_AY2526 = [
    { limit: 300000, rate: 0 },
    { limit: 600000, rate: 0.05 },
    { limit: 900000, rate: 0.10 },
    { limit: 1200000, rate: 0.15 },
    { limit: 1500000, rate: 0.20 },
    { limit: Infinity, rate: 0.30 },
];

export const SURCHARGE_THRESHOLDS = [
    { limit: 5000000, rate: 0.10 },
    { limit: 10000000, rate: 0.15 },
    { limit: 20000000, rate: 0.25 },
    { limit: 50000000, rate: 0.37 },
];

export const ITR_FORMS = [
  { id: 'ITR-1', name: 'ITR-1 (Sahaj)', description: 'For individuals with total income up to ₹50 lakh from salary, one house property, and other sources (interest etc.).' },
  { id: 'ITR-2', name: 'ITR-2', description: 'For individuals and HUFs not having income from profits and gains of business or profession.' },
  { id: 'ITR-3', name: 'ITR-3', description: 'For individuals and HUFs having income from profits and gains of business or profession.' },
  { id: 'ITR-4', name: 'ITR-4 (Sugam)', description: 'For individuals, HUFs, and Firms (other than LLP) with total income up to ₹50 lakh and having income from business and profession computed under sections 44AD, 44ADA or 44AE.' },
];