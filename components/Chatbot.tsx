

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UploadedFile, TaxCalculationResult } from '../types';
import { getAIResponse } from '../services/geminiService';
// FIX: Corrected import path for icon components.
import { Chat, Send, Close, Bot } from './icons/Icons';

interface ChatbotProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    uploadedFiles: UploadedFile[];
    taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null;
}

const Chatbot: React.FC<ChatbotProps> = ({ isOpen, setIsOpen, uploadedFiles, taxResult }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'ai', text: "Hello! I'm your AI tax assistant. How can I help you today?" }
  ]);
  const [userInput, setUserInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
        scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const userMessage: ChatMessage = { id: Date.now().toString(), sender: 'user', text: userInput };
    setMessages(prev => [...prev, userMessage]);
    setUserInput('');

    // Add loading indicator for AI response
    const loadingMessage: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'ai', text: '...', isLoading: true };
    setMessages(prev => [...prev, loadingMessage]);

    const chatHistory = messages.map(msg => ({
        role: msg.sender === 'user' ? ('user' as const) : ('model' as const),
        parts: [{ text: msg.text }]
    }));
    
    try {
        const aiText = await getAIResponse(userInput, chatHistory as any, { uploadedFiles, taxResult });
        const aiMessage: ChatMessage = { id: (Date.now() + 2).toString(), sender: 'ai', text: aiText };
        setMessages(prev => [...prev.slice(0, -1), aiMessage]); // Replace loading message with actual response
    } catch (error) {
        const errorMessage: ChatMessage = { id: (Date.now() + 2).toString(), sender: 'ai', text: 'Sorry, I encountered an error. Please try again.' };
        setMessages(prev => [...prev.slice(0, -1), errorMessage]);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="fixed bottom-6 right-6 bg-primary-600 text-white p-4 rounded-full shadow-lg hover:bg-primary-700 transition-transform hover:scale-110 z-50"
        aria-label="Toggle Chatbot"
      >
        {isOpen ? <Close className="w-6 h-6" /> : <Chat className="w-6 h-6" />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-full max-w-sm h-[60vh] bg-white dark:bg-gray-800 rounded-lg shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700 z-50">
          <header className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-3">
            <Bot className="w-6 h-6 text-primary-500" />
            <h2 className="font-semibold text-lg">AI Tax Assistant</h2>
          </header>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'ai' && <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center flex-shrink-0"><Bot className="w-5 h-5 text-primary-600" /></div>}
                <div className={`px-4 py-2 rounded-2xl max-w-xs break-words ${msg.sender === 'user' ? 'bg-primary-600 text-white rounded-br-none' : 'bg-gray-200 dark:bg-gray-700 rounded-bl-none'}`}>
                  {msg.isLoading ? (
                    <div className="flex items-center space-x-1">
                        <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-0"></span>
                        <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-150"></span>
                        <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-300"></span>
                    </div>
                  ) : msg.sender === 'user' ? (
                    msg.text
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: msg.text }} />
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex items-center">
            <input 
              type="text" 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ask about taxes..."
              className="flex-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button type="submit" className="ml-3 p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors">
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;