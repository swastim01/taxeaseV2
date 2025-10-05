import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Expense, UploadedFile, TaxCalculationResult, DashboardWidget, TaxRegime } from '../types';
import { DocumentText, Money, CheckCircle, Cog, GripVertical, Scale } from './icons/Icons';
import { generateNotifications } from '../services/notificationService';
import Notifications from './Notifications';

interface DashboardProps {
    isLoading: boolean;
    expenses: Expense[];
    uploadedFiles: UploadedFile[];
    taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const DEFAULT_WIDGETS: DashboardWidget[] = [
    { id: 'stats', title: 'Quick Stats', isVisible: true },
    { id: 'notifications', title: 'Notifications & Alerts', isVisible: true },
    { id: 'expense_breakdown', title: 'Expense Breakdown', isVisible: true },
    { id: 'tax_summary', title: 'Tax Calculation Summary', isVisible: true },
];

const Dashboard: React.FC<DashboardProps> = ({ isLoading, expenses, uploadedFiles, taxResult }) => {
  const expenseData = expenses.reduce((acc, expense) => {
    const existing = acc.find(item => item.name === expense.category);
    if (existing) {
      existing.value += expense.amount;
    } else {
      acc.push({ name: expense.category, value: expense.amount });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  
  const recommendedRegime = useMemo(() => {
    if (!taxResult) return null;
    return taxResult.oldRegime.totalTaxPayable <= taxResult.newRegime.totalTaxPayable ? TaxRegime.Old : TaxRegime.New;
  }, [taxResult]);

  const recommendedRegimeResult = useMemo(() => {
      if (!taxResult || !recommendedRegime) return null;
      return recommendedRegime === TaxRegime.Old ? taxResult.oldRegime : taxResult.newRegime;
  }, [taxResult, recommendedRegime]);


  const notifications = generateNotifications(recommendedRegimeResult, expenses);

  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
  const [isCustomizeModalOpen, setIsCustomizeModalOpen] = useState(false);
  
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  useEffect(() => {
    try {
        const savedWidgetsJSON = localStorage.getItem('dashboardWidgets');
        if (savedWidgetsJSON) {
            const savedWidgets = JSON.parse(savedWidgetsJSON);
            if (Array.isArray(savedWidgets) && savedWidgets.length > 0 && savedWidgets.every(w => 'id' in w && 'title' in w && 'isVisible' in w)) {
                // Ensure all default widgets are present, adding any new ones
                const allWidgets = DEFAULT_WIDGETS.map(defaultWidget => {
                    const saved = savedWidgets.find(sw => sw.id === defaultWidget.id);
                    return saved ? saved : defaultWidget;
                });
                setWidgets(allWidgets);
            } else {
                setWidgets(DEFAULT_WIDGETS);
            }
        } else {
            setWidgets(DEFAULT_WIDGETS);
        }
    } catch (error) {
        console.error("Failed to load dashboard widgets from localStorage", error);
        setWidgets(DEFAULT_WIDGETS);
    }
  }, []);

  useEffect(() => {
    if (widgets.length > 0) {
        localStorage.setItem('dashboardWidgets', JSON.stringify(widgets));
    }
  }, [widgets]);

  const handleDragStart = (index: number) => {
      dragItem.current = index;
  };

  const handleDragEnter = (index: number) => {
      dragOverItem.current = index;
  };

  const handleDrop = () => {
      if (dragItem.current === null || dragOverItem.current === null) return;
      const newWidgets = [...widgets];
      const dragItemContent = newWidgets.splice(dragItem.current, 1)[0];
      newWidgets.splice(dragOverItem.current, 0, dragItemContent);
      dragItem.current = null;
      dragOverItem.current = null;
      setWidgets(newWidgets);
  };

  const toggleWidgetVisibility = (id: DashboardWidget['id']) => {
      setWidgets(widgets.map(widget => 
          widget.id === id ? { ...widget, isVisible: !widget.isVisible } : widget
      ));
  };
  
  const widgetMap: Record<DashboardWidget['id'], React.ReactNode> = {
    stats: (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm flex items-center space-x-4">
          <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full"><DocumentText className="w-6 h-6 text-blue-600 dark:text-blue-300"/></div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Documents Uploaded</p>
            <p className="text-2xl font-bold">{uploadedFiles.length}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm flex items-center space-x-4">
          <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-full"><Money className="w-6 h-6 text-green-600 dark:text-green-300"/></div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Expenses Tracked</p>
            <p className="text-2xl font-bold">₹{totalExpenses.toLocaleString('en-IN')}</p>
          </div>
        </div>
        
        {!taxResult ? (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm flex items-center space-x-4">
                <div className="bg-purple-100 dark:bg-purple-900/50 p-3 rounded-full"><CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-300"/></div>
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Filing Status</p>
                    <p className="text-2xl font-bold">Not Calculated</p>
                </div>
            </div>
        ) : (
            <>
                <div className={`p-6 rounded-lg shadow-sm flex items-center space-x-4 transition-all ${recommendedRegime === TaxRegime.Old ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500' : 'bg-white dark:bg-gray-800'}`}>
                    <div className={`p-3 rounded-full ${recommendedRegime === TaxRegime.Old ? 'bg-green-100 dark:bg-green-900/50' : 'bg-purple-100 dark:bg-purple-900/50'}`}>
                        <Scale className={`w-6 h-6 ${recommendedRegime === TaxRegime.Old ? 'text-green-600 dark:text-green-300' : 'text-purple-600 dark:text-purple-300'}`} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Tax (Old Regime)</p>
                        <p className="text-2xl font-bold">₹{taxResult.oldRegime.totalTaxPayable.toLocaleString('en-IN')}</p>
                        {recommendedRegime === TaxRegime.Old && <p className="text-xs font-semibold text-green-600 dark:text-green-400">Recommended</p>}
                    </div>
                </div>
                <div className={`p-6 rounded-lg shadow-sm flex items-center space-x-4 transition-all ${recommendedRegime === TaxRegime.New ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500' : 'bg-white dark:bg-gray-800'}`}>
                    <div className={`p-3 rounded-full ${recommendedRegime === TaxRegime.New ? 'bg-green-100 dark:bg-green-900/50' : 'bg-purple-100 dark:bg-purple-900/50'}`}>
                        <Scale className={`w-6 h-6 ${recommendedRegime === TaxRegime.New ? 'text-green-600 dark:text-green-300' : 'text-purple-600 dark:text-purple-300'}`} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Tax (New Regime)</p>
                        <p className="text-2xl font-bold">₹{taxResult.newRegime.totalTaxPayable.toLocaleString('en-IN')}</p>
                        {recommendedRegime === TaxRegime.New && <p className="text-xs font-semibold text-green-600 dark:text-green-400">Recommended</p>}
                    </div>
                </div>
            </>
        )}
      </div>
    ),
    notifications: <Notifications notifications={notifications} />,
    expense_breakdown: (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Expense Breakdown</h2>
        {expenses.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              {/* FIX: Coerce `percent` to a number to prevent type errors. The `percent` prop from recharts can sometimes be inferred as a non-numeric type, causing issues with arithmetic operations. */}
              <Pie data={expenseData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${((Number(percent) || 0) * 100).toFixed(0)}%`}>
                {expenseData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">No expense data to display.</div>
        )}
      </div>
    ),
    tax_summary: (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Tax Calculation Summary</h2>
         {recommendedRegimeResult ? (
          <>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">Recommended Regime: <span className="font-bold">{recommendedRegimeResult.regime}</span> | Total Tax: <span className="font-bold text-lg text-primary-600 dark:text-primary-400">₹{recommendedRegimeResult.totalTaxPayable.toLocaleString('en-IN')}</span></p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={recommendedRegimeResult.breakdown} layout="vertical" margin={{ top: 20, right: 30, left: 100, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="slab" type="category" width={100} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
                <Bar dataKey="tax" name="Tax per Slab" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </>
         ) : (
          <div className="flex items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">Tax summary chart will appear here after calculation.</div>
         )}
      </div>
    ),
  };
  
  if (isLoading) {
    const SkeletonCard = ({className = ""}: {className?: string}) => (
        <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm animate-pulse ${className}`}>
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-6"></div>
            <div className="space-y-4">
                <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
        </div>
      );

    const StatsSkeleton = () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm flex items-center space-x-4 animate-pulse">
                    <div className="bg-gray-200 dark:bg-gray-700 rounded-full w-12 h-12"></div>
                    <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                    </div>
                </div>
            ))}
        </div>
    );
      
      return (
          <div className="space-y-8">
              <div className="flex justify-between items-center">
                  <div className="h-9 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
              </div>
              <StatsSkeleton />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
          </div>
      );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
          <button 
              onClick={() => setIsCustomizeModalOpen(true)}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
              aria-label="Customize Dashboard"
          >
              <Cog className="w-6 h-6" />
          </button>
      </div>

      {widgets.filter(w => w.isVisible).map(widget => (
          <div key={widget.id}>
              {widgetMap[widget.id]}
          </div>
      ))}
      
      {isCustomizeModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={() => setIsCustomizeModalOpen(false)}>
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
                  <h2 className="text-xl font-bold mb-4">Customize Dashboard</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Drag and drop to reorder widgets, or toggle their visibility.</p>
                  <div className="space-y-3">
                      {widgets.map((widget, index) => (
                          <div 
                              key={widget.id} 
                              className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-700 rounded-lg"
                              draggable
                              onDragStart={() => handleDragStart(index)}
                              onDragEnter={() => handleDragEnter(index)}
                              onDragEnd={handleDrop}
                              onDragOver={(e) => e.preventDefault()}
                          >
                              <div className="flex items-center">
                                  <button className="cursor-grab text-gray-400 mr-3">
                                      <GripVertical className="w-5 h-5" />
                                  </button>
                                  <span className="font-medium">{widget.title}</span>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                      type="checkbox" 
                                      checked={widget.isVisible} 
                                      onChange={() => toggleWidgetVisibility(widget.id)} 
                                      className="sr-only peer"
                                  />
                                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-primary-600"></div>
                              </label>
                          </div>
                      ))}
                  </div>
                  <div className="mt-6 flex justify-end">
                      <button onClick={() => setIsCustomizeModalOpen(false)} className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors">
                          Done
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;