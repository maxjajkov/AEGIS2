
import React, { useState } from 'react';
import { ReviewComment } from '../../types';

interface CorrectionSidebarProps {
  comments: ReviewComment[];
  onAddComment: (text: string) => void;
  currentContext: string;
}

export const CorrectionSidebar: React.FC<CorrectionSidebarProps> = ({ comments, onAddComment, currentContext }) => {
  const [newComment, setNewComment] = useState('');

  const handleSubmit = () => {
    if (!newComment.trim()) return;
    onAddComment(newComment);
    setNewComment('');
  };

  return (
    <aside className="w-[640px] bg-white dark:bg-gray-900 border-l border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0 shadow-xl z-30">
      
      {/* Header */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-800 bg-red-50 dark:bg-red-900/10">
        <div className="flex items-center gap-3 mb-1">
          <div className="size-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
            <span className="material-symbols-outlined text-xl">rate_review</span>
          </div>
          <div>
            <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">Prüfmodus</h2>
            <p className="text-xs font-bold text-red-600 dark:text-red-400">Vorgang gesperrt • Nur Lesezugriff</p>
          </div>
        </div>
      </div>

      {/* Comment List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-gray-50/50 dark:bg-black/10">
        {comments.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <span className="material-symbols-outlined text-5xl mb-2 opacity-20">chat_bubble_outline</span>
            <p className="text-sm font-medium">Noch keine Anmerkungen.</p>
            <p className="text-xs">Navigieren Sie durch den Vorgang und erstellen Sie Kommentare zum aktuellen Kontext.</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-4 group">
              <div className="flex flex-col items-center">
                 <div className="size-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                    {comment.user.charAt(0)}
                 </div>
                 <div className="w-px h-full bg-gray-200 dark:bg-gray-700 my-2 group-last:hidden"></div>
              </div>
              <div className="flex-1">
                 <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm relative">
                     <span className="absolute -left-1.5 top-5 size-3 bg-white dark:bg-gray-800 border-l border-b border-gray-200 dark:border-gray-700 rotate-45"></span>
                     
                     <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">label</span> {comment.viewContext}
                        </span>
                        <span className="text-[10px] text-gray-400">{comment.timestamp}</span>
                     </div>
                     
                     <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">
                        {comment.comment}
                     </p>
                 </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
         <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                Kontext: <span className="text-primary">{currentContext}</span>
            </span>
         </div>
         <div className="relative">
            <textarea 
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-none shadow-inner"
                rows={4}
                placeholder="Anmerkung oder Korrekturwunsch eingeben..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
            />
            <button 
                onClick={handleSubmit}
                disabled={!newComment.trim()}
                className="absolute bottom-3 right-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
            >
                Hinzufügen
            </button>
         </div>
      </div>
    </aside>
  );
};
