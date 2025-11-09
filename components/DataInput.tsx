import React, { useRef } from 'react';

interface DataInputProps {
    onFileUpload: (file: File) => void;
}

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
    </svg>
);

const EditIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
    </svg>
);

export const DataInput: React.FC<DataInputProps> = ({ onFileUpload }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onFileUpload(file);
            // Reset the input value to allow uploading the same file again
            if(fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-2">How it works</h2>
            <p className="text-slate-600 mb-6">
                Get clear explanations for your lab results. You can upload a PDF or enter your data manually below.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border-2 border-dashed border-slate-300 rounded-lg text-center text-slate-600 hover:border-cyan-500 hover:bg-cyan-50 transition-colors cursor-pointer">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="application/pdf"
                        className="hidden"
                        aria-hidden="true"
                    />
                    <button
                        onClick={handleUploadClick}
                        className="w-full h-full flex flex-row items-center justify-center font-semibold"
                        aria-label="Upload Lab Report in PDF format"
                    >
                        <UploadIcon />
                        <span>Upload Lab Report (PDF)</span>
                    </button>
                </div>
                <div className="p-4 border-2 border-cyan-500 rounded-lg flex items-center justify-center text-center bg-cyan-50 text-cyan-800 font-semibold">
                    <EditIcon />
                    <span>Enter Data Manually</span>
                </div>
            </div>
        </div>
    );
};