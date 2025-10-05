import React from 'react';
import ChatSidebar from './ai_chat/ChatSidebar';
import ChatWindow from './ai_chat/ChatWindow';
import { ChatSession, UploadedFile, TaxCalculationResult } from '../types';
import * as chatService from '../services/chatService';

interface AIChatProps {
    uploadedFiles: UploadedFile[];
    taxResult: { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } | null;
}

const AIChat: React.FC<AIChatProps> = ({ uploadedFiles, taxResult }) => {
    const [sessions, setSessions] = React.useState<ChatSession[]>([]);
    const [activeSessionId, setActiveSessionId] = React.useState<string | null>(null);
    const [isCreatingSession, setIsCreatingSession] = React.useState(false);

    React.useEffect(() => {
        const loadSessions = async () => {
            const fetchedSessions = await chatService.getChatSessions();
            setSessions(fetchedSessions);
            if (fetchedSessions.length > 0) {
                setActiveSessionId(fetchedSessions[0].id);
            } else {
                handleNewChat(); // Create a new chat if none exist
            }
        };
        loadSessions();
    }, []);
    
    const handleNewChat = async () => {
        setIsCreatingSession(true);
        const newSession = await chatService.createNewSession();
        setSessions(prev => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        setIsCreatingSession(false);
    };

    return (
        <div className="flex flex-grow bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
            <ChatSidebar 
              sessions={sessions} 
              activeSessionId={activeSessionId} 
              onSelectSession={setActiveSessionId}
              onNewChat={handleNewChat}
              isCreatingSession={isCreatingSession}
            />
            <ChatWindow 
                key={activeSessionId} 
                activeSessionId={activeSessionId}
                uploadedFiles={uploadedFiles}
                taxResult={taxResult}
            />
        </div>
    );
};

export default AIChat;