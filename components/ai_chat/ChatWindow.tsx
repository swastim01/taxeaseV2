import React, { useState, useEffect, useRef } from 'react';
import MessageInput from './MessageInput';
import ChatMessageBubble from './ChatMessageBubble';
import { AIChatMessage, ChatSession, UploadedFile, TaxCalculationResult } from '../../types';
import * as chatService from '../../services/chatService';

interface ChatWindowProps {
    activeSessionId: string | null;
    uploadedFiles: UploadedFile[];
    taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ activeSessionId, uploadedFiles, taxResult }) => {
    const [session, setSession] = useState<ChatSession | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const loadSession = async () => {
            if (activeSessionId) {
                setIsLoading(true);
                const fetchedSession = await chatService.getSessionById(activeSessionId);
                setSession(fetchedSession || null);
                setIsLoading(false);
            }
        };
        loadSession();
    }, [activeSessionId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [session?.messages]);

    const handleSendMessage = async (message: string) => {
        if (!session) return;

        const userMsg: AIChatMessage = { id: `temp-user-${Date.now()}`, role: 'user', content: message, timestamp: new Date().toISOString() };
        
        // Optimistically update UI with user message
        setSession(prev => prev ? ({ ...prev, messages: [...prev.messages, userMsg] }) : null);

        // Wait for a moment before showing loading indicator to improve perceived performance
        setTimeout(() => {
             const loadingMsg: AIChatMessage = { id: `temp-ai-${Date.now()}`, role: 'model', content: '...', timestamp: new Date().toISOString(), isLoading: true };
             setSession(prev => {
                if (!prev || prev.messages.some(m => m.isLoading)) return prev;
                return {...prev, messages: [...prev.messages, loadingMsg]};
             });
        }, 200);


        const aiResponse = await chatService.sendMessage(session.id, message, { uploadedFiles, taxResult });
        
        setSession(prev => {
            if (!prev) return null;
            // Filter out temporary user message and loading indicators
            const newMessages = prev.messages.filter(m => !m.id.startsWith('temp-'));
            return {...prev, messages: [...newMessages, userMsg, aiResponse]};
        });
    };
    
    if (!activeSessionId) {
        return <div className="flex-1 flex items-center justify-center text-gray-500"><p>Select a chat from the sidebar to begin.</p></div>;
    }

    if (isLoading) {
        return <div className="flex-1 flex items-center justify-center text-gray-500"><p>Loading chat...</p></div>;
    }

    return (
        <div className="flex-1 flex flex-col bg-gray-100 dark:bg-gray-900">
            <header className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                <h2 className="font-semibold">{session?.title}</h2>
            </header>
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-4 max-w-4xl mx-auto w-full">
                    {session?.messages.map(msg => (
                        <ChatMessageBubble key={msg.id} message={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <MessageInput onSendMessage={handleSendMessage} />
        </div>
    );
};

export default ChatWindow;