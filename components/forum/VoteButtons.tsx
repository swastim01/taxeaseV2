import React, { useState } from 'react';
import { updateVote } from '../../services/forumService';
import { ArrowUp, ArrowDown } from '../icons/Icons';

interface VoteButtonsProps {
  type: 'post' | 'comment';
  id: string;
  initialVotes: number;
}

const VoteButtons: React.FC<VoteButtonsProps> = ({ type, id, initialVotes }) => {
  const [votes, setVotes] = useState(initialVotes);
  const [voted, setVoted] = useState<'up' | 'down' | null>(null);

  const handleVote = async (direction: 'up' | 'down') => {
    if (voted === direction) return; // Cannot vote twice

    const newVotedState = direction;
    let newVoteCount = votes;

    if (voted === 'up') newVoteCount -= 1;
    if (voted === 'down') newVoteCount += 1;

    if (direction === 'up') newVoteCount += 1;
    if (direction === 'down') newVoteCount -= 1;
    
    setVoted(newVotedState);
    setVotes(newVoteCount);

    try {
        await updateVote(type, id, direction);
    } catch (error) {
        console.error("Vote failed:", error);
        // Revert UI on failure
        setVoted(voted);
        setVotes(votes);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-1">
      <button onClick={() => handleVote('up')} className={`p-1 rounded-full ${voted === 'up' ? 'text-primary-600 bg-primary-100 dark:bg-primary-900' : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
        <ArrowUp className="w-5 h-5" />
      </button>
      <span className="font-bold text-sm">{votes}</span>
      <button onClick={() => handleVote('down')} className={`p-1 rounded-full ${voted === 'down' ? 'text-red-600 bg-red-100 dark:bg-red-900' : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
        <ArrowDown className="w-5 h-5" />
      </button>
    </div>
  );
};

export default VoteButtons;
