import React, { useState } from 'react';
import { Expense, Budget } from '../types';
import { EXPENSE_CATEGORIES } from '../constants';
// FIX: Corrected import path for icon components.
import { Trash } from './icons/Icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ExpenseTrackerProps {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  budgets: Budget[];
  setBudgets: React.Dispatch<React.SetStateAction<Budget[]>>;
}

const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({ expenses, setExpenses, budgets, setBudgets }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const [budgetCategory, setBudgetCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [budgetAmount, setBudgetAmount] = useState('');

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount))) return;
    const newExpense: Expense = {
      id: Date.now().toString(),
      date,
      category,
      amount: parseFloat(amount),
      description,
    };
    setExpenses(prev => [newExpense, ...prev]);
    // Reset form
    setAmount('');
    setDescription('');
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(exp => exp.id !== id));
  };

  const handleSetBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const amountValue = parseFloat(budgetAmount);
    if (!budgetAmount || isNaN(amountValue) || amountValue < 0) return;

    setBudgets(prev => {
        const existingBudget = prev.find(b => b.category === budgetCategory);
        if (existingBudget) {
            return prev.map(b => b.category === budgetCategory ? { ...b, amount: amountValue } : b);
        } else {
            return [...prev, { category: budgetCategory, amount: amountValue }];
        }
    });
    setBudgetAmount('');
  };
  
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Expense Tracker</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Column: Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Add Expense Form */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Add New Expense</h2>
            <form onSubmit={addExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500">
                  {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount (₹)</label>
                <input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <input type="text" placeholder="e.g., Office lunch" value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <button type="submit" className="w-full px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors">Add Expense</button>
            </form>
          </div>
        </div>

        {/* Right Column: Budget and History */}
        <div className="lg:col-span-3 space-y-8">
            {/* Budget Overview */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Budget Overview</h2>
                <form onSubmit={handleSetBudget} className="flex flex-col sm:flex-row gap-2 mb-6">
                    <select value={budgetCategory} onChange={e => setBudgetCategory(e.target.value)} className="flex-1 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500">
                       {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <input type="number" placeholder="Budget Amount" value={budgetAmount} onChange={e => setBudgetAmount(e.target.value)} required className="sm:w-40 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500" />
                    <button type="submit" className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 dark:bg-gray-200 dark:text-gray-800 dark:hover:bg-gray-300 transition-colors">Set Budget</button>
                </form>
                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2">
                    {budgets.length > 0 ? (
                        budgets.map((budget) => {
                            const cat = budget.category;
                            const spent = expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
                            const spentExceedsBudget = spent > budget.amount;

                            const renderCustomizedLabel = (props: any) => {
                                const { x, y, width, height, index } = props;
                                if (index !== 0 || width < 60) {
                                    return null;
                                }
                                const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;
                                return (
                                    <text 
                                        x={x + width - 5} 
                                        y={y + height / 2} 
                                        dy={4}
                                        fill="#ffffff" 
                                        textAnchor="end" 
                                        fontSize="10px" 
                                        fontWeight="bold"
                                    >
                                        {`${percentage}% Used`}
                                    </text>
                                );
                            };

                            const chartData = [
                                { name: 'Spent', value: spent, fill: spentExceedsBudget ? '#ef4444' : '#3b82f6' },
                                { name: 'Budget', value: budget.amount, fill: '#a5b4fc' },
                            ];

                            return (
                                <div key={cat}>
                                    <div className="flex justify-between items-center text-sm font-medium mb-1">
                                        <span>{cat}</span>
                                        <span className={spentExceedsBudget ? 'text-red-500' : 'text-gray-600 dark:text-gray-300'}>
                                            ₹{spent.toLocaleString('en-IN')} of ₹{budget.amount.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                    <ResponsiveContainer width="100%" height={50}>
                                        <BarChart 
                                            data={chartData} 
                                            layout="vertical" 
                                            margin={{ top: 0, right: 0, left: 45, bottom: 0 }}
                                            barGap={4}
                                        >
                                            <XAxis type="number" hide />
                                            <YAxis 
                                                type="category" 
                                                width={45}
                                                dataKey="name" 
                                                axisLine={false} 
                                                tickLine={false}
                                                tick={{ fontSize: 12 }}
                                            />
                                            <Tooltip
                                                cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}
                                                formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`]}
                                                labelStyle={{ fontWeight: 'bold' }}
                                                contentStyle={{ background: 'rgba(255, 255, 255, 0.8)', border: '1px solid #ccc', borderRadius: '0.5rem' }}
                                            />
                                            <Bar dataKey="value" barSize={12} radius={4} label={renderCustomizedLabel}>
                                                {chartData.map((entry) => (
                                                    <Cell key={`cell-${entry.name}`} fill={entry.fill} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            );
                        })
                    ) : (
                         <p className="text-center text-gray-500 py-8">
                            You haven't set any budgets yet. Use the form above to get started.
                        </p>
                    )}
                </div>
            </div>

             {/* Expense List */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Expense History</h2>
                <div className="text-right">
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="text-lg font-bold text-primary-600 dark:text-primary-400">₹{totalExpenses.toLocaleString('en-IN')}</p>
                </div>
              </div>
              <div className="max-h-[500px] overflow-y-auto">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {expenses.map(expense => (
                    <li key={expense.id} className="py-3 flex justify-between items-center">
                      <div className="flex-1">
                        <p className="font-medium">{expense.description || expense.category}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(expense.date).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})} - {expense.category}</p>
                      </div>
                      <div className="flex items-center space-x-4">
                         <p className="font-semibold text-right">₹{expense.amount.toLocaleString('en-IN')}</p>
                         <button onClick={() => deleteExpense(expense.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <Trash className="w-5 h-5"/>
                         </button>
                      </div>
                    </li>
                  ))}
                   {expenses.length === 0 && <p className="text-center text-gray-500 py-4">No expenses added yet.</p>}
                </ul>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseTracker;