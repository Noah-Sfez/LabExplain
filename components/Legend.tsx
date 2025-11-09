import React from 'react';

const LegendItem: React.FC<{ color: string, label: string }> = ({ color, label }) => (
    <div className="flex items-center space-x-2">
        <div className={`w-4 h-4 rounded-full ${color}`}></div>
        <span className="text-sm text-slate-600">{label}</span>
    </div>
);

export const Legend: React.FC = () => {
    return (
        <div className="flex flex-wrap gap-x-6 gap-y-2 p-3 bg-slate-100 rounded-md">
            <LegendItem color="bg-blue-500" label="Low" />
            <LegendItem color="bg-green-500" label="Normal" />
            <LegendItem color="bg-red-500" label="High" />
            <LegendItem color="bg-slate-400" label="Indeterminate" />
        </div>
    );
};
