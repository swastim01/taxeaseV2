import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import TaxFiling from './components/TaxFiling';
import ExpenseTracker from './components/ExpenseTracker';
import Forum from './components/Forum';
import Chatbot from './components/Chatbot';
import Footer from './components/Footer';
import Homepage from './components/Homepage';
import { View, Language, Expense, Budget, UploadedFile, TaxCalculationResult } from './types';
import { LANGUAGES } from './constants';
import AIChat from './components/AIChat';

const App: React.FC = () => {
    // State management
    const [currentView, setCurrentView] = useState<View>(View.Homepage);
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [language, setLanguage] = useState<Language>(LANGUAGES[0]);
    const [isChatbotOpen, setIsChatbotOpen] = useState(false);

    // App Data State
    const [isLoading, setIsLoading] = useState(true);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [taxResult, setTaxResult] = useState<{ oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null>(null);

    // Load theme and language from localStorage on initial mount
    useEffect(() => {
        // Load theme
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
        if (savedTheme) {
            setTheme(savedTheme);
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            setTheme('dark');
        }

        // Load language
        const savedLangCode = localStorage.getItem('language');
        if (savedLangCode) {
            const savedLang = LANGUAGES.find(l => l.code === savedLangCode);
            if (savedLang) {
                setLanguage(savedLang);
            }
        }
    }, []);

    // Persist theme to localStorage whenever it changes
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);
    
    // Persist language to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('language', language.code);
    }, [language]);


    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };
    
    // Simulate initial data loading
    useEffect(() => {
        setTimeout(() => {
            // In a real app, you would fetch data here
            setIsLoading(false);
        }, 1500);
    }, []);

    const renderView = () => {
        switch (currentView) {
            case View.Homepage:
                return <Homepage setCurrentView={setCurrentView} />;
            case View.Dashboard:
                return <Dashboard isLoading={isLoading} expenses={expenses} uploadedFiles={uploadedFiles} taxResult={taxResult} />;
            case View.TaxFiling:
                return <TaxFiling uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} taxResult={taxResult} setTaxResult={setTaxResult} />;
            case View.ExpenseTracker:
                return <ExpenseTracker expenses={expenses} setExpenses={setExpenses} budgets={budgets} setBudgets={setBudgets} />;
            case View.Forum:
                return <Forum />;
            case View.AIChat:
                 return <AIChat uploadedFiles={uploadedFiles} taxResult={taxResult} />;
            default:
                return <Dashboard isLoading={isLoading} expenses={expenses} uploadedFiles={uploadedFiles} taxResult={taxResult} />;
        }
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
            <Header
                currentView={currentView}
                setCurrentView={setCurrentView}
                theme={theme}
                toggleTheme={toggleTheme}
                language={language}
                setLanguage={setLanguage}
            />
            <main className="flex flex-col flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto">
                {renderView()}
            </main>
            {currentView !== View.AIChat && (
                <Chatbot
                    isOpen={isChatbotOpen}
                    setIsOpen={setIsChatbotOpen}
                    uploadedFiles={uploadedFiles}
                    taxResult={taxResult}
                />
            )}
            <Footer />
        </div>
    );
};

export default App;