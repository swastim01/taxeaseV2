import React, { useState } from 'react';
import ForumHome from './forum/ForumHome';
import PostView from './forum/PostView';

const Forum: React.FC = () => {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const handleSelectPost = (postId: string) => {
    setSelectedPostId(postId);
  };

  const handleBackToList = () => {
    setSelectedPostId(null);
  };

  return (
    <div>
      {selectedPostId ? (
        <PostView postId={selectedPostId} onBack={handleBackToList} />
      ) : (
        <ForumHome onSelectPost={handleSelectPost} />
      )}
    </div>
  );
};

export default Forum;
