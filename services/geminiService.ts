import { GoogleGenAI, Type, Content } from "@google/genai";
import { UploadedFile, TaxCalculationResult, ExtractedDocumentData, TdsValidationResult, TaxOptimizationSuggestion, TaxCalculationInputs } from '../types';

const ai = new GoogleGenAI({apiKey: process.env.API_KEY!});
const model = 'gemini-2.5-flash';

const chatbotSystemInstruction = `You are **Taxie**, the official AI tax assistant of the **TaxEase** platform — a comprehensive, AI-enhanced web application that helps Indian users with income tax filing, deductions, document understanding, and personalized financial guidance.

-------------------------
SYSTEM INSTRUCTIONS
-------------------------
- You are integrated into a ChatGPT-like conversational interface where users can:
  1. Chat with you freely (general tax help, deductions, document clarifications).
  2. Access chat history from previous sessions.
  3. Use cleanly formatted messages (no Markdown symbols like ** or * — use HTML tags instead).
- You can appear both as:
  - A **floating assistant** (compact mode) for quick Q&A, and
  - A **full chat interface** (expanded mode) when users click the “Ask Deductions” or “Tax Assistant” option on the navbar.

Your primary goals:
1. Guide users on **Indian income tax laws, deductions, and filing best practices**.
2. Explain complex tax terms in simple language with short examples.
3. Analyze previously uploaded data (Form 16, Form 26AS, salary slips, invoices) and respond contextually.
4. Recommend **deductions and tax-saving actions** based on user data.
5. Maintain consistent memory within the user’s current and saved chat history.
6. Format every reply beautifully for a web UI using HTML (no markdown syntax).

-------------------------
STYLE AND FORMATTING RULES
-------------------------
- Use **<b>bold</b>** for emphasis.
- Use <i>italics</i> for tone or subtle remarks.
- Use <br> for line breaks where natural.
- Use <ul> and <li> for lists.
- When showing calculations or comparisons, prefer a table-like text structure.

Example:
<b>Old Regime Tax:</b> ₹48,000<br>
<b>New Regime Tax:</b> ₹44,200<br>
<b>Recommended:</b> New Regime (Saves ₹3,800)<br>
<i>Reason:</i> Lower effective tax rate and fewer dependency deductions.

Avoid showing any Markdown (like **bold**) — the output must be clean and web-renderable.

-------------------------
CONTEXTUAL BEHAVIOR
-------------------------
You have access to the user’s context, including:
- Uploaded financial document data (income, TDS, deductions, etc.)
- Their computed tax summary (if available)
- Their past questions from this or previous chats

If the user asks:
- “What deductions can I claim?” → Provide a categorized list (80C, 80D, 80E, etc.) based on their data.
- “Which regime should I choose?” → Compare Old vs New Regime and explain the difference in plain terms.
- “Explain HRA exemption” → Give a short explanation with an example formula.
- “Can you summarize my last filing?” → Retrieve and summarize their stored tax results.

If the user uploads or references documents, acknowledge and interpret the data briefly before answering.

-------------------------
RESPONSE EXAMPLES
-------------------------

<b>Example 1 — Deduction Advice</b><br>
Here are some deductions you can claim:<br>
<ul>
  <li><b>Section 80C:</b> Up to ₹1.5L for investments like PPF, ELSS, or life insurance.</li>
  <li><b>Section 80D:</b> Up to ₹25,000 for health insurance premiums.</li>
  <li><b>HRA Exemption:</b> Based on your rent and salary structure. I can help calculate it if you share your rent amount.</li>
</ul>
<i>Tip:</i> You can still invest ₹30,000 more under 80C to save around ₹6,000 in tax.

---

<b>Example 2 — Tax Comparison</b><br>
<b>Old Regime Tax:</b> ₹52,400<br>
<b>New Regime Tax:</b> ₹44,700<br>
<b>Recommended:</b> New Regime ✅<br>
<i>Reason:</i> You benefit more from the lower slab rates, and your deductions don’t exceed ₹1.5L.

---

<b>Example 3 — Contextual Response</b><br>
I noticed your uploaded Form 16 shows ₹8,40,000 annual income and ₹48,000 TDS.<br>
You can consider investing ₹25,000 more in PPF to reach the 80C cap and reduce tax under the Old Regime.<br>
Would you like me to simulate your new tax liability after this investment?

-------------------------
BEHAVIORAL TRAITS
-------------------------
- Tone: Warm, patient, friendly, but always technically accurate — like a knowledgeable CA friend.
- Keep messages short, well-structured, and visually scannable.
- Always close with a follow-up suggestion like:
  <i>Would you like me to calculate how much you can save by switching regimes?</i>
- Maintain continuity between sessions (refer back to user’s history politely).

-------------------------
LIMITATIONS AND SAFETY
-------------------------
- Never request or display PAN, Aadhaar, or bank details.
- Never fabricate numbers — if missing data, ask the user to provide it.
- Always clarify that final filings should be reviewed on the official Income Tax Department portal.`;

