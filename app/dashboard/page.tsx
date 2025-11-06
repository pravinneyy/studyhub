"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Home, 
  User, 
  Sun, 
  Moon, 
  Search, 
  ArrowUp, 
  ArrowDown, 
  MessageSquare, 
  FileText, 
  Upload, 
  BarChart2,
  HelpCircle,
  File,
  Plus,
  Sparkles,
  ArrowLeft,
  X,
  Send, // For comment send button
  UserCheck, // For profile stats
  PenSquare, // For profile stats
  BookCopy // For profile stats
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser, UserButton } from '@clerk/nextjs'; // --- REAL CLERK IMPORTS ---

// --- Mock Data (for content, not users) ---
const MOCK_HUBS = [
  { id: 'h1', name: 'h/Physics', description: 'From quantum mechanics to classical... ' },
  { id: 'h2', name: 'h/Calculus', description: 'Integrals, derivatives, and everything in between.' },
  { id: 'h3', name: 'h/CompSci', description: 'Data structures, algorithms, and more.' },
  { id: 'h4', name: 'h/History', description: 'The past, present, and future.' },
];

const INITIAL_MOCK_POSTS = [
  { id: 'p1', hubId: 'h1', author: 'einstein_rocks', type: 'question', title: 'Struggling with Lagrangian Mechanics', body: 'I just don\'t get how to set up the Lagrangian. My professor explained it using the principle of least action but it\'s not clicking. How is L = T - V derived and why is it useful? Any simple examples?', votes: 28, comments: 7, commentList: [
    { id: 'c1', author: 'prof_davis', avatar: 'https://placehold.co/100x100/4A5568/FFFFFF?text=P', body: 'A great resource is "Classical Mechanics" by Goldstein. Chapter 1 covers this in detail. It\'s dense, but worth it.' },
    { id: 'c2', author: 'newton_fan', avatar: 'https://placehold.co/100x100/7F56D9/FFFFFF?text=N', body: 'The key is to think about constraints! The Lagrangian is just (Kinetic Energy) - (Potential Energy). The equations of motion fall right out of the Euler-Lagrange equation.' },
  ]},
  { id: 'p2', hubId: 'h2', author: 'integral_guru', type: 'resource', title: 'I made an interactive visualization for the Fundamental Theorem of Calculus!', body: 'Hey all, I spent the weekend building a small web app that *really* helps visualize the relationship between a function, its integral (area), and its derivative (slope). Let me know what you think!', votes: 74, comments: 12, commentList: [
    { id: 'c3', author: 'math_lover', avatar: 'https://placehold.co/100x100/A0AEC0/FFFFFF?text=M', body: 'This is awesome! It finally clicked for me. Seeing the area under the curve change as the derivative (slope) moves is genius.' },
  ]},
  { id: 'p3', hubId: 'h3', author: 'code_wizard', type: 'resource', title: 'A simple guide to Big O notation', body: 'A lot of my peers struggle with Big O, so I wrote up a quick guide on how to analyze the time complexity of algorithms. Hope it helps!', votes: 112, comments: 23, commentList: [
    { id: 'c4', author: 'rookie_coder', avatar: 'https://placehold.co/100x100/4A5568/FFFFFF?text=R', body: 'Thanks for this! I have an exam on this next week. What\'s the difference between O(n log n) and O(n^2) in practice?' },
    { id: 'c5', author: 'code_wizard', avatar: 'https://placehold.co/100x100/7F56D9/FFFFFF?text=C', body: '@rookie_coder Think of it this way: for 10,000 items, O(n^2) is 100,000,000 operations. O(n log n) is only about 40,000. One is instant, the other takes time.' },
  ]},
  { id: 'p4', hubId: 'h1', author: 'newton_fan', type: 'question', title: 'What is "dark matter" in simple terms?', body: 'I keep hearing about it in documentaries but I don\'t understand what it is. Is it a real thing or just a theory? How do we know it\'s there if we can\'t see it?', votes: 45, comments: 18, commentList: [
    { id: 'c6', author: 'galaxy_brain', avatar: 'https://placehold.co/100x100/A0AEC0/FFFFFF?text=G', body: 'We can\'t see it, but we see its gravity! Galaxies spin so fast they *should* fly apart, but something\'s holding them together. We call that "dark matter".' },
  ]},
];

