
import React from 'react';
import { AnalysisIssue } from '../../types';
import { SpellCheckSidebar } from '../analysis/SpellCheckSidebar';
import { PlausibilitySidebar } from '../analysis/PlausibilitySidebar';

interface RightSidebarProps {
  mode: 'overview' | 'case-detail';
  analysisMode?: 'SPELLING' | 'PLAUSIBILITY' | null;
  analysisData?: any; // The data object to be analyzed
  onCloseAnalysis?: () => void;
  onApplySuggestion?: (issue: AnalysisIssue) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({ mode, analysisMode, analysisData, onCloseAnalysis, onApplySuggestion }) => {
  
  const execCmd = (command: string, value: string | undefined = undefined) => {
      document.execCommand(command, false, value);
  };

  const handleFormat = (e: React.MouseEvent, command: string, value?: string) => {
      e.preventDefault(); 
      execCmd(command, value);
  };

  // --- NEW: ACTIVE ANALYSIS VIEWS ---
  if (analysisMode === 'SPELLING' && analysisData) {
      return (
        <SpellCheckSidebar 
            data={analysisData} 
            onClose={() => onCloseAnalysis && onCloseAnalysis()} 
            onApply={onApplySuggestion}
        />
      );
  }

  if (analysisMode === 'PLAUSIBILITY' && analysisData) {
      return <PlausibilitySidebar data={analysisData} onClose={() => onCloseAnalysis && onCloseAnalysis()} />;
  }

  // STANDARD CASE DETAIL VIEW (Formatting & AI Assistant)
  if (mode === 'case-detail') {
    return (
      <aside className="w-80 bg-white dark:bg-gray-900 border-l border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Formatierung</h3>
          <div className="flex flex-col gap-3">
              {/* Basic Styles */}
              <div className="flex flex-wrap gap-1">
                <button onMouseDown={(e) => handleFormat(e, 'bold')} className="size-8 flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 transition-colors" title="Fett">
                  <span className="material-symbols-outlined text-xl">format_bold</span>
                </button>
                <button onMouseDown={(e) => handleFormat(e, 'italic')} className="size-8 flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 transition-colors" title="Kursiv">
                  <span className="material-symbols-outlined text-xl">format_italic</span>
                </button>
                <button onMouseDown={(e) => handleFormat(e, 'underline')} className="size-8 flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 transition-colors" title="Unterstrichen">
                  <span className="material-symbols-outlined text-xl">format_underlined</span>
                </button>
                <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1 self-center"></div>
                <button onMouseDown={(e) => handleFormat(e, 'justifyLeft')} className="size-8 flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 transition-colors" title="Linksbündig">
                  <span className="material-symbols-outlined text-xl">format_align_left</span>
                </button>
                <button onMouseDown={(e) => handleFormat(e, 'justifyCenter')} className="size-8 flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 transition-colors" title="Zentriert">
                  <span className="material-symbols-outlined text-xl">format_align_center</span>
                </button>
                <button onMouseDown={(e) => handleFormat(e, 'insertUnorderedList')} className="size-8 flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 transition-colors" title="Liste">
                  <span className="material-symbols-outlined text-xl">format_list_bulleted</span>
                </button>
              </div>

              {/* Font Size */}
              <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-gray-400 uppercase">Schriftgröße</span>
                  <div className="flex gap-1">
                      <button onMouseDown={(e) => handleFormat(e, 'fontSize', '2')} className="px-2 py-1 border border-gray-200 dark:border-gray-700 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">Klein</button>
                      <button onMouseDown={(e) => handleFormat(e, 'fontSize', '3')} className="px-2 py-1 border border-gray-200 dark:border-gray-700 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-800 font-bold">Normal</button>
                      <button onMouseDown={(e) => handleFormat(e, 'fontSize', '5')} className="px-2 py-1 border border-gray-200 dark:border-gray-700 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-800 font-bold text-lg leading-none flex items-center">Groß</button>
                  </div>
              </div>
          </div>
        </div>
        <div className="flex-1 flex flex-col p-4 bg-primary/5 dark:bg-primary/10 overflow-hidden">
          <div className="flex items-center gap-2 mb-4">
            <div className="size-6 bg-primary rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-xs">auto_awesome</span>
            </div>
            <h3 className="text-xs font-bold text-primary uppercase tracking-wider">KI-Assistenz</h3>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            <div className="bg-white dark:bg-gray-800 border border-primary/20 p-3 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-primary mb-2">
                <span className="material-symbols-outlined text-sm">lightbulb</span>
                <span className="text-[10px] font-bold uppercase">Tipp</span>
              </div>
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed italic">
                Nutzen Sie die Buttons in der Toolbar, um eine detaillierte Rechtschreib- oder Plausibilitätsprüfung für den aktuellen Datensatz zu starten.
              </p>
            </div>
          </div>
          <div className="mt-auto pt-4 border-t border-primary/10">
            <div className="relative">
              <input className="w-full text-xs py-2 pl-3 pr-8 bg-white dark:bg-gray-800 border border-primary/30 rounded-lg focus:ring-primary focus:border-primary" placeholder="Frage die KI zum Fall..." type="text" />
              <span className="material-symbols-outlined absolute right-2 top-1.5 text-primary text-lg">send</span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // OVERVIEW MODE
  return (
    <aside className="w-80 bg-white dark:bg-gray-900 border-l border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-100 dark:border-gray-800">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Systemübersicht</h3>
        <p className="text-xs text-gray-500 font-medium">Status & Systemmeldungen</p>
      </div>
      <div className="flex-1 flex flex-col p-4 bg-primary/5 dark:bg-primary/10 overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
          <div className="bg-white dark:bg-gray-800 border border-primary/10 p-4 rounded-xl shadow-sm">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Auslastung</h4>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Offene Vorgänge</span>
                  <span className="font-bold text-primary">12 / 20</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-primary h-full" style={{ width: '60%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
