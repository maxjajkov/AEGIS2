
import React, { useState } from 'react';
import { Document, DetailViewMode } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';

interface Props {
  document: Document;
  onUpdate: (doc: Document) => void;
  onDelete: () => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

export const VerkehrsunfallanzeigeDetail: React.FC<Props> = ({ document, onUpdate, onDelete, onAnalyze }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Verkehrsunfallanzeige</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-orange-100 text-orange-700">
                    {document.status}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">Nr.: <span className="font-mono text-gray-900 dark:text-gray-300">{document.number}</span></p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 shadow-sm transition-colors">
                <span className="material-symbols-outlined text-sm">save</span>
                SPEICHERN
              </button>
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
            <div className="mb-6">
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onAnalyze={onAnalyze}>
                    <button 
                        onClick={() => { if(confirm('Dokument löschen?')) onDelete(); }}
                        className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase hover:bg-red-100 transition-colors"
                    >
                        <span className="material-symbols-outlined text-sm">delete</span> Löschen
                    </button>
                </ActionToolbar>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar">
          {viewMode === 'mask' ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                  <span className="material-symbols-outlined text-6xl mb-4 text-orange-200">commute</span>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">VU-Modul (In Vorbereitung)</h3>
                  <p className="max-w-md mx-auto text-sm">Die digitale Maske für Verkehrsunfallanzeigen befindet sich aktuell in der Pilotphase für diese Dienststelle.</p>
              </div>
          ) : viewMode === 'document' ? (
              <DocumentView entity={document} type="Verkehrsunfallanzeige" />
          ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                  <span className="material-symbols-outlined text-6xl mb-4">hub</span>
                  <p className="text-sm font-medium">Beziehungsnetzwerk für VU aktuell nicht verfügbar.</p>
              </div>
          )}
      </div>
    </section>
  );
};
