
import { User, Thread, ChatMessage } from '../types';

const DB_KEY = 'complexity_db';
const USER_KEY = 'complexity_user';

interface DBCheck {
  users: User[];
  threads: Thread[];
}

// NOTE: In a full production app, these functions would call your API endpoints
// (e.g., fetch('/api/login') or use Firebase/Supabase SDKs).
// For this demo deployment, we persist data to LocalStorage so it works immediately.

const getDB = (): DBCheck => {
  const db = localStorage.getItem(DB_KEY);
  if (!db) {
    const initial: DBCheck = { users: [], threads: [] };
    localStorage.setItem(DB_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(db);
};

const saveDB = (db: DBCheck) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

export const dbService = {
  // Auth
  getCurrentUser: (): User | null => {
    const u = localStorage.getItem(USER_KEY);
    return u ? JSON.parse(u) : null;
  },

  login: async (email: string): Promise<User> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const db = getDB();
    let user = db.users.find(u => u.email === email);
    
    if (!user) {
      user = {
        id: Date.now().toString(),
        email,
        name: email.split('@')[0],
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
      };
      db.users.push(user);
      saveDB(db);
    }
    
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  loginGoogle: async (): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    // In a real app, this would use Google OAuth Provider
    const mockEmail = "demo.user@gmail.com";
    const db = getDB();
    let user = db.users.find(u => u.email === mockEmail);

    if (!user) {
      user = {
        id: "google-uid-123",
        email: mockEmail,
        name: "Demo User",
        avatar: "https://lh3.googleusercontent.com/a/ACg8ocIq8d1-7_7x" // Generic avatar
      };
      db.users.push(user);
      saveDB(db);
    }

    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(USER_KEY);
  },

  // Threads
  getThreads: (userId: string): Thread[] => {
    const db = getDB();
    return db.threads
      .filter(t => t.userId === userId)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },

  createThread: (userId: string, firstMessage: string): Thread => {
    const db = getDB();
    const newThread: Thread = {
      id: Date.now().toString(),
      userId,
      title: firstMessage.length > 40 ? firstMessage.substring(0, 40) + '...' : firstMessage,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: []
    };
    db.threads.push(newThread);
    saveDB(db);
    return newThread;
  },

  updateThreadMessages: (threadId: string, messages: ChatMessage[]) => {
    const db = getDB();
    const threadIndex = db.threads.findIndex(t => t.id === threadId);
    if (threadIndex !== -1) {
      db.threads[threadIndex].messages = messages;
      db.threads[threadIndex].updatedAt = Date.now();
      saveDB(db);
    }
  },
  
  deleteThread: (threadId: string) => {
    const db = getDB();
    db.threads = db.threads.filter(t => t.id !== threadId);
    saveDB(db);
  },
  
  clearHistory: (userId: string) => {
     const db = getDB();
     db.threads = db.threads.filter(t => t.userId !== userId);
     saveDB(db);
  }
};