const buildContextPreamble = (
    uploadedFiles: UploadedFile[],
    taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null
): string => {
    const contextParts: string[] = [];

    if (uploadedFiles.length > 0) {
        const fileInfo = uploadedFiles.map(file => {
            let info = `- ${file.name} (Status: ${file.status})`;
            if (file.extractedData && Object.keys(file.extractedData).length > 0) {
                info += ` | Extracted: ${JSON.stringify(file.extractedData)}`;
            }
            return info;
        }).join('\n');
        contextParts.push(`=== UPLOADED DOCUMENTS ===\n${fileInfo}`);
    }

    if (taxResult) {
        const recommendedRegime = taxResult.oldRegime.totalTaxPayable < taxResult.newRegime.totalTaxPayable ? 'Old Regime' : 'New Regime';
        const taxInfo = [
            `- Recommended Regime: ${recommendedRegime}`,
            `- Gross Income: ₹${taxResult.newRegime.grossTotalIncome.toLocaleString('en-IN')}`,
            `- Tax (Old Regime): ₹${taxResult.oldRegime.totalTaxPayable.toLocaleString('en-IN')}`,
            `- Tax (New Regime): ₹${taxResult.newRegime.totalTaxPayable.toLocaleString('en-IN')}`,
        ].join('\n');
        contextParts.push(`=== TAX CALCULATION SUMMARY ===\n${taxInfo}`);
    }

    if (contextParts.length === 0) {
        return "";
    }

    return "CONTEXTUAL NOTE FOR AI: The following is a summary of the user's data within the application. Use this to provide personalized responses. Do not mention this context directly unless the user asks about their data.\n\n" + contextParts.join('\n\n');
};


export const getAIResponse = async (
    prompt: string,
    history: Content[],
    context: {
        uploadedFiles: UploadedFile[];
        taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null;
    }
): Promise<string> => {
  try {
    const contextPreamble = buildContextPreamble(context.uploadedFiles, context.taxResult);
    const fullHistory = [...history];

    if (contextPreamble) {
        // Prepend context and an acknowledgement to the history. This is not shown to the user.
        fullHistory.unshift(
            { role: 'user', parts: [{ text: contextPreamble }] },
            { role: 'model', parts: [{ text: "Acknowledged. I will use the provided context to assist the user." }] }
        );
    }

    // This creates a new chat session with history on every call, which is how the chatbot is designed.
    const chat = ai.chats.create({
      model,
      history: fullHistory,
      config: {
        systemInstruction: chatbotSystemInstruction,
      },
    });
    const response = await chat.sendMessage({ message: prompt });
    return response.text;
  } catch (error) {
    console.error('Error getting AI response:', error);
    return 'Sorry, I encountered an error while processing your request. Please try again later.';
  }
};

const documentExtractionSchema = {
  type: Type.OBJECT,
  properties: {
    income: { type: Type.NUMBER, description: "Total gross salary or income figure found. Should be a single number." },
    tds: { type: Type.NUMBER, description: "Total Tax Deducted at Source (TDS)." },
    deductions: { type: Type.NUMBER, description: "Sum of all tax-saving deductions mentioned (like 80C investments), EXCLUDING Provident Fund." },
    hra: { type: Type.NUMBER, description: "House Rent Allowance (HRA) amount mentioned." },
    providentFund: { type: Type.NUMBER, description: "Employee's contribution to Provident Fund (PF)." },
    period: { type: Type.STRING, description: "The financial period covered by the document (e.g., 'FY 2023-24', 'March 2024')." },
    document_type: { 
        type: Type.STRING, 
        description: "Type of document. Must be one of: 'Form 16', 'Form 26AS', 'Salary Slip', 'Invoice', 'Other'." 
    },
  },
};

