import React, { useState, useRef, useEffect } from 'react';
import { Icons } from './Icons';
import { GeminiModel, AVAILABLE_MODELS } from '../types';

interface ModelSelectorProps {
  currentModelId: string;
  onModelChange: (modelId: string) => void;
  direction?: 'up' | 'down';
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({ currentModelId, onModelChange, direction = 'down' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const currentModel = AVAILABLE_MODELS.find(m => m.id === currentModelId) || AVAILABLE_MODELS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors px-2 py-1.5 rounded-md hover:bg-zinc-800"
      >
        <span>{currentModel.shortName}</span>
        <Icons.ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className={`
          absolute ${direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'} right-0 
          w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl overflow-hidden z-50 p-1
        `}>
          <div className="px-3 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider border-b border-zinc-800 mb-1">
            Model Selection
          </div>
          {AVAILABLE_MODELS.map((model) => (
            <button
              key={model.id}
              onClick={() => {
                onModelChange(model.id);
                setIsOpen(false);
              }}
              className={`
                w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-3 transition-colors
                ${currentModelId === model.id ? 'bg-zinc-800' : 'hover:bg-zinc-800/50'}
              `}
            >
              <div className={`mt-0.5 ${currentModelId === model.id ? 'text-cyan-500' : 'text-zinc-500'}`}>
                {model.id.includes('flash') ? <Icons.Zap className="w-4 h-4" /> : <Icons.Cpu className="w-4 h-4" />}
              </div>
              <div>
                <div className={`text-sm font-medium ${currentModelId === model.id ? 'text-zinc-100' : 'text-zinc-300'}`}>
                  {model.name}
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  {model.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};