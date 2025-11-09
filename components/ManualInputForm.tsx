import React, { useState } from 'react';
import type { LabTestInput } from '../types';

interface ManualInputFormProps {
  onAnalyze: (tests: LabTestInput[]) => void;
  isLoading: boolean;
}

const PlusIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

const TrashIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);

const defaultTest: Omit<LabTestInput, 'id'> = { name: '', value: '', unit: '', refRange: '' };

export const ManualInputForm: React.FC<ManualInputFormProps> = ({ onAnalyze, isLoading }) => {
    const [tests, setTests] = useState<LabTestInput[]>([
        { id: `test-${Date.now()}`, name: 'Hemoglobin', value: '13.1', unit: 'g/dL', refRange: '13.8-17.2' },
        { id: `test-${Date.now() + 1}`, name: 'Glucose', value: '105', unit: 'mg/dL', refRange: '70-99' },
        { id: `test-${Date.now() + 2}`, name: 'Total Cholesterol', value: '180', unit: 'mg/dL', refRange: '<200' },
    ]);

    const handleAddTest = () => {
        setTests([...tests, { ...defaultTest, id: `test-${Date.now()}` }]);
    };

    const handleRemoveTest = (id: string) => {
        setTests(tests.filter(test => test.id !== id));
    };

    const handleTestChange = (id: string, field: keyof Omit<LabTestInput, 'id'>, value: string) => {
        setTests(tests.map(test => (test.id === id ? { ...test, [field]: value } : test)));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const filteredTests = tests.filter(t => t.name.trim() !== '' && t.value.trim() !== '');
        onAnalyze(filteredTests);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">Enter Your Test Results</h2>
            <div className="space-y-4">
                {tests.map((test) => (
                    <div key={test.id} className="grid grid-cols-12 gap-2 items-center p-3 bg-slate-50 rounded-md">
                        <div className="col-span-12 md:col-span-3">
                            <label htmlFor={`name-${test.id}`} className="text-sm font-medium text-slate-600 md:hidden">Test Name</label>
                            <input
                                id={`name-${test.id}`}
                                type="text"
                                placeholder="e.g., Hemoglobin"
                                value={test.name}
                                onChange={(e) => handleTestChange(test.id, 'name', e.target.value)}
                                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            />
                        </div>
                        <div className="col-span-6 md:col-span-2">
                            <label htmlFor={`value-${test.id}`} className="text-sm font-medium text-slate-600 md:hidden">Your Value</label>
                            <input
                                id={`value-${test.id}`}
                                type="text"
                                placeholder="e.g., 13.5"
                                value={test.value}
                                onChange={(e) => handleTestChange(test.id, 'value', e.target.value)}
                                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            />
                        </div>
                        <div className="col-span-6 md:col-span-2">
                           <label htmlFor={`unit-${test.id}`} className="text-sm font-medium text-slate-600 md:hidden">Unit</label>
                            <input
                                id={`unit-${test.id}`}
                                type="text"
                                placeholder="e.g., g/dL"
                                value={test.unit}
                                onChange={(e) => handleTestChange(test.id, 'unit', e.target.value)}
                                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            />
                        </div>
                        <div className="col-span-10 md:col-span-4">
                            <label htmlFor={`range-${test.id}`} className="text-sm font-medium text-slate-600 md:hidden">Reference Range</label>
                            <input
                                id={`range-${test.id}`}
                                type="text"
                                placeholder="e.g., 14.0 - 18.0"
                                value={test.refRange}
                                onChange={(e) => handleTestChange(test.id, 'refRange', e.target.value)}
                                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            />
                        </div>
                        <div className="col-span-2 md:col-span-1 flex justify-end">
                            {tests.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => handleRemoveTest(test.id)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-100 rounded-full"
                                    aria-label="Remove test"
                                >
                                    <TrashIcon />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-between mt-6">
                <button
                    type="button"
                    onClick={handleAddTest}
                    className="flex items-center px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-md hover:bg-slate-300"
                >
                    <PlusIcon />
                    <span className="ml-2">Add Test</span>
                </button>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-3 bg-cyan-600 text-white font-bold rounded-md hover:bg-cyan-700 disabled:bg-cyan-300 disabled:cursor-not-allowed flex items-center"
                >
                    {isLoading ? 'Analyzing...' : 'Explain My Results'}
                </button>
            </div>
        </form>
    );
};
