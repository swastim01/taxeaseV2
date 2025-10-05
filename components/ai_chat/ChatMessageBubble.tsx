import React from 'react';
import { AIChatMessage } from '../../types';

interface ChatMessageBubbleProps {
    message: AIChatMessage;
}

const LoadingIndicator = () => (
    <div className="flex items-center space-x-1">
        <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-0"></span>
        <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-150"></span>
        <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-300"></span>
    </div>
);

const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({ message }) => {
    const isUser = message.role === 'user';
    return (
        <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xl px-4 py-2 rounded-2xl break-words ${isUser ? 'bg-primary-600 text-white rounded-br-none' : 'bg-white dark:bg-gray-700 rounded-bl-none'}`}>
                {message.isLoading ? (
                    <LoadingIndicator />
                ) : isUser ? (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                    <div dangerouslySetInnerHTML={{ __html: message.content }} />
                )}
            </div>
        </div>
    );
};

export default ChatMessageBubble;