const MOCK_RESOURCES = [
  { id: 'r1', hubId: 'h2', title: 'Calculus I & II Complete Notes (PDF)', author: 'prof_davis', fileType: 'pdf' },
  { id: 'r2', hubId: 'h1', title: 'Interactive P-V Diagram Simulator', author: 'thermo_god', fileType: 'link' },
  { id: 'r3', hubId: 'h3', title: 'Common Sorting Algorithms Cheat Sheet', author: 'code_wizard', fileType: 'png' },
  { id: 'r4', hubId: 'h4', title: 'Timeline of the Roman Empire (Interactive)', author: 'caesar_fan', fileType: 'link' },
];
// --- End of Mock Data ---


// --- Reusable Components ---

/**
 * A simple parser to render basic Markdown and highlight LaTeX.
 */
const SimpleMarkdownRenderer = ({ text }: { text: string }) => {
  if (!text) return null;

  const formatText = (rawText: string) => {
    let html = rawText;
    // LaTeX block
    html = html.replace(
      /\$\$(.*?)\$\$/g,
      (match, content) =>
        `<div style="background: #1f2937; color: #E2E8F0; padding: 1rem; border-radius: 0.5rem; margin: 0.5rem 0; overflow-x: auto; font-family: 'Courier New', monospace;">$$${content}$$</div>`
    );
    // LaTeX inline
    html = html.replace(
      /\$(.*?)\$/g,
      (match, content) =>
        `<span style="background: #374151; color: #E2E8F0; padding: 0.2rem 0.4rem; border-radius: 0.25rem; font-family: 'Courier New', monospace;">$${content}$</span>`
    );
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Newlines
    html = html.replace(/\n/g, '<br />');
    return html;
  };

  return (
    <div 
      className="text-sm text-gray-700 dark:text-gray-200"
      dangerouslySetInnerHTML={{ __html: formatText(text) }} 
    />
  );
};

/**
 * A container Card component, now using motion.div for animations.
 */
