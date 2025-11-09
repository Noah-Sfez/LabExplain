import React from 'react';
import { AnalyzedLabTest, ResultStatus } from '../types';

interface ResultItemProps {
    item: AnalyzedLabTest;
}

const statusConfig = {
    [ResultStatus.NORMAL]: {
        bgColor: 'bg-green-100',
        borderColor: 'border-green-500',
        textColor: 'text-green-800',
        dotColor: 'bg-green-500',
        label: 'Normal'
    },
    [ResultStatus.LOW]: {
        bgColor: 'bg-blue-100',
        borderColor: 'border-blue-500',
        textColor: 'text-blue-800',
        dotColor: 'bg-blue-500',
        label: 'Low'
    },
    [ResultStatus.BORDERLINE_LOW]: {
        bgColor: 'bg-blue-100',
        borderColor: 'border-blue-400',
        textColor: 'text-blue-700',
        dotColor: 'bg-blue-400',
        label: 'Borderline Low'
    },
    [ResultStatus.HIGH]: {
        bgColor: 'bg-red-100',
        borderColor: 'border-red-500',
        textColor: 'text-red-800',
        dotColor: 'bg-red-500',
        label: 'High'
    },
    [ResultStatus.BORDERLINE_HIGH]: {
        bgColor: 'bg-red-100',
        borderColor: 'border-red-400',
        textColor: 'text-red-700',
        dotColor: 'bg-red-400',
        label: 'Borderline High'
    },
    [ResultStatus.INDETERMINATE]: {
        bgColor: 'bg-slate-100',
        borderColor: 'border-slate-400',
        textColor: 'text-slate-600',
        dotColor: 'bg-slate-400',
        label: 'Indeterminate'
    }
};

const getStatusPosition = (value: number, range: string): number => {
    // 1. Normalize the range string for robust parsing
    const cleanedRange = range
        .replace(/,/g, '.')
        .replace(/\s*à\s*|\s*a\s*/g, '-') // Handle "à", "a" as separators
        .replace(/inf/i, '<')
        .replace(/sup/i, '>')
        .trim();

    let position: number | null = null;

    // 2. Parse and calculate position
    const rangeParts = cleanedRange.split('-').map(s => parseFloat(s.trim()));
    
    // Case: Bounded range (e.g., "10 - 20")
    if (rangeParts.length === 2 && !isNaN(rangeParts[0]) && !isNaN(rangeParts[1])) {
        const [min, max] = rangeParts.sort((a, b) => a - b);
        
        if (value >= min && value <= max) {
            // Normal: map to middle 50% of the bar (25% to 75%)
            const rangeWidth = max - min;
            position = 25 + ((value - min) / (rangeWidth || 1)) * 50;
        } else if (value < min) {
            // Low: map values from 0 to min into the 0% to 25% space
            position = (value / (min || 1)) * 25;
        } else { // value > max
            // High: map values above max into the 75% to 100% space
            const rangeWidth = max - min;
            // Visual scale is one rangeWidth above max before hitting 100%
            const scale = rangeWidth > 0 ? rangeWidth : max;
            const distance = value - max;
            position = 75 + (distance / (scale || 1)) * 25;
        }
    } else {
        // Case: Upper or lower bound (e.g., "<100" or ">50")
        const singleValueMatch = cleanedRange.match(/[<>]\s*(\d+(\.\d+)?)/);
        if (singleValueMatch) {
            const limit = parseFloat(singleValueMatch[1]);

            if (cleanedRange.startsWith('<')) { // Upper bound
                // Normal is below the limit. Threshold is at 75%.
                // Visual scale goes up to 1.5x the limit before hitting 100%
                const scale = limit * 1.5;
                position = (value / (scale || 1)) * 100;
            } else if (cleanedRange.startsWith('>')) { // Lower bound
                // Normal is above the limit. Threshold is at 25%.
                if (value <= limit) {
                    position = (value / (limit || 1)) * 25;
                } else {
                    // Visual scale for normal values goes up to 3x the limit
                    const scale = limit * 2;
                    const distance = value - limit;
                    position = 25 + (distance / (scale || 1)) * 75;
                }
            }
        }
    }

    if (position === null) {
        return 50; // Fallback for un-parsable ranges
    }

    // 3. Clamp the final value to be within the visible bar area for aesthetics
    return Math.max(2, Math.min(98, position));
};


export const ResultItem: React.FC<ResultItemProps> = ({ item }) => {
    const config = statusConfig[item.status] || statusConfig[ResultStatus.INDETERMINATE];
    const userValueNum = parseFloat(item.value.replace(',', '.'));
    const position = isNaN(userValueNum) ? 50 : getStatusPosition(userValueNum, item.refRange);
    
    return (
        <div className={`p-4 rounded-lg border-l-4 ${config.borderColor} ${config.bgColor} ${config.textColor}`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <h3 className="text-lg font-bold">{item.testName}</h3>
                <div className={`mt-2 md:mt-0 px-3 py-1 text-sm font-semibold rounded-full ${config.bgColor} border ${config.borderColor}`}>{config.label}</div>
            </div>

            <div className="mt-2 md:grid md:grid-cols-3 md:gap-4 items-center">
                <div className="font-semibold text-lg">
                    {item.value} <span className="text-sm font-normal text-slate-500">{item.unit}</span>
                    <p className="text-xs font-normal text-slate-500 mt-1">Ref: {item.refRange}</p>
                </div>
                <div className="col-span-2 mt-4 md:mt-0">
                    <div className="relative h-2 bg-slate-200 rounded-full">
                         <div className="absolute h-full bg-gradient-to-r from-blue-300 via-green-300 to-red-300 rounded-full w-full"></div>
                        <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md" style={{ left: `calc(${position}% - 8px)` }}>
                            <div className={`w-full h-full rounded-full ${config.dotColor}`}></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-300/50">
                <p className="text-sm"><strong>Explanation:</strong> {item.interpretation}</p>
                <p className="text-sm mt-2"><strong>Recommendation:</strong> {item.recommendation}</p>
            </div>
        </div>
    );
};