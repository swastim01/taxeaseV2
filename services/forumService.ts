import { ForumPost, ForumComment, ForumUser } from '../types';

// --- MOCK DATABASE ---

const users: Record<string, ForumUser> = {
  'user-1': { id: 'user-1', name: 'Rohan Gupta' },
  'user-2': { id: 'user-2', name: 'Priya Sharma' },
  'user-3': { id: 'user-3', name: 'Amit Singh' },
  'user-4': { id: 'user-4', name: 'Sneha Reddy' },
};

let posts: ForumPost[] = [
  {
    id: 'post-1',
    title: 'Question about HRA exemption for rent paid to parents',
    author: users['user-1'],
    content: "I'm living with my parents and paying them rent every month via bank transfer. Can I claim HRA exemption for this? I have rent receipts. Do I need a formal rental agreement?",
    tags: ['hra', 'deductions', 'salaried'],
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    votes: 25,
    comments: [
      {
        id: 'comment-1',
        postId: 'post-1',
        author: users['user-2'],
        content: "Yes, you can claim HRA exemption for rent paid to parents. Make sure the property is owned by them and you don't co-own it. A rental agreement is highly recommended to make your claim stronger.",
        timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
        votes: 15,
        parentId: null,
        replies: [
          {
            id: 'comment-3',
            postId: 'post-1',
            author: users['user-1'],
            content: "Thanks, Priya! That's very helpful. Also, my parents will need to show this rental income in their own tax returns, right?",
            timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
            votes: 5,
            parentId: 'comment-1',
            replies: [],
          },
        ],
      },
      {
        id: 'comment-2',
        postId: 'post-1',
        author: users['user-3'],
        content: "Just to add, ensure your parents declare the rent as income. If their total income is above the taxable limit, they will have to pay tax on it.",
        timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
        votes: 8,
        parentId: null,
        replies: [],
      },
    ],
  },
  {
    id: 'post-2',
    title: 'Old Regime vs New Regime for FY 2024-25 - Which one is better?',
    author: users['user-4'],
    content: "My annual income is around 12 lakhs and I have 80C deductions of about 1.5 lakhs. I'm confused about which regime to choose. The calculator in this app is great, but I'd like to hear some general opinions.",
    tags: ['tax-regime', 'itr-filing', 'discussion'],
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    votes: 42,
    comments: [],
  },
];

// --- API FUNCTIONS ---

export const getPosts = async (): Promise<ForumPost[]> => {
  // Simulate network delay
  await new Promise(res => setTimeout(res, 300));
  return JSON.parse(JSON.stringify(posts)).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getPostById = async (postId: string): Promise<ForumPost | undefined> => {
  await new Promise(res => setTimeout(res, 200));
  const post = posts.find(p => p.id === postId);
  return post ? JSON.parse(JSON.stringify(post)) : undefined;
};

export const addPost = async (title: string, content: string, tags: string[]): Promise<ForumPost> => {
    await new Promise(res => setTimeout(res, 500));
    const newPost: ForumPost = {
        id: `post-${Date.now()}`,
        title,
        content,
        tags,
        author: users['user-1'], // Mocking current user
        timestamp: new Date().toISOString(),
        votes: 1,
        comments: [],
    };
    posts = [newPost, ...posts];
    return JSON.parse(JSON.stringify(newPost));
};


export const addComment = async (postId: string, content: string, parentId: string | null = null): Promise<ForumComment> => {
    await new Promise(res => setTimeout(res, 400));
    const post = posts.find(p => p.id === postId);
    if (!post) throw new Error("Post not found");

    const newComment: ForumComment = {
        id: `comment-${Date.now()}`,
        postId,
        content,
        parentId,
        author: users['user-2'], // Mocking current user
        timestamp: new Date().toISOString(),
        votes: 1,
        replies: [],
    };

    if (parentId) {
        // Find and add to replies
        const findParent = (comments: ForumComment[]): ForumComment | null => {
            for (const c of comments) {
                if (c.id === parentId) return c;
                const found = findParent(c.replies);
                if (found) return found;
            }
            return null;
        }
        const parentComment = findParent(post.comments);
        if (parentComment) {
            parentComment.replies.push(newComment);
        }
    } else {
        post.comments.push(newComment);
    }
    
    return JSON.parse(JSON.stringify(newComment));
};

export const updateVote = async (type: 'post' | 'comment', id: string, direction: 'up' | 'down'): Promise<number> => {
    await new Promise(res => setTimeout(res, 100));
    const delta = direction === 'up' ? 1 : -1;
    
    if (type === 'post') {
        const post = posts.find(p => p.id === id);
        if (post) {
            post.votes += delta;
            return post.votes;
        }
    } else {
        const findAndVote = (comments: ForumComment[]): ForumComment | null => {
            for (const c of comments) {
                if (c.id === id) {
                    c.votes += delta;
                    return c;
                }
                const found = findAndVote(c.replies);
                if (found) return found;
            }
            return null;
        }
        for (const post of posts) {
            const comment = findAndVote(post.comments);
            if(comment) return comment.votes;
        }
    }
    throw new Error("Item not found");
};
