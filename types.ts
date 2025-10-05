// AI Chat related types
export interface ChatSession {
  id: string;
  title: string;
  timestamp: string;
  messages: AIChatMessage[];
  model: string;
}

export interface AIChatMessage {
  id:string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  isLoading?: boolean;
}


// General App Types
export enum View {
  Homepage = 'HOMEPAGE',
  Dashboard = 'DASHBOARD',
  TaxFiling = 'TAX_FILING',
  ExpenseTracker = 'EXPENSE_TRACKER',
  Forum = 'FORUM',
  AIChat = 'AI_CHAT',
}

export interface Language {
  code: string;
  name: string;
}

// Dashboard
export interface DashboardWidget {
    id: 'stats' | 'notifications' | 'expense_breakdown' | 'tax_summary';
    title: string;
    isVisible: boolean;
}

// Tax Filing
export interface ExtractedDocumentData {
  income?: number;
  tds?: number;
  deductions?: number;
  hra?: number;
  providentFund?: number;
  period?: string;
  document_type?: 'Form 16' | 'Form 26AS' | 'Salary Slip' | 'Invoice' | 'Other';
}


export interface UploadedFile {
    id:string;
    name: string;
    type: string;
    size: number;
    fileObject?: File;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'uploading';
    progress: number;
    extractedData?: ExtractedDocumentData;
}

export enum TaxRegime {
    Old = 'Old Regime',
    New = 'New Regime',
    Compare = 'Compare',
}

export interface TaxCalculationInputs {
    salary: number;
    hraReceived: number;
    otherIncome: number;
    rentPaid: number;
    isMetroCity: boolean;
    basicDeductions: number; // 80C
    healthInsurancePremium: number; // 80D
    educationLoanInterest: number; // 80E
    housingLoanInterest: number; // 24(b)
    donations: number; // 80G
}

export interface TaxCalculationResult {
  regime: TaxRegime;
  grossTotalIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  taxBeforeSurcharge: number;
  rebate: number;
  taxAfterRebate: number;
  surcharge: number;
  taxAfterSurcharge: number;
  healthAndEducationCess: number;
  totalTaxPayable: number;
  breakdown: { slab: string; tax: number }[];
}

export interface TdsValidationResult {
  match: boolean;
  tds_difference?: number;
  income_difference?: number;
  comment: string;
}

export interface TaxOptimizationSuggestion {
  remaining_80C_limit?: number;
  suggestions: string[];
  expected_savings?: number;
  comment: string;
}


// Expense Tracker
export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  description: string;
}

export interface Budget {
  category: string;
  amount: number;
}

// Chatbot
export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  isLoading?: boolean;
}

// Notifications
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
}

// Forum
export interface ForumUser {
  id: string;
  name: string;
}

export interface ForumComment {
  id: string;
  postId: string;
  author: ForumUser;
  content: string;
  timestamp: string;
  votes: number;
  parentId: string | null;
  replies: ForumComment[];
}

export interface ForumPost {
  id: string;
  title: string;
  author: ForumUser;
  content: string;
  tags: string[];
  timestamp: string;
  votes: number;
  comments: ForumComment[];
}