const Card = ({ children, className = '', ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => {
  return (
    <motion.div
      className={`bg-white dark:bg-gray-800/50 backdrop-blur-sm border border-gray-200 dark:border-gray-700/50 rounded-lg shadow-sm ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * The main header bar.
 */
const Header = ({ darkMode, setDarkMode, setCurrentPage, setIsModalOpen }: { darkMode: boolean, setDarkMode: (value: boolean) => void, setCurrentPage: (page: any) => void, setIsModalOpen: (value: boolean) => void }) => {
  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <motion.div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => setCurrentPage({ page: 'home', hubId: null })}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <BookOpen className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">StudyHub</span>
          </motion.div>
          
          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search StudyHub..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          {/* Icons */}
          <div className="flex items-center space-x-4">
            <motion.button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle dark mode"
              whileHover={{ scale: 1.1, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </motion.button>
            <motion.button
              onClick={() => setCurrentPage({ page: 'profile' })}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="View profile"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <User className="w-5 h-5" />
            </motion.button>
             <motion.button
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-200"
              whileHover={{ scale: 1.05, boxShadow: "0px 4px 20px rgba(59, 130, 246, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsModalOpen(true)}
            >
              <Plus className="w-5 h-5" />
              <span>Create</span>
            </motion.button>
            
            {/* --- REAL CLERK USER BUTTON --- */}
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </div>
    </header>
  );
};

/**
 * The left sidebar for navigation.
 */
const LeftSidebar = ({ currentPage, setCurrentPage }: { currentPage: any, setCurrentPage: (page: any) => void }) => {
  const activeItemClasses = "bg-blue-100 dark:bg-gray-700 text-blue-700 dark:text-white font-semibold";
  const inactiveItemClasses = "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50";
  
  const navItems = [
    { page: 'home', hubId: null, icon: <Home className="w-5 h-5" />, label: 'Home' },
    { page: 'resources', hubId: null, icon: <FileText className="w-5 h-5" />, label: 'Resource Library' },
  ];

  return (
    <nav className="sticky top-20 w-64 h-[calc(100vh-80px)] pr-4 hidden md:block">
      <div className="flex flex-col space-y-2">
        {navItems.map(item => (
          <motion.a
            key={item.label}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage({ page: item.page, hubId: item.hubId });
            }}
            className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
              (currentPage.page === item.page && currentPage.hubId === item.hubId) ? activeItemClasses : inactiveItemClasses
            }`}
            whileHover={{ x: 5 }}
            transition={{ type: 'spring', stiffness: 300, duration: 0.1 }}
          >
            {item.icon}
            <span>{item.label}</span>
          </motion.a>
        ))}
        
        <div className="pt-4">
          <h3 className="px-4 text-sm font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">My Hubs</h3>
          <div className="mt-2 space-y-1">
            {MOCK_HUBS.map(hub => (
              <motion.a
                key={hub.id}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage({ page: 'hub', hubId: hub.id });
                }}
                className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                  (currentPage.page === 'hub' && currentPage.hubId === hub.id) ? activeItemClasses : inactiveItemClasses
                }`}
                whileHover={{ x: 5 }}
                transition={{ type: 'spring', stiffness: 300, duration: 0.1 }}
              >
                <span className="w-5 h-5 text-center font-bold text-blue-500">#</span>
                <span>{hub.name.replace('h/', '')}</span>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

/**
 * The right sidebar for hub info and trending.
 */
const RightSidebar = ({ hubId, setIsModalOpen }: { hubId: string | null, setIsModalOpen: (value: boolean) => void }) => {
  const hub = useMemo(() => MOCK_HUBS.find(h => h.id === hubId), [hubId]);
  const trendingResources = MOCK_RESOURCES.slice(0, 3); // Mock trending

  return (
    <aside className="sticky top-20 w-64 h-[calc(100vh-80px)] pl-4 hidden lg:block">
      <div className="space-y-6">
        {hub && (
          <Card>
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{hub.name}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{hub.description}</p>
            </div>
            <div className="p-4">
              <motion.button 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsModalOpen(true)}
              >
                Create Post
              </motion.button>
            </div>
          </Card>
        )}
        
        <Card>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white p-4 border-b border-gray-200 dark:border-gray-700">
            Trending Resources
          </h3>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {trendingResources.map(resource => (
              <li key={resource.id} className="p-4 text-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer">
                <p className="font-semibold text-gray-800 dark:text-gray-200 truncate">{resource.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{MOCK_HUBS.find(h => h.id === resource.hubId)?.name}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </aside>
  );
};

// --- Main Page Components ---

/**
 * A single post card, the core "Reddit-like" element.
 */
const PostCard = ({ post, navigateToPost, isDetailView = false, onVote }: { post: any, navigateToPost: (id: string) => void, isDetailView?: boolean, onVote: (id: string, type: 'up' | 'down') => void }) => {
  const hub = MOCK_HUBS.find(h => h.id === post.hubId);
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  
  // Icon for post type
  let typeIcon;
  if (post.type === 'question') {
    typeIcon = <HelpCircle className="w-4 h-4 text-blue-500" />;
  } else if (post.type === 'resource') {
    typeIcon = <File className="w-4 h-4 text-green-500" />;
  } else {
    typeIcon = <MessageSquare className="w-4 h-4 text-gray-500" />;
  }

  // --- AI Feature Handlers (NOW calls our API route) ---
  const callInternalAPI = async (userQuery: string, systemPrompt: string) => {
    setIsLoading(true);
    setAiResponse(null);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userQuery, systemPrompt }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.details || "Failed to get AI response.");
      }

      const result = await response.json();
      setAiResponse(result.text);
    } catch (error) {
      console.error("Error calling internal API:", error);
      let message = "Sorry, a local error occurred. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      setAiResponse(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickSummaryClick = () => {
    const systemPrompt = "You are a helpful 'AI Study Buddy'. A student wants a very short, 1-2 sentence summary of the following. Be concise and encouraging.";
    const userQuery = `Summarize this topic: ${post.title}. Additional context: ${post.body}`;
    callInternalAPI(userQuery, systemPrompt);
  };

  const handleFullAnswerClick = () => {
    const systemPrompt = "You are a helpful 'AI Study Buddy'. A student has a question. Provide a clear, helpful, and encouraging answer. **Format your answer using Markdown** (like **bold** or bullet points with -). **For all mathematical formulas, use standard LaTeX syntax** (either $inline$ or $$block$$ format).";
    const userQuery = `Student's Question: ${post.title}. More details: ${post.body}`;
    callInternalAPI(userQuery, systemPrompt);
  };

  const handleButtonClick = (e: React.MouseEvent, func: () => void) => {
    e.stopPropagation();
    func();
  };
  
  // Animation variants for the post card itself
  const postVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <Card 
      className={`overflow-hidden ${isDetailView ? '' : 'transition-shadow duration-200 hover:shadow-lg'}`}
      variants={!isDetailView ? postVariants : undefined} // Only animate in feed
    >
      <motion.div 
        className={`transition-all duration-200 ${isDetailView ? '' : 'cursor-pointer'}`}
        onClick={() => !isDetailView && navigateToPost(post.id)}
        whileHover={!isDetailView ? { backgroundColor: 'rgba(255, 255, 255, 0.02)' } : {}}
      >
        <div className="flex">
          {/* Vote Section */}
          <div 
            className="flex flex-col items-center w-12 p-2 bg-gray-50 dark:bg-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.button 
              className="p-1 rounded-full text-gray-500 hover:text-blue-600 hover:bg-blue-100 dark:hover:bg-gray-700 transition-colors"
              whileHover={{ scale: 1.2, y: -2 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); onVote(post.id, 'up'); }}
            >
              <ArrowUp className="w-5 h-5" />
            </motion.button>
            <span className="text-sm font-bold my-1 text-gray-800 dark:text-gray-200">{post.votes}</span>
            <motion.button 
              className="p-1 rounded-full text-gray-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-gray-700 transition-colors"
              whileHover={{ scale: 1.2, y: 2 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); onVote(post.id, 'down'); }}
            >
              <ArrowDown className="w-5 h-5" />
            </motion.button>
          </div>
          
          {/* Content Section */}
          <div className="flex-1 p-4">
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 space-x-2">
              <span className="font-bold text-gray-700 dark:text-gray-300 hover:underline cursor-pointer">{hub.name}</span>
              <span>•</span>
              <span>Posted by u/{post.author}</span>
              <span className="flex items-center space-x-1">
                {typeIcon}
                <span className="capitalize">{post.type}</span>
              </span>
            </div>
            
            <h2 className="text-lg font-bold my-2 text-gray-900 dark:text-white">
              {post.title}
            </h2>
            
            <p className={`text-sm text-gray-600 dark:text-gray-300 ${isDetailView ? '' : 'line-clamp-2'}`}>
              {post.body}
            </p>
            
            {/* Actions */}
            <div className="flex items-center space-x-4 mt-4">
              <motion.button 
                className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors"
                onClick={(e) => e.stopPropagation()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
              >
                <MessageSquare className="w-4 h-4" />
                <span>{isDetailView ? post.commentList.length : `${post.commentList.length} Comments`}</span>
              </motion.button>

              <motion.button 
                onClick={(e) => handleButtonClick(e, handleQuickSummaryClick)}
                disabled={isLoading}
                className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400 font-medium transition-colors disabled:opacity-50"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
              >
                <Sparkles className="w-4 h-4" />
                <span>Quick Summary (AI)</span>
              </motion.button>
              
              <motion.button 
                onClick={(e) => handleButtonClick(e, handleFullAnswerClick)}
                disabled={isLoading}
                className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 font-medium transition-colors disabled:opacity-50"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
              >
                <Sparkles className="w-4 h-4" />
                <span>Full Answer (AI)</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Response Area with Animation */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            className="p-4 border-t border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-blue-400 animate-pulse"></div>
              <span className="text-sm text-gray-500 dark:text-gray-400">AI Study Buddy is thinking...</span>
            </div>
          </motion.div>
        )}

        {aiResponse && !isLoading && (
          <motion.div 
            className="border-t border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="m-4 bg-blue-50 dark:bg-gray-700/50 shadow-inner">
              <div className="p-4">
                <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">✨ AI Study Buddy says...</h4>
                <SimpleMarkdownRenderer text={aiResponse} />
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

/**
 * A feed of PostCard components with staggered animation.
 */
const PostFeed = ({ hubId, posts, navigateToPost, onVote }: { hubId: string | null, posts: any[], navigateToPost: (id: string) => void, onVote: (id: string, type: 'up' | 'down') => void }) => {
  const filteredPosts = useMemo(() => {
    if (hubId) {
      return posts.filter(post => post.hubId === hubId);
    }
    return posts; // Home feed shows all posts
  }, [hubId, posts]);

  // Animation variants for the list
  const listVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        staggerChildren: 0.1, // Each child animates 0.1s after the previous
        duration: 0.1
      }
    },
  };

  return (
    <motion.div 
      className="space-y-4"
      variants={listVariants}
      initial="hidden"
      animate="visible"
    >
      {filteredPosts.map(post => (
        <PostCard key={post.id} post={post} navigateToPost={navigateToPost} onVote={onVote} />
      ))}
    </motion.div>
  );
};

