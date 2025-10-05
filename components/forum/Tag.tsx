import React from 'react';

interface TagProps {
  name: string;
}

const Tag: React.FC<TagProps> = ({ name }) => {
  return (
    <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs font-medium rounded-full dark:bg-primary-900/50 dark:text-primary-300">
      {name}
    </span>
  );
};

export default Tag;
