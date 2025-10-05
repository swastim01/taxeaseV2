import React, { useEffect } from 'react';
import { recommendItrForm } from '../services/taxService';
import { ITR_FORMS } from '../constants';
import { CheckCircle } from './icons/Icons';

interface ItrFormSelectorProps {
  incomeSources: string[];
  setIncomeSources: React.Dispatch<React.SetStateAction<string[]>>;
  recommendedForm: string | null;
  setRecommendedForm: React.Dispatch<React.SetStateAction<string | null>>;
}

const INCOME_SOURCE_OPTIONS = [
  { id: 'salary', label: 'Salary, Pension, or Interest Income' },
  { id: 'multiple_houses', label: 'Income from more than one House Property' },
  { id: 'capital_gains', label: 'Capital Gains (from selling stocks, property, etc.)' },
  { id: 'business_profession', label: 'Income from Business or Profession' },
  { id: 'presumptive_business', label: 'Business Income under Presumptive Scheme (44AD, 44ADA)' },
  { id: 'director_unlisted', label: 'Director in a company or hold unlisted equity shares' },
];

const ItrFormSelector: React.FC<ItrFormSelectorProps> = ({
  incomeSources,
  setIncomeSources,
  recommendedForm,
  setRecommendedForm,
}) => {
  useEffect(() => {
    const recommendation = recommendItrForm(incomeSources);
    setRecommendedForm(recommendation);
  }, [incomeSources, setRecommendedForm]);

  const handleCheckboxChange = (id: string) => {
    setIncomeSources((prev) =>
      prev.includes(id) ? prev.filter((sourceId) => sourceId !== id) : [...prev, id]
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h3 className="text-lg font-semibold mb-4">Select Your Income Sources</h3>
        <div className="space-y-3">
          {INCOME_SOURCE_OPTIONS.map((option) => (
            <label
              key={option.id}
              className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <input
                type="checkbox"
                checked={incomeSources.includes(option.id)}
                onChange={() => handleCheckboxChange(option.id)}
                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm font-medium">{option.label}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-lg font-semibold mb-4">Recommended ITR Form</h3>
        <div className="space-y-3">
          {ITR_FORMS.map((form) => (
            <div
              key={form.id}
              className={`p-4 border rounded-lg transition-all duration-300 ${
                recommendedForm === form.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-lg scale-105'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
              }`}
            >
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-lg">{form.name}</h4>
                {recommendedForm === form.id && <CheckCircle className="w-6 h-6 text-primary-500" />}
              </div>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{form.description}</p>
            </div>
          ))}
          {!recommendedForm && incomeSources.length > 0 && (
             <p className="text-center text-sm text-yellow-600 dark:text-yellow-400 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                Based on your selections, we're recommending a general form. Please consult a tax professional for complex scenarios.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItrFormSelector;
