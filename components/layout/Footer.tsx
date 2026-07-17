
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="h-8 bg-[#f0f2f5] dark:bg-gray-800 border-t border-[#e7ebf3] dark:border-gray-700 px-4 flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <span className="font-medium">Version 4.5.3</span>
          <span className="w-px h-3 bg-gray-300 dark:bg-gray-600"></span>
          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-xs">person</span>PHK Müller</span>
          <span className="w-px h-3 bg-gray-300 dark:bg-gray-600"></span>
          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-xs">account_balance</span>Dienststelle 12</span>
        </div>
        <div className="flex items-center gap-6">
          <a className="hover:text-primary flex items-center gap-1 transition-colors" href="#"><span className="material-symbols-outlined text-xs">help</span>Hilfe</a>
          <div className="flex items-center gap-1.5"><span className="size-1.5 bg-green-500 rounded-full animate-pulse"></span><span>Systemstatus: <span className="font-bold text-gray-700 dark:text-gray-300">Bereit</span></span></div>
          <span className="w-px h-3 bg-gray-300 dark:bg-gray-600"></span>
          <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-800">
            <span className="material-symbols-outlined text-xs">call</span>
            <span>AEGIS-Hotline: <span className="font-mono">55-999</span></span>
          </div>
        </div>
    </footer>
  );
};
