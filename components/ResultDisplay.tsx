import React from 'react';
import type { AnalysisResult } from '../types';
import { ResultItem } from './ResultItem';
import { Legend } from './Legend';

interface ResultDisplayProps {
  result: AnalysisResult;
  onReset: () => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onReset }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-lg border border-slate-200">
            <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Your Explained Results</h2>
                    <p className="text-slate-500">Here's a simplified look at your lab report.</p>
                </div>
                <button
                    onClick={onReset}
                    className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-md hover:bg-slate-300 w-full sm:w-auto"
                >
                    Analyze New Report
                </button>
            </div>
            
            <div className="bg-cyan-50 border-l-4 border-cyan-500 text-cyan-800 p-4 rounded-md mb-6" role="status">
                <h3 className="font-bold text-lg mb-2">AI Summary</h3>
                <p>{result.summary}</p>
            </div>

            <Legend />
            
            <div className="space-y-4 mt-6">
                {result.results.map((item, index) => (
                    <ResultItem key={index} item={item} />
                ))}
            </div>

            <div className="mt-8 p-4 bg-amber-50 border-l-4 border-amber-400 text-amber-800 rounded-md">
                <h4 className="font-bold">Important Disclaimer</h4>
                <p className="text-sm">
                    LabExplain provides informational summaries and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with your doctor or a qualified healthcare provider with any questions you may have regarding a medical condition.
                </p>
            </div>
        </div>
    );
};
