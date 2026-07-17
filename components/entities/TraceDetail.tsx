import React, { useState } from 'react';
import { Trace, Evidence, DetailViewMode } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';

interface TraceDetailProps {
  trace: Trace;
  availableEvidence: Evidence[];
  onUpdate?: (trace: Trace) => void;
  onDelete?: () => void;
}

export const TraceDetail: React.FC<TraceDetailProps> = ({ trace, availableEvidence, onUpdate, onDelete }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');

  const handleChange = (field: keyof Trace, value: any) => {
    if (onUpdate) {
      onUpdate({ ...trace, [field]: value });
    }
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie diese Spur wirklich unwiderruflich löschen?')) {
          onDelete();
      }
  };

  const renderContent = () => {
      if (viewMode === 'document') return <DocumentView entity={trace} type="Spur" />;
      if (viewMode === 'graph') return <NetworkGraph currentEntity={trace} connections={[]} availablePeople={[]} availableItems={[]} availableInstitutions={[]} />;

      return (
          <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6">
              
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-4 rounded-lg mb-6">
                   <h3 className="text-xs font-bold text-red-800 dark:text-red-400 mb-2 flex items-center gap-2">
                       <span className="material-symbols-outlined text-sm">link</span> Spurenträger (Pflichtfeld)
                   </h3>
                   <select 
                     value={trace.evidenceId}
                     onChange={(e) => handleChange('evidenceId', e.target.value)}
                     className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900 rounded-lg focus:ring-2 focus:ring-red-500/20"
                   >
                       <option value="">Bitte Asservat wählen...</option>
                       {availableEvidence.map(ev => (
                           <option key={ev.id} value={ev.id}>{ev.name} ({ev.number})</option>
                       ))}
                   </select>
                   <p className="text-[10px] text-red-600 dark:text-red-400 mt-1 ml-1">Eine Spur muss zwingend einem Asservat zugeordnet sein (z.B. DNA-Abrieb auf Watteträger).</p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                  <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Spuren-Nummer</label>
                      <input 
                        type="text" 
                        value={trace.number} 
                        onChange={(e) => handleChange('number', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg font-mono" 
                      />
                  </div>
                   <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Art</label>
                      <select 
                        value={trace.type} 
                        onChange={(e) => handleChange('type', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                      >
                          <option value="DNA">DNA</option>
                          <option value="Fingerabdruck">Fingerabdruck</option>
                          <option value="Schuhspur">Schuhspur</option>
                          <option value="Faser">Faser</option>
                          <option value="Sonstiges">Sonstiges</option>
                      </select>
                  </div>
                  
                  <div className="col-span-2">
                       <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Beschreibung</label>
                       <textarea 
                        rows={4}
                        value={trace.description} 
                        onChange={(e) => handleChange('description', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                      />
                  </div>

                  <div className="col-span-2">
                       <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Untersuchungsergebnis</label>
                       <textarea 
                        rows={2}
                        value={trace.result || ''} 
                        onChange={(e) => handleChange('result', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50" 
                        placeholder="Noch kein Ergebnis vorhanden..."
                      />
                  </div>

                   <div className="col-span-2 border-t border-gray-100 dark:border-gray-800 pt-4 mt-2">
                      <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Gesichert am</label>
                              <input 
                                type="datetime-local" 
                                value={trace.securedAt} 
                                onChange={(e) => handleChange('securedAt', e.target.value)} 
                                className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                              />
                          </div>
                           <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Gesichert durch</label>
                              <input 
                                type="text" 
                                value={trace.securedBy} 
                                onChange={(e) => handleChange('securedBy', e.target.value)} 
                                className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                              />
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
       <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                  Spur: {trace.number}
                </h1>
                 <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-orange-100 text-orange-700">
                     {trace.type}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">ID: <span className="font-mono text-gray-900 dark:text-gray-300">NRW-T-{trace.id}</span></p>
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
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode}>
                    {onDelete && (
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-200 ml-4 border-l border-gray-200 pl-4">
                            <button 
                                onClick={handleDeleteClick}
                                className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase hover:bg-red-100 transition-colors"
                            >
                                <span className="material-symbols-outlined text-sm">delete</span> Löschen
                            </button>
                        </div>
                    )}
                </ActionToolbar>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar">
          {renderContent()}
      </div>
    </section>
  );
};