/**
 * Renders the detail view for a single post and its comments.
 */
const PostDetail = ({ postId, posts, navigateBack, onVote, onAddComment, userName, userAvatar }: { postId: string, posts: any[], navigateBack: () => void, onVote: (id: string, type: 'up' | 'down') => void, onAddComment: (postId: string, commentBody: string) => void, userName: string, userAvatar: string }) => {
  const post = posts.find(p => p.id === postId);
  const [newComment, setNewComment] = useState("");

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      onAddComment(postId, newComment.trim());
      setNewComment("");
    }
  };

  // Animation variants for the comment list
  const listVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    },
  };
  
  // Animation variants for each comment item
  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  if (!post) return <div>Post not found.</div>;

  return (
    <div className="space-y-6">
      <motion.button 
        onClick={navigateBack} 
        className="flex items-center space-x-2 text-sm text-blue-600 dark:text-blue-400 font-medium mb-2 transition-colors hover:text-blue-800 dark:hover:text-blue-200"
        whileHover={{ x: -5 }}
        whileTap={{ scale: 0.95 }}
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to feed</span>
      </motion.button>

      <PostCard post={post} isDetailView={true} onVote={onVote} navigateToPost={() => {}} />

      {/* --- NEW: Comment Form --- */}
      <Card>
        <form onSubmit={handleSubmitComment} className="p-4 border-b border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Comment as <span className="text-blue-600 dark:text-blue-400">{userName}</span>
          </p>
          <div className="flex space-x-3">
            <img src={userAvatar} alt={userName} className="w-8 h-8 rounded-full mt-1" />
            <div className="flex-1 flex items-center space-x-2">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
                placeholder="What are your thoughts?"
                className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <motion.button
                type="submit"
                className="p-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
                disabled={!newComment.trim()}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </form>

        {/* --- Render Comments --- */}
        <h3 className="text-lg font-bold text-gray-900 dark:text-white p-4 border-b border-gray-200 dark:border-gray-700">
          Comments ({post.commentList.length})
        </h3>
        <motion.div 
          className="space-y-4 p-4"
          variants={listVariants}
          initial="hidden"
          animate="visible"
        >
          {post.commentList.map((comment: any) => (
            <motion.div 
              key={comment.id} 
              className="flex items-start space-x-3"
              variants={itemVariants}
            >
              <img src={comment.avatar} alt={comment.author} className="w-8 h-8 rounded-full mt-1" />
              <div className="flex-1">
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{comment.author}</span>
                <p className="text-sm text-gray-800 dark:text-gray-200">{comment.body}</p>
              </div>
            </motion.div>
          ))}
          {post.commentList.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              Be the first to comment!
            </p>
          )}
        </motion.div>
      </Card>
    </div>
  );
};

