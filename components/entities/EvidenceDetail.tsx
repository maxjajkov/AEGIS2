import React, { useState } from 'react';
import { Evidence, DetailViewMode } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';

interface EvidenceDetailProps {
  evidence: Evidence;
  onUpdate?: (ev: Evidence) => void;
  onDelete?: () => void;
}

export const EvidenceDetail: React.FC<EvidenceDetailProps> = ({ evidence, onUpdate, onDelete }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');

  const handleChange = (field: keyof Evidence, value: any) => {
    if (onUpdate) {
      onUpdate({ ...evidence, [field]: value });
    }
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie dieses Asservat wirklich unwiderruflich löschen?')) {
          onDelete();
      }
  };

  const renderContent = () => {
      if (viewMode === 'document') return <DocumentView entity={evidence} type="Asservat" />;
      if (viewMode === 'graph') return <NetworkGraph currentEntity={evidence} connections={[]} availablePeople={[]} availableItems={[]} availableInstitutions={[]} />;

      return (
          <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6">
              <div className="grid grid-cols-2 gap-6">
                  
                  <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Asservaten-Nummer</label>
                      <input 
                        type="text" 
                        value={evidence.number} 
                        onChange={(e) => handleChange('number', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg font-mono" 
                      />
                  </div>
                   <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Bezeichnung</label>
                      <input 
                        type="text" 
                        value={evidence.name} 
                        onChange={(e) => handleChange('name', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                      />
                  </div>

                   <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Status</label>
                      <select 
                        value={evidence.status} 
                        onChange={(e) => handleChange('status', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                      >
                          <option value="Asserviert">Asserviert</option>
                          <option value="Ausgegeben">Ausgegeben</option>
                          <option value="Untersuchung">In Untersuchung</option>
                          <option value="Vernichtet">Vernichtet</option>
                      </select>
                  </div>
                   <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Lagerort</label>
                      <input 
                        type="text" 
                        value={evidence.storageLocation} 
                        onChange={(e) => handleChange('storageLocation', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                      />
                  </div>

                  <div className="col-span-2">
                       <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Beschreibung</label>
                       <textarea 
                        rows={4}
                        value={evidence.description} 
                        onChange={(e) => handleChange('description', e.target.value)} 
                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                      />
                  </div>

                  <div className="col-span-2 border-t border-gray-100 dark:border-gray-800 pt-4 mt-2">
                      <h3 className="text-xs font-bold text-gray-900 dark:text-white mb-4">Sicherungskette</h3>
                      <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Gesichert am</label>
                              <input 
                                type="datetime-local" 
                                value={evidence.securedAt} 
                                onChange={(e) => handleChange('securedAt', e.target.value)} 
                                className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                              />
                          </div>
                           <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Gesichert durch</label>
                              <input 
                                type="text" 
                                value={evidence.securedBy} 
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
                  Asservat: {evidence.name || evidence.number}
                </h1>
                 <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                     evidence.status === 'Asserviert' ? 'bg-green-100 text-green-700' :
                     evidence.status === 'Vernichtet' ? 'bg-red-100 text-red-700' :
                     'bg-gray-200 text-gray-700'
                 }`}>
                     {evidence.status}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">Nr.: <span className="font-mono text-gray-900 dark:text-gray-300">{evidence.number}</span></p>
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