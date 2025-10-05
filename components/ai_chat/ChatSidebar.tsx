import React from 'react';
import { ChatSession } from '../../types';
import { Pencil, Spinner } from '../icons/Icons';

interface ChatSidebarProps {
    sessions: ChatSession[];
    activeSessionId: string | null;
    onSelectSession: (id: string) => void;
    onNewChat: () => void;
    isCreatingSession: boolean;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ sessions, activeSessionId, onSelectSession, onNewChat, isCreatingSession }) => {
    return (
        <div className="w-64 bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-2 flex flex-col">
            <div className="flex justify-between items-center p-2 mb-2">
                 <h2 className="text-lg font-bold">Chat History</h2>
                 <button 
                    onClick={onNewChat} 
                    disabled={isCreatingSession}
                    className="p-2 text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 rounded-md disabled:opacity-50"
                    title="New Chat"
                >
                    {isCreatingSession ? <Spinner className="w-5 h-5 animate-spin"/> : <Pencil className="w-5 h-5"/>}
                 </button>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto">
                {sessions.map(session => (
                    <button
                        key={session.id}
                        onClick={() => onSelectSession(session.id)}
                        className={`w-full text-left p-2 rounded-md transition-colors ${activeSessionId === session.id ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-200' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                        <p className="font-semibold truncate text-sm">{session.title}</p>
                        <p className="text-xs text-gray-500">{new Date(session.timestamp).toLocaleDateString()}</p>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ChatSidebar;