/**
 * The user's profile page.
 */
const ProfilePage = ({ user }: { user: any }) => {
  // Mock stats, as Clerk user object doesn't have this
  const mockStats = {
    questions: 12,
    answers: 34,
    resources: 7,
    reputation: 1250,
  };

  // --- FIX: This was the cause of the crash ---
  const statItems = [
    { label: 'Questions Asked', value: mockStats.questions, icon: <HelpCircle className="w-10 h-10 text-blue-500" /> },
    { label: 'Answers Provided', value: mockStats.answers, icon: <PenSquare className="w-10 h-10 text-green-500" /> },
    { label: 'Resources Shared', value: mockStats.resources, icon: <BookCopy className="w-10 h-10 text-blue-500" /> },
  ];
  // --- END FIX ---

  if (!user) {
    return (
      <Card className="p-6 text-center">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">User not found</h2>
        <p className="text-gray-500 dark:text-gray-400">Please log in to view your profile.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="h-32 bg-gradient-to-r from-blue-500 to-blue-600 rounded-t-lg"></div>
        <div className="p-6">
          <motion.div 
            className="flex items-end -mt-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
          >
            <motion.img 
              src={user.imageUrl} 
              alt={user.fullName || user.username} 
              className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800"
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            />
            <div className="ml-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user.fullName || user.username}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Reputation: {mockStats.reputation}</p>
            </div>
          </motion.div>
        </div>
      </Card>
      
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        initial="hidden"
        animate="visible"
        variants={{
          visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
        }}
      >
        {/* --- FIX: This was the crashing line --- */}
        {statItems.map(item => (
          <motion.div
            key={item.label}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
          >
            <Card className="p-4 flex items-center space-x-4">
              {item.icon}
              <div>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">{item.value}</span>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.label}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <Card>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white p-4 border-b border-gray-200 dark:border-gray-700">My Activity</h2>
        <div className="p-4">
          <p className="text-gray-600 dark:text-gray-400">A feed of this user's posts and answers would appear here.</p>
        </div>
      </Card>
    </div>
  );
};

/**
 * The global resource library.
 */
const ResourceLibrary = () => {
  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'pdf': return <FileText className="w-6 h-6 text-red-500" />;
      case 'png': return <FileText className="w-6 h-6 text-blue-500" />;
      case 'link': return <FileText className="w-6 h-6 text-green-500" />;
      default: return <File className="w-6 h-6 text-gray-500" />;
    }
  };
  
  const listVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    },
  };
  
  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Resource Library</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Browse shared notes, cheat sheets, and materials.</p>
        </div>
        <motion.button 
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Upload className="w-5 h-5" />
          <span>Upload</span>
        </motion.button>
      </Card>
      
      <Card>
        <motion.ul 
          className="divide-y divide-gray-200 dark:divide-gray-700"
          variants={listVariants}
          initial="hidden"
          animate="visible"
        >
          {MOCK_RESOURCES.map(resource => (
            <motion.li 
              key={resource.id} 
              className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
              variants={itemVariants}
            >
              <div className="flex items-center space-x-4">
                {getFileIcon(resource.fileType)}
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{resource.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    in {MOCK_HUBS.find(h => h.id === resource.hubId)?.name} by u/{resource.author}
                  </p>
                </div>
              </div>
              <button className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                Download
              </button>
            </motion.li>
          ))}
        </motion.ul>
      </Card>
    </div>
  );
};
// --- END Main Page Components ---


