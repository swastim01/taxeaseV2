import React, { useState } from 'react';
import { ForumComment } from '../../types';
import VoteButtons from './VoteButtons';
import { addComment } from '../../services/forumService';

interface CommentThreadProps {
  comments: ForumComment[];
  postId: string;
}

const CommentView: React.FC<{ comment: ForumComment, postId: string }> = ({ comment, postId }) => {
    const [isReplying, setIsReplying] = useState(false);
    const [replyContent, setReplyContent] = useState('');
    const [localComment, setLocalComment] = useState(comment);

    const handleReplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyContent.trim()) return;
        try {
            const newReply = await addComment(postId, replyContent, localComment.id);
            setLocalComment(prev => ({...prev, replies: [...prev.replies, newReply]}));
            setReplyContent('');
            setIsReplying(false);
        } catch (error) {
            console.error("Failed to add reply:", error);
        }
    };

    return (
        <div className="flex items-start space-x-3 py-4">
            <VoteButtons type="comment" id={localComment.id} initialVotes={localComment.votes} />
            <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                    <span className="font-semibold">{localComment.author.name}</span>
                    <span className="mx-1">•</span>
                    <span>{new Date(localComment.timestamp).toLocaleDateString()}</span>
                </div>
                <p className="text-sm mt-1">{localComment.content}</p>
                <button onClick={() => setIsReplying(!isReplying)} className="text-xs font-semibold text-primary-600 dark:text-primary-400 mt-2">
                    {isReplying ? 'Cancel' : 'Reply'}
                </button>

                {isReplying && (
                    <form onSubmit={handleReplySubmit} className="mt-2 space-y-2">
                        <textarea
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            rows={2}
                            className="block w-full text-sm bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md p-2 focus:outline-none focus:ring-primary-500"
                        />
                        <button type="submit" className="px-3 py-1 text-xs bg-primary-600 text-white rounded-md">Submit Reply</button>
                    </form>
                )}

                {localComment.replies && localComment.replies.length > 0 && (
                    <div className="mt-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700">
                        <CommentThread comments={localComment.replies} postId={postId} />
                    </div>
                )}
            </div>
        </div>
    );
};

const CommentThread: React.FC<CommentThreadProps> = ({ comments, postId }) => {
  return (
    <div className="space-y-4 divide-y divide-gray-200 dark:divide-gray-700">
      {comments.filter(c => !c.parentId).map(comment => (
        <CommentView key={comment.id} comment={comment} postId={postId} />
      ))}
    </div>
  );
};

export default CommentThread;
