import React, { useState, useEffect } from 'react';
import { ForumPost } from '../../types';
import { getPostById, addComment } from '../../services/forumService';
import { ArrowLeft } from '../icons/Icons';
import VoteButtons from './VoteButtons';
import Tag from './Tag';
import CommentThread from './CommentThread';

interface PostViewProps {
  postId: string;
  onBack: () => void;
}

const PostView: React.FC<PostViewProps> = ({ postId, onBack }) => {
  const [post, setPost] = useState<ForumPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      setIsLoading(true);
      try {
        const fetchedPost = await getPostById(postId);
        if (fetchedPost) {
          setPost(fetchedPost);
        }
      } catch (error) {
        console.error(`Failed to fetch post ${postId}:`, error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [postId]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !post) return;
    try {
        const addedComment = await addComment(post.id, newComment);
        setPost(prev => prev ? { ...prev, comments: [...prev.comments, addedComment] } : null);
        setNewComment('');
    } catch (error) {
        console.error("Failed to add comment:", error);
    }
  };

  if (isLoading) {
    return <div className="text-center p-8">Loading post...</div>;
  }

  if (!post) {
    return <div className="text-center p-8">Post not found. It may have been deleted.</div>;
  }

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="flex items-center space-x-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Forum</span>
      </button>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <div className="flex items-start space-x-4">
          <VoteButtons type="post" id={post.id} initialVotes={post.votes} />
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{post.title}</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mt-2">
              <span>Posted by {post.author.name}</span>
              <span>•</span>
              <span>{new Date(post.timestamp).toLocaleString()}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {post.tags.map(tag => <Tag key={tag} name={tag} />)}
            </div>
            <p className="mt-6 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{post.content}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4">{post.comments.length} Comments</h2>
        <form onSubmit={handleAddComment} className="mb-6 space-y-2">
          <textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            className="block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md p-2 focus:outline-none focus:ring-primary-500"
          />
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-md">Post Comment</button>
        </form>
        <CommentThread comments={post.comments} postId={post.id}/>
      </div>
    </div>
  );
};

export default PostView;