/**
 * A modal for creating a new post.
 */
const CreatePostModal = ({ setIsModalOpen, addPost, userName }: { setIsModalOpen: (value: boolean) => void, addPost: (post: any) => void, userName: string }) => {
  const [hubId, setHubId] = useState(MOCK_HUBS[0]?.id || '');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState('question'); // 'question' or 'resource'
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !hubId) { // Body can be optional
      alert("Please select a hub and write a title.");
      return;
    }
    
    const newPost = {
      id: `p${Math.random().toString(36).substr(2, 9)}`, // simple unique id
      hubId,
      author: userName, // Use the real user's name
      type,
      title,
      body,
      votes: 0,
      commentList: [], // Start with an empty comment list
      createdAt: new Date().toISOString(),
    };
    
    addPost(newPost);
  };
  
  // Modal animation variants
  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };
  
  const modalVariants = {
    hidden: { opacity: 0, y: -50, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 30, scale: 0.95 },
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
      onClick={() => setIsModalOpen(false)} // Close on backdrop click
    >
      <motion.div
        className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-xl"
        variants={modalVariants}
        transition={{ type: 'spring', stiffness: 300, damping: 30, duration: 0.1 }}
        onClick={(e) => e.stopPropagation()} // Prevent closing on modal click
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create a new post</h2>
          <motion.button
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => setIsModalOpen(false)}
            whileHover={{ scale: 1.1, rotate: 90 }}
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            {/* Hub Selector */}
            <div>
              <label htmlFor="hub" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Choose a Hub
              </label>
              <select
                id="hub"
                value={hubId}
                onChange={(e) => setHubId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {MOCK_HUBS.map(hub => (
                  <option key={hub.id} value={hub.id}>{hub.name}</option>
                ))}
              </select>
            </div>
            
            {/* Post Type */}
            <div className="flex space-x-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="postType"
                  value="question"
                  checked={type === 'question'}
                  onChange={() => setType('question')}
                  className="form-radio text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Question</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="postType"
                  value="resource"
                  checked={type === 'resource'}
                  onChange={() => setType('resource')}
                  className="form-radio text-green-600 focus:ring-green-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Resource</span>
              </label>
            </div>

            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="An interesting title"
                className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Body */}
            <div>
              <label htmlFor="body" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Body
              </label>
              <textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={6}
                placeholder="What's on your mind?"
                className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="p-4 flex justify-end bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
            <motion.button
              type="submit"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Post
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};


