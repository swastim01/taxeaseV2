import React, { useState, useEffect } from 'react';
import { ForumPost } from '../../types';
import { getPosts, addPost } from '../../services/forumService';
import VoteButtons from './VoteButtons';
import Tag from './Tag';

interface ForumHomeProps {
  onSelectPost: (postId: string) => void;
}

const ForumHome: React.FC<ForumHomeProps> = ({ onSelectPost }) => {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const fetchedPosts = await getPosts();
        setPosts(fetchedPosts);
      } catch (error) {
        console.error("Failed to fetch posts:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    
    // Simple tag extraction (can be improved)
    const tags = newPostContent.match(/#(\w+)/g)?.map(t => t.substring(1)) || [];

    try {
        const newPost = await addPost(newPostTitle, newPostContent, tags);
        setPosts(prev => [newPost, ...prev]);
        setNewPostTitle('');
        setNewPostContent('');
        setShowNewPostForm(false);
    } catch (error) {
        console.error("Failed to create post:", error);
    }
  };

  const ForumSkeletonLoader: React.FC = () => (
    <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm flex items-start space-x-4 animate-pulse">
                <div className="flex flex-col items-center space-y-1 mt-1">
                    <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    <div className="w-8 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                </div>
                <div className="flex-1 space-y-3 pt-1">
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    <div className="flex gap-2">
                        <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                        <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    </div>
                </div>
            </div>
        ))}
    </div>
);


  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Forum</h1>
        <button
          onClick={() => setShowNewPostForm(!showNewPostForm)}
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
        >
          {showNewPostForm ? 'Cancel' : 'New Post'}
        </button>
      </div>

      {showNewPostForm && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <form onSubmit={handleCreatePost} className="space-y-4">
            <input
              type="text"
              placeholder="Post Title"
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
              className="block w-full text-lg font-semibold bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md p-2 focus:outline-none focus:ring-primary-500"
            />
            <textarea
              placeholder="What's on your mind? You can use #tags to categorize."
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              rows={5}
              className="block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md p-2 focus:outline-none focus:ring-primary-500"
            />
            <button type="submit" className="px-6 py-2 bg-primary-600 text-white rounded-md">Submit Post</button>
          </form>
        </div>
      )}

      {isLoading ? <ForumSkeletonLoader /> : (
        <div className="space-y-4">
            {posts.map(post => (
            <div key={post.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm flex items-start space-x-4">
                <VoteButtons type="post" id={post.id} initialVotes={post.votes} />
                <div className="flex-1">
                <button onClick={() => onSelectPost(post.id)} className="text-left w-full">
                    <h2 className="text-xl font-semibold hover:text-primary-600 dark:hover:text-primary-400">{post.title}</h2>
                </button>
                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>Posted by {post.author.name}</span>
                    <span>•</span>
                    <span>{new Date(post.timestamp).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{post.comments.length} comments</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                    {post.tags.map(tag => <Tag key={tag} name={tag} />)}
                </div>
                </div>
            </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default ForumHome;