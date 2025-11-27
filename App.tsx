
import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Icons } from './components/Icons';
import { ModelSelector } from './components/ModelSelector';
import { MessageList } from './components/MessageList';
import { AuthModal } from './components/AuthModal';
import { streamGeminiResponse } from './services/geminiService';
import { dbService } from './services/db';
import { ChatMessage, AVAILABLE_MODELS, SearchFocus, User, Thread } from './types';

// Focus Selector Component
const FocusSelector: React.FC<{ currentFocus: SearchFocus, onFocusChange: (f: SearchFocus) => void, direction?: 'up' | 'down' }> = ({ currentFocus, onFocusChange, direction='down' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const focusOptions: { id: SearchFocus; label: string; icon: React.ElementType }[] = [
    { id: 'web', label: 'All', icon: Icons.Globe },
    { id: 'news', label: 'News', icon: Icons.Newspaper },
    { id: 'academic', label: 'Academic', icon: Icons.Library },
    { id: 'code', label: 'Code', icon: Icons.Code },
    { id: 'writing', label: 'Writing', icon: Icons.FileText },
    { id: 'youtube', label: 'Video', icon: Icons.Video },
    { id: 'reddit', label: 'Social', icon: Icons.Hash },
  ];

  const currentOption = focusOptions.find(o => o.id === currentFocus) || focusOptions[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full transition-colors ${currentFocus === 'web' ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800' : 'text-cyan-500 bg-zinc-800'}`}
      >
        <currentOption.icon className="w-3.5 h-3.5" />
        <span>{currentOption.label}</span>
        <Icons.ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className={`absolute ${direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'} left-0 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl overflow-hidden z-50 p-1`}>
          {focusOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => {
                onFocusChange(option.id);
                setIsOpen(false);
              }}
              className={`
                w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 transition-colors
                ${currentFocus === option.id ? 'bg-zinc-800 text-cyan-500' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}
              `}
            >
              <option.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Data State
  const [user, setUser] = useState<User | null>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  
  // Chat State
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentModelId, setCurrentModelId] = useState(AVAILABLE_MODELS[0].id);
  const [currentFocus, setCurrentFocus] = useState<SearchFocus>('web');
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Initialization
  useEffect(() => {
    const currentUser = dbService.getCurrentUser();
    setUser(currentUser);
    if (currentUser) {
      setThreads(dbService.getThreads(currentUser.id));
    }
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    setThreads(dbService.getThreads(newUser.id));
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    dbService.logout();
    setUser(null);
    setThreads([]);
    handleNewThread();
  };

  const handleNewThread = () => {
    setMessages([]);
    setInput('');
    setCurrentFocus('web');
    setActiveThreadId(null);
    setIsSidebarOpen(false); // Close mobile sidebar
  };

  const handleThreadSelect = (threadId: string) => {
    if (user) {
      const thread = threads.find(t => t.id === threadId);
      if (thread) {
        setMessages(thread.messages);
        setActiveThreadId(threadId);
        setIsSidebarOpen(false);
      }
    }
  };

  const handleDeleteThread = (e: React.MouseEvent, threadId: string) => {
    e.stopPropagation();
    if (window.confirm("Delete this thread?")) {
      dbService.deleteThread(threadId);
      setThreads(prev => prev.filter(t => t.id !== threadId));
      if (activeThreadId === threadId) {
        handleNewThread();
      }
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    const initialAiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: '',
      isThinking: true,
      sources: []
    };
    
    // Optimistic UI updates
    const newMessages = [...messages, userMessage, initialAiMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
    }

    // Database: Create or Update Thread
    let threadId = activeThreadId;
    if (user) {
      if (!threadId) {
        const newThread = dbService.createThread(user.id, userMessage.content);
        threadId = newThread.id;
        setActiveThreadId(threadId);
        setThreads(prev => [newThread, ...prev]);
      }
      
      // Save User Message immediately
      dbService.updateThreadMessages(threadId, [...messages, userMessage]);
    }

    try {
      const stream = streamGeminiResponse(userMessage.content, currentModelId, messages, currentFocus);
      
      let finalContent = "";
      let finalSources = [];

      for await (const chunk of stream) {
        finalContent = chunk.text;
        finalSources = chunk.sources;
        
        setMessages(prev => {
          const updated = [...prev];
          const lastMsg = updated[updated.length - 1];
          if (lastMsg.role === 'model') {
            lastMsg.content = chunk.text;
            lastMsg.sources = chunk.sources;
            lastMsg.isThinking = false;
          }
          return updated;
        });
      }

      // Save AI Response to DB
      if (user && threadId) {
        const finalAiMessage: ChatMessage = {
          ...initialAiMessage,
          content: finalContent,
          sources: finalSources,
          isThinking: false
        };
        // Re-read current messages state or construct from what we know
        const msgsToSave = [...messages, userMessage, finalAiMessage];
        dbService.updateThreadMessages(threadId, msgsToSave);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isHome = messages.length === 0;

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-200 font-sans overflow-hidden">
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLogin={handleLogin}
      />

      <Sidebar 
        isOpen={isSidebarOpen} 
        user={user}
        threads={threads}
        activeThreadId={activeThreadId}
        onNewThread={handleNewThread}
        onThreadSelect={handleThreadSelect}
        onLoginClick={() => setIsAuthModalOpen(true)}
        onLogoutClick={handleLogout}
        onDeleteThread={handleDeleteThread}
      />

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <main className="flex-1 flex flex-col relative w-full h-full overflow-hidden transition-all">
        {/* Header - Minimal Mobile */}
        {!isHome && (
           <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-sm z-20 md:hidden">
              <div className="flex items-center gap-3">
                 <button 
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="p-2 text-zinc-400 hover:text-zinc-200"
                  >
                    <Icons.Menu className="w-5 h-5" />
                  </button>
                  <span className="font-semibold text-zinc-200">Complexity</span>
              </div>
              <button onClick={handleNewThread} className="text-zinc-400 hover:text-zinc-200">
                <Icons.Plus className="w-5 h-5" />
              </button>
            </header>
        )}
        
        {/* Desktop Header Trigger (Hidden but useful for layout) */}
        <div className="hidden md:flex absolute top-4 left-4 z-20">
           {!isSidebarOpen && (
             <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-zinc-500 hover:text-zinc-200">
                <Icons.Menu className="w-5 h-5" />
             </button>
           )}
        </div>

        {/* Content Area */}
        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto custom-scrollbar"
        >
          {isHome ? (
            <div className="flex flex-col items-center justify-center min-h-full px-4 pb-20">
              <div className="flex items-center gap-3 mb-8 animate-fade-in-up">
                 <Icons.Layers className="w-12 h-12 text-cyan-500" />
                 <h1 className="text-4xl font-semibold tracking-tight text-zinc-100 font-serif">Complexity</h1>
              </div>
              <p className="text-zinc-400 mb-10 text-lg font-light text-center max-w-md">
                Where knowledge begins.
              </p>
              
              <div className="w-full max-w-2xl relative group z-10">
                 {/* Input Box */}
                 <div className="relative bg-zinc-900 rounded-xl border border-zinc-800 shadow-2xl flex flex-col focus-within:ring-1 focus-within:ring-zinc-700 transition-shadow">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Ask anything..."
                      className="w-full bg-transparent text-zinc-200 placeholder-zinc-500 text-lg px-4 py-4 rounded-t-xl focus:outline-none resize-none min-h-[70px]"
                      rows={1}
                      autoFocus
                    />
                    <div className="flex items-center justify-between px-3 pb-3 pt-1">
                       <div className="flex items-center gap-2">
                          <FocusSelector currentFocus={currentFocus} onFocusChange={setCurrentFocus} />
                          <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors">
                            <Icons.Plus className="w-3.5 h-3.5" /> 
                            <span>Attach</span>
                         </button>
                       </div>
                       
                       <div className="flex items-center gap-3">
                         <ModelSelector 
                            currentModelId={currentModelId} 
                            onModelChange={setCurrentModelId} 
                            direction="down"
                         />
                         <div className="h-4 w-[1px] bg-zinc-800"></div>
                         <button 
                           onClick={() => handleSubmit()}
                           disabled={!input.trim()}
                           className={`
                             p-2 rounded-full transition-all duration-200
                             ${input.trim() 
                               ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)] hover:bg-cyan-400' 
                               : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}
                           `}
                         >
                           <Icons.ArrowRight className="w-4 h-4" />
                         </button>
                       </div>
                    </div>
                 </div>
              </div>

               {/* Quick Starters */}
               <div className="flex flex-wrap justify-center gap-2 mt-8 text-sm text-zinc-500">
                  <button onClick={() => { setInput("What's in the news today?"); setCurrentFocus('news'); }} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/30 hover:bg-zinc-800 hover:text-zinc-300 transition-colors">
                    <Icons.Newspaper className="w-3 h-3" /> Latest News
                  </button>
                   <button onClick={() => { setInput("Create a React component for a dashboard"); setCurrentFocus('code'); }} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/30 hover:bg-zinc-800 hover:text-zinc-300 transition-colors">
                    <Icons.Code className="w-3 h-3" /> Code Generator
                  </button>
                  <button onClick={() => { setInput("History of the internet"); }} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/30 hover:bg-zinc-800 hover:text-zinc-300 transition-colors">
                    <Icons.Globe className="w-3 h-3" /> History of the internet
                  </button>
               </div>
            </div>
          ) : (
            <div className="w-full min-h-full flex flex-col pb-6">
               <div className="flex-1 pt-4 md:pt-8">
                  <MessageList messages={messages} isLoading={isLoading} />
               </div>
               
               {/* Sticky Search Bar for Follow-up */}
               <div className="w-full px-4 md:px-0 sticky bottom-6 z-10 pointer-events-none">
                 <div className="max-w-3xl mx-auto pointer-events-auto">
                    <div className="relative bg-zinc-900 rounded-xl border border-zinc-800 shadow-xl flex flex-col">
                       <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask a follow-up..."
                        className="w-full bg-transparent text-zinc-200 placeholder-zinc-500 text-base px-4 py-3 rounded-t-xl focus:outline-none resize-none max-h-[150px]"
                        rows={1}
                      />
                      <div className="flex items-center justify-between px-2 pb-2">
                        <div className="flex items-center gap-1">
                          <FocusSelector currentFocus={currentFocus} onFocusChange={setCurrentFocus} direction="up" />
                          <button className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors">
                            <Icons.Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                           <ModelSelector 
                              currentModelId={currentModelId} 
                              onModelChange={setCurrentModelId} 
                              direction="up"
                           />
                          <button 
                           onClick={() => handleSubmit()}
                           disabled={!input.trim() || isLoading}
                           className={`
                             p-1.5 rounded-lg transition-all duration-200 flex-shrink-0
                             ${input.trim() 
                               ? 'bg-cyan-500 text-white hover:bg-cyan-400' 
                               : 'bg-zinc-800 text-zinc-600'}
                           `}
                         >
                           <Icons.ArrowRight className="w-4 h-4" />
                         </button>
                        </div>
                      </div>
                    </div>
                 </div>
               </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
