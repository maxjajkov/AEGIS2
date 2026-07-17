
import React from 'react';
import { DetailViewMode } from '../../types';

interface ActionToolbarProps {
  children?: React.ReactNode; 
  activeViewMode?: DetailViewMode;
  onViewModeChange?: (mode: DetailViewMode) => void;
  onPrint?: () => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

export const ActionToolbar: React.FC<ActionToolbarProps> = ({ children, activeViewMode, onViewModeChange, onPrint, onAnalyze }) => {
  
  const handlePrintClick = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  const renderViewToggles = () => {
      if (!activeViewMode || !onViewModeChange) return null;

      return (
          <>
            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mr-2 gap-2">
                <button 
                    onClick={() => onViewModeChange('mask')}
                    className={`p-1.5 rounded-md transition-all flex items-center justify-center ${activeViewMode === 'mask' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm ring-1 ring-black/5' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                    title="Maskenansicht"
                >
                    <span className="material-symbols-outlined text-xl">wysiwyg</span>
                </button>
                <button 
                    onClick={() => onViewModeChange('document')}
                    className={`p-1.5 rounded-md transition-all flex items-center justify-center ${activeViewMode === 'document' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm ring-1 ring-black/5' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                    title="Dokumentenansicht"
                >
                    <span className="material-symbols-outlined text-xl">description</span>
                </button>
                <button 
                    onClick={() => onViewModeChange('graph')}
                    className={`p-1.5 rounded-md transition-all flex items-center justify-center ${activeViewMode === 'graph' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm ring-1 ring-black/5' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                    title="Beziehungsnetzwerk"
                >
                    <span className="material-symbols-outlined text-xl">hub</span>
                </button>
            </div>
            <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-2"></div>
          </>
      );
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl flex items-center justify-between px-4 py-1.5 shadow-sm">
      <div className="flex items-center gap-1">
        {renderViewToggles()}
        <button className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-md transition-colors" title="Herunterladen">
          <span className="material-symbols-outlined text-xl">download</span>
        </button>
        <button 
          onClick={handlePrintClick}
          className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-md transition-colors" 
          title="Drucken"
        >
          <span className="material-symbols-outlined text-xl">print</span>
        </button>
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1"></div>
        {onAnalyze && (
            <>
                <button 
                    onClick={() => onAnalyze('SPELLING')}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors" 
                    title="Rechtschreibprüfung (KI)"
                >
                    <span className="material-symbols-outlined text-xl">spellcheck</span>
                </button>
                <button 
                    onClick={() => onAnalyze('PLAUSIBILITY')}
                    className="p-1.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-md transition-colors" 
                    title="Plausibilitätsprüfung (KI)"
                >
                    <span className="material-symbols-outlined text-xl">fact_check</span>
                </button>
                <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1"></div>
            </>
        )}
        <button className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-md transition-colors" title="Anhang hinzufügen">
          <span className="material-symbols-outlined text-xl">attach_file</span>
        </button>
        <button className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-md transition-colors" title="Verlauf">
          <span className="material-symbols-outlined text-xl">history</span>
        </button>
        <button className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-md transition-colors" title="Sperren">
          <span className="material-symbols-outlined text-xl">lock</span>
        </button>
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1"></div>
        <button className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-md transition-colors" title="Teilen">
          <span className="material-symbols-outlined text-xl">share</span>
        </button>
      </div>
      <div className="flex items-center gap-4">
        {children}
      </div>
    </div>
  );
};
