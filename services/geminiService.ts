import { GoogleGenAI, Type } from "@google/genai";
import type { LabTestInput, AnalysisResult, AnalyzedLabTest } from '../types';
import { ResultStatus } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const resultSchema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "A brief, encouraging, and easy-to-understand summary of the overall lab results. Start by saying that this is not medical advice and the user should consult their doctor. Mention the number of tests within the normal range and the number that are outside the normal range."
        },
        results: {
            type: Type.ARRAY,
            description: "An array of analyzed lab test results.",
            items: {
                type: Type.OBJECT,
                properties: {
                    testName: { type: Type.STRING, description: "The name of the lab test." },
                    value: { type: Type.STRING, description: "The user's value for the test." },
                    unit: { type: Type.STRING, description: "The unit for the test value." },
                    refRange: { type: Type.STRING, description: "The reference range for the test." },
                    status: {
                        type: Type.STRING,
                        enum: ['NORMAL', 'LOW', 'HIGH', 'BORDERLINE_LOW', 'BORDERLINE_HIGH', 'INDETERMINATE'],
                        description: "The status of the test result compared to the reference range."
                    },
                    interpretation: {
                        type: Type.STRING,
                        description: "A simple, one or two-sentence explanation of what this test measures and what the result could mean in plain language. AVOID MEDICAL DIAGNOSES. Use analogies if helpful."
                    },
                    recommendation: {
                        type: Type.STRING,
                        description: "A helpful, non-prescriptive next step. For NORMAL results, provide an encouraging statement. For ABNORMAL (High, Low, Borderline) results, create a recommendation that follows these steps: 1. Start by strongly advising to consult a doctor. 2. Briefly explain the typical role of the tested substance in the body (e.g., 'Iron is crucial for carrying oxygen in your blood'). 3. Suggest discussing lifestyle factors with their doctor. 4. As part of this, provide *examples of food categories* that are typically rich in the substance, framed as topics for a conversation with a healthcare professional. For example, for low iron: 'It is important to discuss this result with your doctor. They can determine the cause and recommend a suitable plan. Iron is crucial for carrying oxygen in your blood. You might discuss dietary sources of iron with your provider, such as lean meats, poultry, fish, beans, and spinach.' This provides useful context without being a direct instruction. CRITICAL: NEVER say 'you should eat' or 'avoid' specific foods. The language must always frame these examples as points of discussion for a medical professional. DO NOT suggest specific treatments, diets, or supplements."
                    }
                },
                required: ["testName", "value", "unit", "refRange", "status", "interpretation", "recommendation"]
            }
        }
    },
    required: ["summary", "results"]
};

const promptInstructions = `
    Analyze the following medical lab test results. For each test, compare the user's value to the reference range and determine if it's normal, high, low, borderline, or indeterminate.
    Provide a simple, easy-to-understand interpretation for each result and a general summary.
    
    IMPORTANT RULES:
    1. DO NOT PROVIDE ANY MEDICAL DIAGNOSIS OR MEDICAL ADVICE.
    2. Always state that this is not a substitute for professional medical advice and the user should consult their doctor.
    3. Keep the language simple, clear, and encouraging. Use analogies if they help explain complex topics.
    4. Based on the reference range, determine the status. '10-20' means 10 is the lower bound and 20 is the upper bound.
    5. The user is a patient, not a medical professional. Explain things from their perspective.
    6. The output MUST conform to the provided JSON schema.
`;

/**
 * Extracts and parses JSON from a string, handling potential markdown code fences.
 * @param responseText The raw text response from the AI model.
 * @returns A parsed AnalysisResult object.
 * @throws An error if parsing fails or the object structure is invalid.
 */
const extractAndParseJson = (responseText: string): AnalysisResult => {
    let cleanText = responseText.trim();
    
    // Check for markdown code block and extract JSON from it
    const jsonMatch = cleanText.match(/```(?:json)?([\s\S]*?)```/);
    if (jsonMatch && jsonMatch[1]) {
        cleanText = jsonMatch[1];
    }

    try {
        const parsed = JSON.parse(cleanText);

        // Basic validation of the parsed structure
        if (!parsed || typeof parsed.summary !== 'string' || !Array.isArray(parsed.results)) {
            console.error("Parsed JSON is missing required fields (summary, results).", parsed);
            throw new Error("AI returned an incomplete data structure.");
        }
        
        return parsed as AnalysisResult;
    } catch (error) {
        console.error("Failed to parse JSON response from AI:", cleanText, error);
        throw new Error("The AI response was not in the expected format. Please try again.");
    }
};


export const analyzeLabResults = async (tests: LabTestInput[]): Promise<AnalysisResult> => {
    const prompt = `
        ${promptInstructions}

        Here are the lab results provided via manual text entry:
        ${tests.map(t => `- ${t.name}: ${t.value} ${t.unit} (Reference: ${t.refRange})`).join('\n')}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: resultSchema,
                temperature: 0.2,
            },
        });

        const parsedResult = extractAndParseJson(response.text);

        const orderedResults = tests.map(inputTest => {
            const foundResult = parsedResult.results.find((res: AnalyzedLabTest) => res.testName.toLowerCase() === inputTest.name.toLowerCase());
            return foundResult || {
                testName: inputTest.name,
                value: inputTest.value,
                unit: inputTest.unit,
                refRange: inputTest.refRange,
                status: ResultStatus.INDETERMINATE,
                interpretation: 'Could not analyze this result.',
                recommendation: 'Please check the input and try again.'
            };
        });

        return {
            summary: parsedResult.summary,
            results: orderedResults
        };

    } catch (error) {
        console.error("Error analyzing lab results:", error);
        throw new Error("Failed to get analysis from AI. Please check your input and try again.");
    }
};

export const analyzeLabResultsFromImage = async (imageBase64: string, mimeType: string): Promise<AnalysisResult> => {
    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType,
        },
    };

    const textPart = {
        text: `
            ${promptInstructions}

            The lab results are in the attached image. Please act as an OCR and data extraction tool to identify the tests, values, units, and reference ranges from the image before performing the analysis. If you cannot find a piece of information for a test (e.g., the unit), you can make a reasonable inference or leave it as an empty string.
        `
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [textPart, imagePart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: resultSchema,
                temperature: 0.1,
            },
        });
        
        const parsedResult = extractAndParseJson(response.text);
        
        return parsedResult;

    } catch (error) {
        console.error("Error analyzing lab results from image:", error);
        if (error instanceof Error && error.message.includes("format")) {
            throw error;
        }
        throw new Error("Failed to get analysis from the PDF image. The document might be unreadable or in an unsupported format.");
    }
};