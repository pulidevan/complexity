
import React, { useState } from 'react';
import { Icons } from './Icons';
import { dbService } from '../services/db';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  if (!isOpen) return null;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      // For demo, login and signup function identically in our mock DB
      const user = await dbService.login(email);
      onLogin(user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      const user = await dbService.loginGoogle();
      onLogin(user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden relative animate-fade-in-up">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300"
        >
          <Icons.X className="w-5 h-5" />
        </button>

        <div className="p-8 text-center">
           <div className="flex justify-center mb-6">
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center">
                 <Icons.Layers className="w-7 h-7 text-cyan-500" />
              </div>
           </div>
           
           <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Welcome to Complexity</h2>
           <p className="text-zinc-400 text-sm mb-8">Sign in to sync your history and preferences across devices.</p>

           <button 
             onClick={handleGoogleAuth}
             disabled={loading}
             className="w-full bg-white text-zinc-900 font-medium py-3 px-4 rounded-lg flex items-center justify-center gap-3 hover:bg-zinc-200 transition-colors mb-4"
           >
             {loading ? <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin"/> : <Icons.Google className="w-5 h-5" />}
             Continue with Google
           </button>

           <div className="relative mb-4">
             <div className="absolute inset-0 flex items-center">
               <div className="w-full border-t border-zinc-800"></div>
             </div>
             <div className="relative flex justify-center text-xs uppercase">
               <span className="bg-zinc-900 px-2 text-zinc-500">Or continue with email</span>
             </div>
           </div>

           <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="relative">
                 <Icons.Mail className="absolute left-3 top-3.5 w-5 h-5 text-zinc-500" />
                 <input 
                   type="email" 
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   placeholder="name@example.com"
                   className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors placeholder:text-zinc-600"
                 />
              </div>
              <button 
                type="submit"
                disabled={loading || !email}
                className="w-full bg-zinc-800 text-cyan-500 font-medium py-3 px-4 rounded-lg hover:bg-zinc-700 hover:text-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {mode === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
           </form>

           <div className="mt-6 text-xs text-zinc-500">
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <button 
                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                className="text-cyan-500 hover:underline"
              >
                {mode === 'login' ? 'Sign up' : 'Log in'}
              </button>
           </div>
        </div>
        
        <div className="bg-zinc-950 p-4 text-center text-[10px] text-zinc-600 border-t border-zinc-800">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </div>
      </div>
    </div>
  );
};
