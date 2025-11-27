import React from 'react';
import { Source } from '../types';

export const SourceCard: React.FC<{ source: Source; index: number }> = ({ source, index }) => {
  return (
    <a 
      href={source.uri} 
      target="_blank" 
      rel="noopener noreferrer"
      className="flex flex-col justify-between min-w-[150px] max-w-[150px] h-32 p-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-all duration-200 group no-underline"
    >
      <div className="text-sm text-zinc-300 line-clamp-3 font-medium leading-snug mb-2 group-hover:text-cyan-400 transition-colors">
        {source.title}
      </div>
      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-zinc-800/50">
        <div className="w-4 h-4 rounded-full overflow-hidden bg-zinc-800 flex-shrink-0">
          <img 
            src={`https://www.google.com/s2/favicons?domain=${source.domain}&sz=64`} 
            alt="" 
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] text-zinc-500 truncate group-hover:text-zinc-400">
            {source.domain}
          </div>
        </div>
        <span className="text-[10px] text-zinc-600 font-mono bg-zinc-800 px-1.5 py-0.5 rounded-full">
          {index + 1}
        </span>
      </div>
    </a>
  );
};