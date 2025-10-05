import { ChatSession, AIChatMessage, UploadedFile, TaxCalculationResult } from '../types';
import { getAIResponse } from './geminiService';
import { Content } from '@google/genai';

// Mock chat service
let sessions: ChatSession[] = [
    {
        id: 'session-1',
        title: 'Capital Gains Query',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        model: 'gemini-2.5-flash',
        messages: [
            { id: 'msg-1', role: 'user', content: 'How are long-term capital gains on stocks taxed?', timestamp: new Date().toISOString() },
            { id: 'msg-2', role: 'model', content: '<b>Long-term capital gains (LTCG)</b> on listed equity shares are taxed at <b>10%</b> on gains exceeding ₹1 lakh per financial year, under Section 112A. No indexation benefit is available.', timestamp: new Date().toISOString() },
        ],
    },
    {
        id: 'session-2',
        title: 'New vs Old Regime',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        model: 'gemini-2.5-flash',
        messages: [
            { id: 'msg-3', role: 'user', content: 'Is standard deduction available in the new tax regime?', timestamp: new Date().toISOString() },
            { id: 'msg-4', role: 'model', content: 'Yes, for salaried individuals, the <b>standard deduction of ₹50,000</b> is available under the new tax regime from FY 2023-24 (AY 2024-25) onwards.', timestamp: new Date().toISOString() },
        ],
    },
];

export const getChatSessions = async (): Promise<ChatSession[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...sessions]), 300));
};

export const getSessionById = async (sessionId: string): Promise<ChatSession | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(sessions.find(s => s.id === sessionId)), 100));
};

export const createNewSession = async (): Promise<ChatSession> => {
    const newSession: ChatSession = {
        id: `session-${Date.now()}`,
        title: 'New Chat',
        timestamp: new Date().toISOString(),
        model: 'gemini-2.5-flash',
        messages: [],
    };
    sessions.unshift(newSession);
    return new Promise(resolve => resolve(newSession));
};

export const sendMessage = async (
    sessionId: string,
    message: string,
    context: {
        uploadedFiles: UploadedFile[];
        taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null;
    }
): Promise<AIChatMessage> => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session) throw new Error('Session not found');

    const userMessage: AIChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
    };
    session.messages.push(userMessage);

    const chatHistory: Content[] = session.messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
    }));

    // Remove the latest user message from history for getAIResponse, as it's the current prompt.
    const historyForAI = chatHistory.slice(0, -1);

    const aiText = await getAIResponse(message, historyForAI, context);

    const aiResponse: AIChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        content: aiText,
        timestamp: new Date().toISOString(),
    };
    
    session.messages.push(aiResponse);
    return aiResponse;
};