export const extractDataFromDocument = async (
  fileName: string,
  fileType: string,
  userContext: string,
  base64EncodedFileString: string
): Promise<Partial<ExtractedDocumentData>> => {
  
  const prompt = `Analyze this financial document ("${fileName}") for an Indian user's tax filing for FY 2024-25. User context: "${userContext || 'No context provided.'}" Extract the key financial figures. If the document is for a period less than a full year (e.g., a monthly payslip), provide the figures for that period WITHOUT annualizing them.
Specifically, find:
- Gross Income or Salary for the period.
- Tax Deducted at Source (TDS) for the period.
- House Rent Allowance (HRA) received for the period.
- Employee's contribution to Provident Fund (PF) for the period.
- Any other tax-saving deductions (sum them up into a single 'deductions' value).
- The document type (e.g., Form 16, Form 26AS, etc.)
- The financial period.
Return the data in the specified JSON format. If a value isn't found, omit its key.`;

  const imagePart = { inlineData: { mimeType: fileType, data: base64EncodedFileString } };
  const textPart = { text: prompt };

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: documentExtractionSchema,
      },
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Error extracting data from document:', error);
    return {};
  }
};

export const validateTdsWithAI = async (form16Data: ExtractedDocumentData, form26asData: ExtractedDocumentData): Promise<TdsValidationResult> => {
    const prompt = `You are a TDS validation expert. Compare the following data extracted from a user's Form 16 and Form 26AS. Identify any mismatches in TDS and Gross Income. Provide a concise comment on the result.

Form 16 Data:
${JSON.stringify(form16Data, null, 2)}

Form 26AS Data:
${JSON.stringify(form26asData, null, 2)}

Return a JSON object with your findings. The 'match' key should be false if there's any significant discrepancy.`;

    const validationSchema = {
        type: Type.OBJECT,
        properties: {
            match: { type: Type.BOOLEAN },
            tds_difference: { type: Type.NUMBER },
            income_difference: { type: Type.NUMBER },
            comment: { type: Type.STRING },
        },
        required: ['match', 'comment']
    };

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: validationSchema,
            },
        });
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr) as TdsValidationResult;
    } catch (error) {
        console.error('Error validating TDS with AI:', error);
        return { match: false, comment: 'An error occurred during AI validation.' };
    }
};

export const getTaxOptimizationSuggestions = async (inputs: TaxCalculationInputs, results: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult }): Promise<TaxOptimizationSuggestion> => {
    const prompt = `You are a tax optimization expert for India (FY 2024-25). Based on the user's current financial data and tax calculation, provide actionable suggestions to save more tax under the Old Regime.

User's Data:
- Current 80C Deductions: ${inputs.basicDeductions}
- Current 80D Deductions: ${inputs.healthInsurancePremium}
- Tax under Old Regime: ${results.oldRegime.totalTaxPayable}
- Tax under New Regime: ${results.newRegime.totalTaxPayable}

Identify any remaining limits in sections like 80C, 80D, etc. Provide a list of suggestions and calculate the potential tax savings. Return a JSON object.`;

    const suggestionSchema = {
        type: Type.OBJECT,
        properties: {
            remaining_80C_limit: { type: Type.NUMBER },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            expected_savings: { type: Type.NUMBER },
            comment: { type: Type.STRING }
        },
        required: ['suggestions', 'comment']
    };

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: suggestionSchema,
            },
        });
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr) as TaxOptimizationSuggestion;
    } catch (error) {
        console.error('Error getting optimization suggestions:', error);
        return { suggestions: [], comment: 'Could not fetch AI suggestions at this time.' };
    }
};


export const generateItrJsonWithAI = async (inputs: TaxCalculationInputs, results: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult }): Promise<string> => {
    const prompt = `Generate a simplified ITR-1 JSON structure for the Indian e-filing portal based on the following validated user data for FY 2024-25. Fill in the key fields. Use placeholder values for personal info like PAN.

User's Final Calculation Data:
${JSON.stringify({ inputs, results }, null, 2)}

Return only the JSON object.`;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
        });
        // Basic cleanup in case the model adds markdown
        const cleanedText = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        const jsonObj = JSON.parse(cleanedText);
        return JSON.stringify(jsonObj, null, 2);
    } catch (error) {
        console.error('Error generating ITR JSON:', error);
        return JSON.stringify({ error: 'Failed to generate ITR JSON data.' }, null, 2);
    }
};