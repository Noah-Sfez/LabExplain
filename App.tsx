import React, { useState } from 'react';
import type { LabTestInput, AnalysisResult } from './types';
import { Header } from './components/Header';
import { DataInput } from './components/DataInput';
import { ManualInputForm } from './components/ManualInputForm';
import { ResultDisplay } from './components/ResultDisplay';
import { analyzeLabResults, analyzeLabResultsFromImage } from './services/geminiService';
import { Spinner } from './components/Spinner';
import * as pdfjsLib from 'pdfjs-dist';

// Set up the PDF.js worker to enable in-browser PDF rendering.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.worker.mjs`;


const App: React.FC = () => {
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async (tests: LabTestInput[]) => {
        if (tests.length === 0 || tests.every(t => !t.name && !t.value)) {
            setError("Please enter at least one lab test result.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);
        try {
            const result = await analyzeLabResults(tests);
            setAnalysisResult(result);
        } catch (e) {
            setError(e instanceof Error ? e.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileUpload = async (file: File) => {
        if (!file) return;
    
        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);
    
        try {
            const fileReader = new FileReader();
            fileReader.readAsArrayBuffer(file);
    
            fileReader.onload = async (event) => {
                if (!event.target?.result) {
                    setError("Failed to read the PDF file.");
                    setIsLoading(false);
                    return;
                }
    
                try {
                    const pdfData = new Uint8Array(event.target.result as ArrayBuffer);
                    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
                    const numPages = pdf.numPages;
                    const canvases: HTMLCanvasElement[] = [];
                    let totalHeight = 0;
                    let maxWidth = 0;

                    // Render all pages of the PDF to separate canvases
                    for (let i = 1; i <= numPages; i++) {
                        const page = await pdf.getPage(i);
                        const viewport = page.getViewport({ scale: 2.0 });
                        const canvas = document.createElement('canvas');
                        canvas.width = viewport.width;
                        canvas.height = viewport.height;
                        const context = canvas.getContext('2d');
    
                        if (!context) {
                            throw new Error(`Could not create canvas context for page ${i}.`);
                        }
    
                        await page.render({ canvasContext: context, viewport: viewport }).promise;
                        canvases.push(canvas);
                        totalHeight += canvas.height;
                        if (canvas.width > maxWidth) {
                            maxWidth = canvas.width;
                        }
                    }

                    if (canvases.length === 0) {
                        throw new Error("This PDF appears to be empty.");
                    }

                    // Create a single canvas to stitch all page images together vertically
                    const stitchedCanvas = document.createElement('canvas');
                    stitchedCanvas.width = maxWidth;
                    stitchedCanvas.height = totalHeight;
                    const stitchedContext = stitchedCanvas.getContext('2d');

                    if (!stitchedContext) {
                        throw new Error("Could not create canvas context for stitching pages.");
                    }

                    // Fill with a white background to avoid transparency issues
                    stitchedContext.fillStyle = 'white';
                    stitchedContext.fillRect(0, 0, stitchedCanvas.width, stitchedCanvas.height);
                    
                    let currentY = 0;
                    for (const canvas of canvases) {
                        const xOffset = (maxWidth - canvas.width) / 2; // Center page horizontally
                        stitchedContext.drawImage(canvas, xOffset, currentY);
                        currentY += canvas.height;
                    }
    
                    const imageDataUrl = stitchedCanvas.toDataURL('image/jpeg', 0.95);
                    const base64Data = imageDataUrl.split(',')[1];
    
                    const result = await analyzeLabResultsFromImage(base64Data, 'image/jpeg');
                    setAnalysisResult(result);
                } catch (e) {
                    setError(e instanceof Error ? e.message : "Failed to process the PDF and get analysis.");
                } finally {
                    setIsLoading(false);
                }
            };
    
            fileReader.onerror = () => {
                setError("An error occurred while reading the file.");
                setIsLoading(false);
            };
        } catch (e) {
            setError(e instanceof Error ? e.message : "An error occurred during file processing.");
            setIsLoading(false);
        }
    };
    
    const handleReset = () => {
        setAnalysisResult(null);
        setError(null);
        setIsLoading(false);
    };

    return (
        <div className="bg-slate-50 min-h-screen font-sans text-slate-800">
            <Header />
            <main className="container mx-auto p-4 md:p-8">
                <div className="max-w-4xl mx-auto">
                    {!analysisResult && !isLoading && (
                        <>
                            <DataInput onFileUpload={handleFileUpload} />
                            <ManualInputForm onAnalyze={handleAnalyze} isLoading={isLoading} />
                        </>
                    )}

                    {isLoading && (
                        <div className="flex flex-col items-center justify-center bg-white p-12 rounded-lg shadow-md border border-slate-200">
                            <Spinner />
                            <p className="mt-4 text-lg text-slate-600 font-medium">Analyzing your results...</p>
                            <p className="mt-2 text-sm text-slate-500">This may take a moment. Please wait.</p>
                        </div>
                    )}
                    
                    {error && !isLoading && (
                         <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-md" role="alert">
                            <p className="font-bold">Error</p>
                            <p>{error}</p>
                            <button
                                onClick={handleReset}
                                className="mt-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {analysisResult && !isLoading && (
                        <ResultDisplay result={analysisResult} onReset={handleReset} />
                    )}

                    <footer className="text-center mt-12 text-sm text-slate-500">
                        <p>&copy; {new Date().getFullYear()} LabExplain. All rights reserved.</p>
                        <p className="mt-1">This tool is for informational purposes only and is not a substitute for professional medical advice.</p>
                    </footer>
                </div>
            </main>
        </div>
    );
};

export default App;