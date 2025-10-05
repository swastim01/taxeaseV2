import React, { useState, useCallback, useRef } from 'react';
import { UploadedFile } from '../types';
import { Upload, CheckCircle, Refresh, Exclamation } from './icons/Icons';

interface FileUploaderProps {
    uploadedFiles: UploadedFile[];
    setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
    onFileProcessed: (file: UploadedFile, context: string) => Promise<void>;
}

const FileUploader: React.FC<FileUploaderProps> = ({ uploadedFiles, setUploadedFiles, onFileProcessed }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [userContext, setUserContext] = useState<Record<string, string>>({});
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFiles = useCallback((files: FileList) => {
        if (!files) return;
        const newFiles: UploadedFile[] = Array.from(files).map(file => ({
            id: `${file.name}-${Date.now()}`,
            name: file.name,
            type: file.type,
            size: file.size,
            fileObject: file,
            status: 'pending',
            progress: 0
        }));
        setUploadedFiles(prev => [...prev, ...newFiles]);
    }, [setUploadedFiles]);

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
        }
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFiles(e.target.files);
        }
    };
    
    const processFile = (file: UploadedFile) => {
        setUploadedFiles(prev => prev.map(f => f.id === file.id ? {...f, status: 'processing'} : f));
        const interval = setInterval(() => {
            setUploadedFiles(prev => prev.map(f => {
                if (f.id === file.id && f.progress < 90) {
                    return {...f, progress: f.progress + 10};
                }
                return f;
            }));
        }, 100);

        onFileProcessed(file, userContext[file.id] || '').finally(() => {
             clearInterval(interval);
             setUploadedFiles(prev => prev.map(f => f.id === file.id ? {...f, progress: 100} : f));
        });
    };

    return (
        <div className="space-y-4">
            <div 
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex justify-center items-center w-full px-6 py-10 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'}`}
            >
                <div className="text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        <span className="font-semibold text-primary-600 dark:text-primary-400">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">PDF, PNG, JPG (Form 16, 26AS, Salary slips, etc.)</p>
                </div>
                 <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg"
                />
            </div>
            
            <div className="space-y-3">
                {uploadedFiles.map(file => (
                    <div key={file.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="flex items-center space-x-4">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{file.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{(file.size / 1024).toFixed(2)} KB {file.extractedData?.document_type && `(${file.extractedData.document_type})`}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                {file.status === 'completed' && <CheckCircle className="w-5 h-5 text-green-500" />}
                                {file.status === 'failed' && <Exclamation className="w-5 h-5 text-red-500" />}
                                {file.status === 'processing' && <Refresh className="w-5 h-5 text-blue-500 animate-spin" />}
                            </div>
                        </div>

                        {file.status === 'completed' && file.extractedData && (
                            <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                                <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Extracted Data ({file.extractedData.period || 'N/A'}):</p>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                                    <span>Income: <span className="font-medium text-gray-700 dark:text-gray-200">₹{file.extractedData.income?.toLocaleString('en-IN') || 'N/A'}</span></span>
                                    <span>TDS: <span className="font-medium text-gray-700 dark:text-gray-200">₹{file.extractedData.tds?.toLocaleString('en-IN') || 'N/A'}</span></span>
                                    <span>HRA: <span className="font-medium text-gray-700 dark:text-gray-200">₹{file.extractedData.hra?.toLocaleString('en-IN') || 'N/A'}</span></span>
                                    <span>PF: <span className="font-medium text-gray-700 dark:text-gray-200">₹{file.extractedData.providentFund?.toLocaleString('en-IN') || 'N/A'}</span></span>
                                    <span>Deductions: <span className="font-medium text-gray-700 dark:text-gray-200">₹{file.extractedData.deductions?.toLocaleString('en-IN') || 'N/A'}</span></span>
                                </div>
                            </div>
                        )}

                        {file.status === 'pending' && (
                             <div className="mt-2">
                                <input 
                                    type="text"
                                    placeholder="Add context (e.g., 'This is my March salary slip')"
                                    value={userContext[file.id] || ''}
                                    onChange={(e) => setUserContext(prev => ({...prev, [file.id]: e.target.value}))}
                                    className="block w-full text-xs bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm py-1 px-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                                />
                                <button onClick={() => processFile(file)} className="mt-2 px-3 py-1 text-xs bg-primary-600 text-white rounded-md hover:bg-primary-700">
                                    Process with AI
                                </button>
                             </div>
                        )}
                        {(file.status === 'processing' || file.status === 'uploading') && (
                            <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-600 mt-2">
                                <div className="bg-primary-600 h-1.5 rounded-full" style={{width: `${file.progress}%`}}></div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FileUploader;