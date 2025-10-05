
import { TaxCalculationResult, Notification, Expense } from '../types';

export const generateNotifications = (taxResult: TaxCalculationResult | null, expenses: Expense[]): Notification[] => {
    const notifications: Notification[] = [];
    const now = new Date();

    // 1. Tax Due Date Alert
    const dueDate = new Date(now.getFullYear(), 6, 31); // July 31st
    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue > 0 && daysUntilDue <= 30) {
        notifications.push({
            id: 'due-date-alert',
            type: 'warning',
            title: 'ITR Filing Deadline Approaching',
            message: `The deadline to file your Income Tax Return is July 31, 2024. You have ${daysUntilDue} days left.`,
            timestamp: now.toISOString(),
        });
    }

    if (taxResult) {
        // 2. Calculation Success Alert
        notifications.push({
            id: 'calc-success',
            type: 'success',
            title: 'Tax Calculation Complete',
            message: `Your tax liability of ₹${taxResult.totalTaxPayable.toLocaleString('en-IN')} has been calculated successfully.`,
            timestamp: now.toISOString(),
        });
        
        // 3. Anomaly Detection (High Deductions)
        // FIX: Changed `totalIncome` to `grossTotalIncome` to match the type definition.
        if (taxResult.totalDeductions > taxResult.grossTotalIncome * 0.5 && taxResult.grossTotalIncome > 0) {
             notifications.push({
                id: 'anomaly-deductions',
                type: 'warning',
                title: 'Potential Anomaly Detected',
                message: 'Your total deductions seem high compared to your income. Please double-check your entries for accuracy.',
                timestamp: now.toISOString(),
            });
        }

        // 4. Tax Liability Alert
        if(taxResult.totalTaxPayable > 0) {
            notifications.push({
                id: 'tax-liability-alert',
                type: 'info',
                title: 'Tax Liability Reminder',
                message: `Your total tax payable is ₹${taxResult.totalTaxPayable.toLocaleString('en-IN')}. Please ensure this is paid before the deadline.`,
                timestamp: now.toISOString(),
            });
        }
    } else {
        notifications.push({
             id: 'no-calc-info',
            type: 'info',
            title: 'Get Started with Filing',
            message: 'You haven\'t calculated your tax yet. Navigate to the Tax Filing section to begin.',
            timestamp: now.toISOString(),
        });
    }

    return notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};