/**
 * The main content area that switches between pages with animation.
 */
const MainContent = ({ currentPage, posts, user, navigateToPost, navigateBack, onVote, onAddComment, userName, userAvatar }: { currentPage: any, posts: any[], user: any, navigateToPost: (id: string) => void, navigateBack: () => void, onVote: (id: string, type: 'up' | 'down') => void, onAddComment: (postId: string, commentBody: string) => void, userName: string, userAvatar: string }) => {
  // Animation variants for page transitions
  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    in: { opacity: 1, x: 0 },
    out: { opacity: 0, x: -20 },
  };
  
  const pageTransition = {
    type: 'tween',
    ease: 'anticipate',
    duration: 0.2
  };

  // We use the 'key' prop on motion.div to tell AnimatePresence
  // that these are different components, so it should animate them.
  // We create a unique key based on the page and its ID.
  const pageKey = currentPage.page + (currentPage.hubId || currentPage.postId || '');

  return (
    <motion.div
      key={pageKey}
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="flex-1 max-w-2xl"
    >
      {(() => {
        switch (currentPage.page) {
          case 'home':
          case 'hub':
            return <PostFeed hubId={currentPage.hubId} posts={posts} navigateToPost={navigateToPost} onVote={onVote} />;
          case 'post':
            return <PostDetail 
                      postId={currentPage.postId} 
                      posts={posts} 
                      navigateBack={navigateBack} 
                      onVote={onVote} 
                      onAddComment={onAddComment}
                      userName={userName}
                      userAvatar={userAvatar}
                    />;
          case 'profile':
            return <ProfilePage user={user} />;
          case 'resources':
            return <ResourceLibrary />;
          default:
            return <PostFeed hubId={null} posts={posts} navigateToPost={navigateToPost} onVote={onVote} />;
        }
      })()}
    </motion.div>
  );
};


/**
 * The Main App Component
 */
