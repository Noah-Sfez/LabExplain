import React from 'react';

const LabIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
    </svg>
);

export const Header: React.FC = () => {
    return (
        <header className="bg-white shadow-md border-b border-slate-200">
            <div className="container mx-auto p-4 flex items-center space-x-3">
                <LabIcon/>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">LabExplain</h1>
                    <p className="text-sm text-slate-500">Your Medical Test Results, Simplified.</p>
                </div>
            </div>
        </header>
    );
};
