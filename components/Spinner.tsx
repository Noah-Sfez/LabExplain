import React from 'react';

export const Spinner: React.FC = () => (
    <div
        className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-500"
        role="status"
        aria-live="polite"
    >
        <span className="sr-only">Loading...</span>
    </div>
);