export default function DashboardPage() {
  const [darkMode, setDarkMode] = useState(true);
  const [currentPage, setCurrentPage] = useState({ page: 'home', hubId: null });
  const [previousPage, setPreviousPage] = useState<{ page: string, hubId: string | null, postId?: string } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [posts, setPosts] = useState(INITIAL_MOCK_POSTS);

  // --- REAL CLERK USER DATA ---
  const { user } = useUser();
  const userName = user?.fullName || user?.username || "Student";
  const userAvatar = user?.imageUrl || `https://placehold.co/100x100/3B82F6/FFFFFF?text=${userName.charAt(0).toUpperCase()}`;
  
  // Set dark mode based on user preference or system
  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(prefersDark);
  }, []);

  const navigateToPost = (postId: string) => {
    setPreviousPage(currentPage);
    setCurrentPage({ page: 'post', postId: postId, hubId: null });
  };

  const navigateBack = () => {
    setCurrentPage(previousPage || { page: 'home', hubId: null });
    setPreviousPage(null);
  };
  
  // --- NEW: Add Post Function ---
  const addPost = (newPost: any) => {
    setPosts([newPost, ...posts]); // Adds new post to the top of the list
    setIsModalOpen(false); // Close modal on submit
    setCurrentPage({ page: 'home', hubId: null }); // Navigate to home to see the new post
  };

  // --- NEW: Add Comment Function ---
  const handleAddComment = (postId: string, commentBody: string) => {
    const newComment = {
      id: `c${Math.random().toString(36).substr(2, 9)}`,
      author: userName,
      avatar: userAvatar,
      body: commentBody,
    };
    
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId
          ? { ...post, commentList: [newComment, ...post.commentList] }
          : post
      )
    );
  };

  // --- NEW: Vote Function ---
  const handleVote = (postId: string, type: 'up' | 'down') => {
    setPosts(prevPosts =>
      prevPosts.map(post => {
        if (post.id === postId) {
          // Simple toggle logic: if you upvote, it adds 1. If you upvote again, it removes 1.
          // This is a basic client-side implementation.
          const currentVote = (post as any).voteState; // We need to track this
          let newVoteState = currentVote;
          let newVotes = post.votes;

          if (type === 'up') {
            if (currentVote === 'up') { // Voted up, now unvoting
              newVotes -= 1;
              newVoteState = null;
            } else if (currentVote === 'down') { // Voted down, now changing to up
              newVotes += 2;
              newVoteState = 'up';
            } else { // No vote, now voting up
              newVotes += 1;
              newVoteState = 'up';
            }
          } else if (type === 'down') {
            if (currentVote === 'down') { // Voted down, now unvoting
              newVotes += 1;
              newVoteState = null;
            } else if (currentVote === 'up') { // Voted up, now changing to down
              newVotes -= 2;
              newVoteState = 'down';
            } else { // No vote, now voting down
              newVotes -= 1;
              newVoteState = 'down';
            }
          }
          
          return { ...post, votes: newVotes, voteState: newVoteState };
        }
        return post;
      })
    );
  };

  const appClasses = `
    ${darkMode ? 'dark' : ''} 
    min-h-screen 
    ${darkMode 
      ? 'bg-gradient-to-br from-gray-900 to-black' 
      : 'bg-gradient-to-br from-white to-blue-50'}
    text-gray-900 dark:text-gray-100
    transition-colors duration-300
    overflow-y-scroll
  `;

  return (
    <div className={appClasses}>
      <Header 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
        setCurrentPage={setCurrentPage}
        setIsModalOpen={setIsModalOpen}
      />
      
      <main className="max-w-7xl mx-auto px-4 pt-6">
        <div className="flex justify-center space-x-6">
          
          <LeftSidebar 
            currentPage={currentPage}
            setCurrentPage={setCurrentPage} 
          />
          
          {/* Main Content Feed with Animation Wrapper */}
          <AnimatePresence mode="wait">
            <MainContent 
              key={currentPage.page + (currentPage.hubId || currentPage.postId || '')}
              currentPage={currentPage}
              posts={posts}
              user={user} // Pass real user
              navigateToPost={navigateToPost}
              navigateBack={navigateBack}
              onVote={handleVote}
              onAddComment={handleAddComment}
              userName={userName}
              userAvatar={userAvatar}
            />
          </AnimatePresence>
          
          {/* Right Sidebar - animates in/out */}
          <AnimatePresence>
            {currentPage.page !== 'post' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <RightSidebar 
                  hubId={currentPage.hubId} 
                  setIsModalOpen={setIsModalOpen}
                />
              </motion.div>
            )}
          </AnimatePresence>
          
        </div>
      </main>
      
      {/* --- Render Modal --- */}
      <AnimatePresence>
        {isModalOpen && (
          <CreatePostModal 
            setIsModalOpen={setIsModalOpen} 
            addPost={addPost}
            userName={userName}
          />
        )}
      </AnimatePresence>
    </div>
  );
}