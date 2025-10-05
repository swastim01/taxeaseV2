
import React, { useState } from 'react';
import { TaxCalculationResult, TaxRegime, TaxOptimizationSuggestion, TaxCalculationInputs } from '../types';
import { Download, CheckCircle, InformationCircle, Spinner, CodeBracket } from './icons/Icons';
import Tooltip from './Tooltip';
import { getTaxOptimizationSuggestions, generateItrJsonWithAI } from '../services/geminiService';

interface TaxSummaryDisplayProps {
  results: {
    oldRegime: TaxCalculationResult;
    newRegime: TaxCalculationResult;
  };
  inputs: TaxCalculationInputs;
  activeRegime: TaxRegime;
  recommendedForm: string;
}

const TaxOptimization: React.FC<{ inputs: TaxCalculationInputs, results: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } }> = ({ inputs, results }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [suggestion, setSuggestion] = useState<TaxOptimizationSuggestion | null>(null);

    const handleGetSuggestions = async () => {
        setIsLoading(true);
        try {
            const result = await getTaxOptimizationSuggestions(inputs, results);
            setSuggestion(result);
        } catch (error) {
            console.error(error);
            setSuggestion({ suggestions: [], comment: 'An error occurred while fetching suggestions.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
            <h3 className="text-lg font-semibold">AI Tax Optimization</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Discover potential ways to save on your taxes under the Old Regime.</p>
            {!suggestion && (
                <button 
                    onClick={handleGetSuggestions}
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400 transition-colors flex items-center"
                >
                    {isLoading && <Spinner className="w-5 h-5 mr-2 animate-spin" />}
                    {isLoading ? 'Analyzing...' : 'Get AI Tax Saving Tips'}
                </button>
            )}
            {suggestion && (
                <div className="mt-4 space-y-3">
                    <p className="text-sm italic text-gray-700 dark:text-gray-300">"{suggestion.comment}"</p>
                    {suggestion.suggestions.length > 0 && (
                        <div>
                             <ul className="space-y-2 list-disc list-inside">
                                {suggestion.suggestions.map((s, i) => <li key={i} className="text-sm">{s}</li>)}
                            </ul>
                            {suggestion.expected_savings && (
                                <p className="mt-3 font-semibold text-green-700 dark:text-green-300">
                                    Expected Additional Savings: ~{formatCurrency(suggestion.expected_savings)}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const summaryTooltips: Record<string, string> = {
    "Gross Total Income": "Your total income from all sources before any deductions are applied.",
    "Total Deductions": "The sum of all eligible deductions claimed (like Standard Deduction, 80C, HRA, etc.).",
    "Taxable Income": "The portion of your income that is subject to tax (Gross Income - Total Deductions).",
    "Tax Before Surcharge": "Tax calculated based on slab rates before any rebate or surcharge.",
    "Rebate u/s 87A": "A reduction in tax liability for individuals with income below a certain threshold.",
    "Surcharge": "An additional tax levied on high-income earners.",
    "Health & Edu Cess (4%)": "An additional tax at 4% on your tax liability plus surcharge.",
    "Total Tax Payable": "The final tax amount you need to pay for the financial year.",
};

const TaxSummaryDisplay: React.FC<TaxSummaryDisplayProps> = ({ results, inputs, activeRegime, recommendedForm }) => {

    const handleDownloadReport = () => {
        let reportContent = `
TaxEase - Tax Summary Report (AY 2025-26)
==============================================
Generated on: ${new Date().toLocaleDateString('en-IN')}
Recommended ITR Form: ${recommendedForm}
----------------------------------------------
        `.trim().replace(/^\s+/gm, '');
    
        const addSection = (result: TaxCalculationResult) => {
            return `
## ${result.regime} ##
----------------------------------------------
Gross Total Income:       ${formatCurrency(result.grossTotalIncome)}
Total Deductions:         ${formatCurrency(result.totalDeductions)}
Net Taxable Income:       ${formatCurrency(result.taxableIncome)}
----------------------------------------------
Tax Calculation:
  Tax Before Rebate/Surcharge: ${formatCurrency(result.taxBeforeSurcharge)}
  Rebate u/s 87A:             - ${formatCurrency(result.rebate)}
  Surcharge:                  + ${formatCurrency(result.surcharge)}
  Health & Education Cess:    + ${formatCurrency(result.healthAndEducationCess)}
----------------------------------------------
TOTAL TAX PAYABLE:        ${formatCurrency(result.totalTaxPayable)}
==============================================
            `.trim().replace(/^\s+/gm, '') + '\n\n';
        };

        if (activeRegime === TaxRegime.Compare) {
            reportContent += addSection(results.oldRegime);
            reportContent += addSection(results.newRegime);
        } else {
            reportContent += addSection(activeRegime === TaxRegime.Old ? results.oldRegime : results.newRegime);
        }

        reportContent += `Disclaimer: This is a provisional tax computation based on the data provided and the rules applicable for AY 2025-26.`;
    
        const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `TaxEase_Report_AY2526.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    
    const handleGenerateJson = async () => {
        const jsonString = await generateItrJsonWithAI(inputs, results);
        const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `TaxEase_ITR_Data.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const renderBreakdown = (result: TaxCalculationResult) => {
        const isWinner = activeRegime === TaxRegime.Compare && result.totalTaxPayable <= (result.regime === TaxRegime.Old ? results.newRegime.totalTaxPayable : results.oldRegime.totalTaxPayable);
        return (
             <div className={`p-4 rounded-lg ${isWinner ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500' : 'bg-gray-50 dark:bg-gray-700/50'}`}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">{result.regime}</h3>
                    {isWinner && <div className="flex items-center text-sm font-semibold text-green-600 dark:text-green-300 px-3 py-1 bg-green-200 dark:bg-green-800 rounded-full"><CheckCircle className="w-5 h-5 mr-1.5" /> Recommended</div>}
                </div>
                 <div className="space-y-2">
                    {Object.entries({
                        "Gross Total Income": result.grossTotalIncome,
                        "Total Deductions": result.totalDeductions,
                        "Taxable Income": result.taxableIncome,
                        "Tax Before Surcharge": result.taxBeforeSurcharge,
                        "Rebate u/s 87A": result.rebate,
                        "Surcharge": result.surcharge,
                        "Health & Edu Cess (4%)": result.healthAndEducationCess,
                    }).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center text-sm py-1 border-b border-gray-200 dark:border-gray-600">
                            <div className="flex items-center space-x-1.5">
                                <span className="text-gray-600 dark:text-gray-300">{key}</span>
                                {summaryTooltips[key] &&
                                    <Tooltip text={summaryTooltips[key]}>
                                        <InformationCircle className="w-4 h-4 text-gray-400 cursor-help" />
                                    </Tooltip>
                                }
                            </div>
                            <span className="font-medium">{key.startsWith('Rebate') ? `- ${formatCurrency(value)}` : formatCurrency(value)}</span>
                        </div>
                    ))}
                    <div className="flex justify-between items-center py-2 text-lg font-bold bg-primary-100 dark:bg-primary-900/50 rounded-lg px-3 mt-2">
                        <span className="text-primary-700 dark:text-primary-300">Total Tax Payable</span>
                        <span className="text-primary-700 dark:text-primary-300">{formatCurrency(result.totalTaxPayable)}</span>
                    </div>
                 </div>
            </div>
        );
    }
    
    return (
        <div>
            <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Tax Calculation Summary (AY 2025-26)</h2>
                <div className="flex items-center space-x-3">
                    <button onClick={handleDownloadReport} className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-700 transition-colors">
                        <Download className="w-5 h-5" />
                        <span>Download Report</span>
                    </button>
                    <button onClick={handleGenerateJson} className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700 transition-colors">
                        <CodeBracket className="w-5 h-5" />
                        <span>Generate ITR JSON</span>
                    </button>
                </div>
            </div>

            {activeRegime === TaxRegime.Compare ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {renderBreakdown(results.oldRegime)}
                    {renderBreakdown(results.newRegime)}
                </div>
            ) : (
                <div className="max-w-2xl mx-auto">
                    {renderBreakdown(activeRegime === TaxRegime.Old ? results.oldRegime : results.newRegime)}
                </div>
            )}
            
            <TaxOptimization inputs={inputs} results={results} />
        </div>
    );
};

export default TaxSummaryDisplay;