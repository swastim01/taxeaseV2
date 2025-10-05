import React, { useState, useMemo } from 'react';
import { UploadedFile, TaxCalculationResult, TaxRegime, TaxCalculationInputs, TdsValidationResult } from '../types';
import FileUploader from './FileUploader';
import Tooltip from './Tooltip';
import { extractDataFromDocument, validateTdsWithAI } from '../services/geminiService';
import { DEDUCTION_LIMITS } from '../constants';
import { Calculator, DocumentReport, InformationCircle, ClipboardDocumentList, Scale, Spinner, Pencil, CheckCircle, Exclamation } from './icons/Icons';
import ItrFormSelector from './ItrFormSelector';
import TaxSummaryDisplay from './TaxSummaryDisplay';
import { calculateTaxForAllRegimes } from '../services/taxService';


interface TaxFilingProps {
    uploadedFiles: UploadedFile[];
    setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
    taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null;
    setTaxResult: React.Dispatch<React.SetStateAction<{ oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null>>;
}

// Helper function to convert File to base64
const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
});

const TdsValidation: React.FC<{files: UploadedFile[]}> = ({ files }) => {
    const [isValidating, setIsValidating] = useState(false);
    const [validationResult, setValidationResult] = useState<TdsValidationResult | null>(null);

    const { form16, form26as } = useMemo(() => {
        const completedFiles = files.filter(f => f.status === 'completed' && f.extractedData);
        const form16 = completedFiles.find(f => f.extractedData?.document_type === 'Form 16');
        const form26as = completedFiles.find(f => f.extractedData?.document_type === 'Form 26AS');
        return { form16, form26as };
    }, [files]);

    const handleValidate = async () => {
        if (!form16?.extractedData || !form26as?.extractedData) return;
        setIsValidating(true);
        setValidationResult(null);
        try {
            const result = await validateTdsWithAI(form16.extractedData, form26as.extractedData);
            setValidationResult(result);
        } catch (error) {
            console.error(error);
            setValidationResult({ match: false, comment: 'An unexpected error occurred during validation.' });
        } finally {
            setIsValidating(false);
        }
    };

    if (!form16 || !form26as) {
        return null; // Don't render if both files aren't present and processed
    }

    return (
        <div className="mt-6 p-4 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <h3 className="text-md font-semibold mb-2">TDS Validation</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">We've detected both a Form 16 and a Form 26AS. You can ask our AI to validate them against each other for discrepancies.</p>
            <button 
                onClick={handleValidate} 
                disabled={isValidating}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors flex items-center"
            >
                {isValidating ? <Spinner className="w-5 h-5 mr-2 animate-spin" /> : <CheckCircle className="w-5 h-5 mr-2" />}
                {isValidating ? 'Validating...' : 'Validate TDS with AI'}
            </button>
            {validationResult && (
                <div className={`mt-4 p-3 rounded-md flex items-start space-x-3 ${validationResult.match ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                    {validationResult.match ? <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> : <Exclamation className="w-5 h-5 text-red-500 flex-shrink-0" />}
                    <div>
                         <p className={`text-sm font-semibold ${validationResult.match ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>Validation Result</p>
                         <p className={`text-xs ${validationResult.match ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>{validationResult.comment}</p>
                    </div>
                </div>
            )}
        </div>
    );
};


const TaxFiling: React.FC<TaxFilingProps> = ({ uploadedFiles, setUploadedFiles, taxResult, setTaxResult }) => {
    const [step, setStep] = useState(1);
    const [isCalculating, setIsCalculating] = useState(false);
    
    const [inputs, setInputs] = useState<TaxCalculationInputs>({
        salary: 500000,
        hraReceived: 0,
        otherIncome: 0,
        rentPaid: 0,
        isMetroCity: false,
        basicDeductions: 0,
        healthInsurancePremium: 0,
        educationLoanInterest: 0,
        housingLoanInterest: 0,
        donations: 0,
    });
    
    const [activeRegime, setActiveRegime] = useState<TaxRegime>(TaxRegime.New);

    const [incomeSources, setIncomeSources] = useState<string[]>([]);
    const [recommendedForm, setRecommendedForm] = useState<string | null>(null);

    // State for the data review modal
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [fileToEdit, setFileToEdit] = useState<UploadedFile | null>(null);
    const [editableExtractedData, setEditableExtractedData] = useState<Partial<UploadedFile['extractedData']>>({});


    const handleInputChange = (field: keyof TaxCalculationInputs, value: string | number | boolean) => {
        let processedValue = typeof value === 'string' ? parseFloat(value) || 0 : value;
        
        if (typeof processedValue === 'number') {
            if (processedValue < 0) processedValue = 0;
            
            if (field === 'basicDeductions' && processedValue > DEDUCTION_LIMITS.C80) {
                processedValue = DEDUCTION_LIMITS.C80;
            }
            if (field === 'healthInsurancePremium' && processedValue > DEDUCTION_LIMITS.D80) {
                processedValue = DEDUCTION_LIMITS.D80;
            }
            if (field === 'housingLoanInterest' && processedValue > DEDUCTION_LIMITS.HOUSE_LOAN_INTEREST) {
                processedValue = DEDUCTION_LIMITS.HOUSE_LOAN_INTEREST;
            }
        }

        setInputs(prev => ({ ...prev, [field]: processedValue }));
    };

    const calculateTax = () => {
        setIsCalculating(true);
        setTimeout(() => {
            try {
                const results = calculateTaxForAllRegimes(inputs);
                setTaxResult(results);
                setStep(4);
            } catch(e) {
                console.error("Tax calculation failed", e);
            } finally {
                setIsCalculating(false);
            }
        }, 1500);
    };

    const updateCalculatorFromFiles = (files: UploadedFile[]) => {
        let totalSalary = 0;
        let totalHra = 0;
        let totalBasicDeductions = 0;

        files.forEach(upFile => {
            if (upFile.status === 'completed' && upFile.extractedData) {
                totalSalary += upFile.extractedData.income || 0;
                totalHra += upFile.extractedData.hra || 0;
                totalBasicDeductions += (upFile.extractedData.deductions || 0) + (upFile.extractedData.providentFund || 0);
            }
        });

        setInputs(prevInputs => ({
            ...prevInputs,
            salary: totalSalary,
            hraReceived: totalHra,
            basicDeductions: Math.min(totalBasicDeductions, DEDUCTION_LIMITS.C80),
        }));
    };
    
    const handleConfirmEdit = () => {
        if (!fileToEdit) return;
    
        const updatedFiles = uploadedFiles.map(f =>
            f.id === fileToEdit.id
            ? { ...f, extractedData: editableExtractedData, fileObject: undefined }
            : f
        );
        setUploadedFiles(updatedFiles);
    
        updateCalculatorFromFiles(updatedFiles);
    
        setIsEditModalOpen(false);
        setFileToEdit(null);
        setEditableExtractedData({});
    };

    const handleCancelEdit = () => {
        setIsEditModalOpen(false);
        setFileToEdit(null);
        setEditableExtractedData({});
    };

    const handleFileProcessed = async (file: UploadedFile, context: string) => {
        if (!file.fileObject) {
            console.error("File object missing for processing:", file.name);
            setUploadedFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'failed' } : f));
            return;
        }
    
        try {
            const base64Content = await fileToBase64(file.fileObject);
            const extractedData = await extractDataFromDocument(file.name, file.type, context, base64Content);
    
            const fileWithData = { ...file, status: 'completed' as const, extractedData };
    
            // Set up the modal for user review
            setFileToEdit(fileWithData);
            setEditableExtractedData(extractedData);
            setIsEditModalOpen(true);
    
            // Update the file list to show 'completed' status, but DON'T aggregate yet.
            setUploadedFiles(currentFiles => 
                currentFiles.map(f => f.id === file.id ? { ...fileWithData, fileObject: undefined } : f)
            );
    
        } catch (error) {
            console.error("Error processing file with AI:", error);
            setUploadedFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'failed', fileObject: undefined } : f));
        }
    };


    const renderCalculatorForm = () => (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold border-b border-gray-300 dark:border-gray-600 pb-2 mb-4">Income Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField label="Salary Income" tooltip="Your total salary including basic, allowances, etc., before any deductions." value={inputs.salary} onChange={e => handleInputChange('salary', e.target.value)} />
                    <InputField label="HRA Received" tooltip="Total House Rent Allowance received from your employer." value={inputs.hraReceived} onChange={e => handleInputChange('hraReceived', e.target.value)} />
                    <InputField label="Income from Other Sources" tooltip="Income from interest, rent (if not house property), freelancing, etc." value={inputs.otherIncome} onChange={e => handleInputChange('otherIncome', e.target.value)} />
                </div>
            </div>
            <div>
                 <h3 className="text-lg font-semibold border-b border-gray-300 dark:border-gray-600 pb-2 mb-4">Deductions (for Old Regime)</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField label={`Section 80C (Max ${DEDUCTION_LIMITS.C80.toLocaleString('en-IN')})`} tooltip="Includes PF, LIC, ELSS, tuition fees, etc. Capped at ₹1,50,000." value={inputs.basicDeductions} onChange={e => handleInputChange('basicDeductions', e.target.value)} max={DEDUCTION_LIMITS.C80} />
                    <InputField label={`Section 80D (Max ${DEDUCTION_LIMITS.D80.toLocaleString('en-IN')})`} tooltip="Health insurance premium for self/family. Capped at ₹25,000 for non-seniors." value={inputs.healthInsurancePremium} onChange={e => handleInputChange('healthInsurancePremium', e.target.value)} max={DEDUCTION_LIMITS.D80} />
                    <InputField label={`Section 24(b) (Max ${DEDUCTION_LIMITS.HOUSE_LOAN_INTEREST.toLocaleString('en-IN')})`} tooltip="Interest on housing loan for a self-occupied property. Capped at ₹2,00,000." value={inputs.housingLoanInterest} onChange={e => handleInputChange('housingLoanInterest', e.target.value)} max={DEDUCTION_LIMITS.HOUSE_LOAN_INTEREST}/>
                    <InputField label="Interest on Education Loan (80E)" tooltip="Full interest paid on a loan for higher education is deductible." value={inputs.educationLoanInterest} onChange={e => handleInputChange('educationLoanInterest', e.target.value)} />
                    <InputField label="Donations (80G)" tooltip="Donations made to specified funds or charities." value={inputs.donations} onChange={e => handleInputChange('donations', e.target.value)} />
                </div>
            </div>
             <div>
                <h3 className="text-lg font-semibold border-b border-gray-300 dark:border-gray-600 pb-2 mb-4">HRA Exemption Helper (for Old Regime)</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <InputField label="Total Annual Rent Paid" tooltip="The total rent you paid during the financial year." value={inputs.rentPaid} onChange={e => handleInputChange('rentPaid', e.target.value)} />
                     <div className="flex items-center space-x-3 mt-6">
                         <input type="checkbox" id="metro" checked={inputs.isMetroCity} onChange={e => handleInputChange('isMetroCity', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"/>
                        <label htmlFor="metro" className="text-sm font-medium text-gray-700 dark:text-gray-300">I live in a Metro City (Delhi, Mumbai, Chennai, Kolkata)</label>
                    </div>
                </div>
            </div>
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 dark:border-blue-500 rounded-r-lg">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <InformationCircle className="h-5 w-5 text-blue-400 dark:text-blue-500" aria-hidden="true" />
                    </div>
                    <div className="ml-3">
                        <p className="text-sm text-blue-700 dark:text-blue-200">
                            <strong>Standard Deduction of ₹50,000</strong> is applied automatically to your salary income under both regimes, as per AY 2025-26 rules.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Tax Filing Workflow</h1>

            <div className={`p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm ${step !== 1 ? 'opacity-50' : ''}`}>
                <h2 className="text-xl font-semibold mb-4 flex items-center"><ClipboardDocumentList className="w-6 h-6 mr-2 text-primary-500" /> Step 1: Choose Your ITR Form</h2>
                <ItrFormSelector 
                    incomeSources={incomeSources}
                    setIncomeSources={setIncomeSources}
                    recommendedForm={recommendedForm}
                    setRecommendedForm={setRecommendedForm}
                />
                 <div className="mt-6 flex justify-end">
                    <button onClick={() => setStep(2)} disabled={!recommendedForm} className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-primary-300 dark:disabled:bg-primary-800 disabled:cursor-not-allowed transition-colors">
                        Next: Upload Documents
                    </button>
                </div>
            </div>

             <div className={`p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm ${step !== 2 ? 'opacity-50' : ''}`}>
                <h2 className="text-xl font-semibold mb-4 flex items-center"><DocumentReport className="w-6 h-6 mr-2 text-primary-500" /> Step 2: Upload Documents & Validate</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Upload documents like Form 16 & 26AS to let our AI assist you, or proceed directly to the calculator.</p>
                <FileUploader uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} onFileProcessed={handleFileProcessed} />
                <TdsValidation files={uploadedFiles} />
                 <div className="mt-6 flex justify-between">
                    <button onClick={() => setStep(1)} className="px-6 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                        Back
                    </button>
                    <button onClick={() => setStep(3)} className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors">
                        Next: Calculate Tax
                    </button>
                </div>
            </div>

            <div className={`p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm relative ${step !== 3 ? 'opacity-50' : ''}`}>
                 {isCalculating && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 flex flex-col items-center justify-center z-10 rounded-lg">
                        <Spinner className="w-12 h-12 text-primary-600 animate-spin" />
                        <p className="mt-4 text-lg font-semibold">Calculating your tax liability...</p>
                        <p className="text-sm text-gray-500">This might take a moment.</p>
                    </div>
                )}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold flex items-center"><Calculator className="w-6 h-6 mr-2 text-primary-500" /> Step 3: Calculate Your Tax (AY 2025-26)</h2>
                     <div className="flex items-center space-x-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                        {(Object.values(TaxRegime)).map(regime => (
                            <button key={regime as string} onClick={() => setActiveRegime(regime)} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${activeRegime === regime ? 'bg-primary-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                               {regime === TaxRegime.Compare ? <div className="flex items-center"><Scale className="w-4 h-4 mr-1.5"/> Compare</div> : regime}
                            </button>
                        ))}
                    </div>
                </div>
                {renderCalculatorForm()}
                <div className="mt-6 flex justify-between">
                    <button onClick={() => setStep(2)} className="px-6 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                        Back
                    </button>
                    <button onClick={calculateTax} disabled={isCalculating} className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-primary-400 transition-colors">
                        {isCalculating ? 'Calculating...' : 'Calculate & View Summary'}
                    </button>
                </div>
            </div>
            
            {taxResult && (
                <div className={`p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm ${step !== 4 ? 'opacity-50' : ''}`}>
                    <TaxSummaryDisplay 
                        results={taxResult}
                        inputs={inputs}
                        activeRegime={activeRegime}
                        recommendedForm={recommendedForm || "Not Selected"}
                    />
                     <div className="mt-8 flex justify-between items-center">
                        <button onClick={() => setStep(3)} className="px-6 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                            Back to Calculator
                        </button>
                    </div>
                </div>
            )}
             {isEditModalOpen && fileToEdit && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onMouseDown={handleCancelEdit}>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg p-6" onMouseDown={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold mb-2 flex items-center"><Pencil className="w-5 h-5 mr-2 text-primary-500"/> Review & Confirm Extracted Data</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">AI has extracted the following data from <span className="font-semibold">{fileToEdit.name}</span>. Please review, edit if necessary, and confirm to apply it to the calculator.</p>
                        <div className="space-y-4">
                             <ModalInputField 
                                label="Income / Salary"
                                value={editableExtractedData.income || ''}
                                onChange={e => setEditableExtractedData(p => ({...p, income: parseFloat(e.target.value) || 0}))}
                                tooltip="Total income or salary found for the period of the document."
                            />
                             <ModalInputField 
                                label="House Rent Allowance (HRA)"
                                value={editableExtractedData.hra || ''}
                                onChange={e => setEditableExtractedData(p => ({...p, hra: parseFloat(e.target.value) || 0}))}
                                tooltip="HRA amount mentioned in the document for the period."
                            />
                             <ModalInputField 
                                label="Other Deductions (e.g., 80C investments)"
                                value={editableExtractedData.deductions || ''}
                                onChange={e => setEditableExtractedData(p => ({...p, deductions: parseFloat(e.target.value) || 0}))}
                                tooltip="Tax-saving deductions like investments, not including PF."
                            />
                             <ModalInputField 
                                label="Provident Fund (PF) Contribution"
                                value={editableExtractedData.providentFund || ''}
                                onChange={e => setEditableExtractedData(p => ({...p, providentFund: parseFloat(e.target.value) || 0}))}
                                tooltip="Employee's contribution to Provident Fund for the period."
                            />
                        </div>
                        <div className="mt-6 flex justify-end space-x-3">
                            <button onClick={handleCancelEdit} className="px-6 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleConfirmEdit} className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors">
                                Confirm & Apply
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const InputField: React.FC<{label: string, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, tooltip: string, max?: number}> = ({label, value, onChange, tooltip, max}) => (
    <div>
        <div className="flex items-center space-x-1 mb-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <Tooltip text={tooltip}>
                <InformationCircle className="w-4 h-4 text-gray-400 cursor-help" />
            </Tooltip>
        </div>
        <input type="number" value={value} onChange={onChange} max={max} className="block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500" />
    </div>
);

const ModalInputField: React.FC<{label: string, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, tooltip: string}> = ({label, value, onChange, tooltip}) => (
    <div>
        <div className="flex items-center space-x-1 mb-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <Tooltip text={tooltip}>
                <InformationCircle className="w-4 h-4 text-gray-400 cursor-help" />
            </Tooltip>
        </div>
        <input 
            type="number" 
            value={value} 
            onChange={onChange} 
            className="block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500" 
        />
    </div>
);

export default TaxFiling;