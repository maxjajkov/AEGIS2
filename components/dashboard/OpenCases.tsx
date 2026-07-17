
import React, { useState, useEffect } from 'react';
import { Case, OpenCase } from '../../types';

interface OpenCasesProps {
  cases: OpenCase[];
  existingCases: Case[];
  onSelectCase: (c: Case) => void;
  onImport?: (openCase: OpenCase, selectedData: OpenCase['data']) => void;
  onMerge?: (targetId: string, openCase: OpenCase, selectedData: OpenCase['data']) => void;
}

export const OpenCases: React.FC<OpenCasesProps> = ({ cases, existingCases, onSelectCase, onImport, onMerge }) => {
  const [activeOpenCase, setActiveOpenCase] = useState<OpenCase | null>(null);
  
  // Selection Flow States
  const [flowStep, setFlowStep] = useState<'IDLE' | 'TARGET_SELECT' | 'OBJECT_SELECT'>('IDLE');
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [mergeSearch, setMergeSearch] = useState('');
  
  // Selected IDs for import (format: "type-id")
  const [selectedObjIds, setSelectedObjIds] = useState<Set<string>>(new Set());

  // --- Helpers for Selection ---

  const getAllObjectIds = (c: OpenCase) => {
      const ids = new Set<string>();
      c.data.people?.forEach(p => ids.add(`person-${p.id}`));
      c.data.items?.forEach(i => ids.add(`item-${i.id}`));
      c.data.locations?.forEach(l => ids.add(`location-${l.id}`));
      c.data.events?.forEach(e => ids.add(`event-${e.id}`));
      return ids;
  };

  const handleToggleObj = (id: string) => {
      setSelectedObjIds(prev => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
      });
  };

  const handleToggleAll = (selectAll: boolean) => {
      if (activeOpenCase) {
          if (selectAll) setSelectedObjIds(getAllObjectIds(activeOpenCase));
          else setSelectedObjIds(new Set());
      }
  };

  // --- Actions ---

  const startImport = (c: OpenCase) => {
      setActiveOpenCase(c);
      setSelectedObjIds(getAllObjectIds(c)); // Select all by default
      setFlowStep('OBJECT_SELECT');
  };

  const startMerge = (c: OpenCase) => {
      setActiveOpenCase(c);
      setSelectedObjIds(getAllObjectIds(c)); // Select all by default
      setFlowStep('TARGET_SELECT');
      setMergeSearch('');
  };

  const confirmMergeTarget = (targetCase: Case) => {
      setSelectedTargetId(targetCase.id);
      setFlowStep('OBJECT_SELECT');
  };

  const finalizeAction = () => {
      if (!activeOpenCase) return;

      // Filter Data based on selection
      const filteredData: OpenCase['data'] = {
          people: activeOpenCase.data.people?.filter(p => selectedObjIds.has(`person-${p.id}`)),
          items: activeOpenCase.data.items?.filter(i => selectedObjIds.has(`item-${i.id}`)),
          locations: activeOpenCase.data.locations?.filter(l => selectedObjIds.has(`location-${l.id}`)),
          events: activeOpenCase.data.events?.filter(e => selectedObjIds.has(`event-${e.id}`))
      };

      if (selectedTargetId && onMerge) {
          onMerge(selectedTargetId, activeOpenCase, filteredData);
      } else if (onImport) {
          onImport(activeOpenCase, filteredData);
      }

      // Reset
      setFlowStep('IDLE');
      setActiveOpenCase(null);
      setSelectedTargetId(null);
      setSelectedObjIds(new Set());
  };

  const filteredMergeTargets = existingCases.filter(c => 
      c.number.toLowerCase().includes(mergeSearch.toLowerCase()) ||
      c.delict.toLowerCase().includes(mergeSearch.toLowerCase())
  );

  // --- Sub-Components for Lists ---

  const SelectionList = () => {
      if (!activeOpenCase) return null;
      const { people, items, locations, events } = activeOpenCase.data;

      const renderSection = (title: string, icon: string, list: any[], typePrefix: string, renderItem: (item: any) => React.ReactNode) => {
          if (!list || list.length === 0) return null;
          return (
              <div className="mb-6">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">{icon}</span> {title}
                  </h4>
                  <div className="space-y-1">
                      {list.map(item => {
                          const id = `${typePrefix}-${item.id}`;
                          const isSelected = selectedObjIds.has(id);
                          return (
                              <div 
                                key={id} 
                                onClick={() => handleToggleObj(id)}
                                className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}
                              >
                                  <div className={`size-5 rounded border flex items-center justify-center mr-3 transition-colors ${isSelected ? 'bg-blue-500 border-blue-500' : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600'}`}>
                                      {isSelected && <span className="material-symbols-outlined text-white text-sm font-bold">check</span>}
                                  </div>
                                  <div className="flex-1">
                                      {renderItem(item)}
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>
          );
      };

      return (
          <div className="p-1">
              {renderSection('Personen', 'person', people || [], 'person', (p) => (
                  <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{p.firstName} {p.lastName}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${p.roleShort === 'B' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{p.role}</span>
                  </div>
              ))}
              {renderSection('Sachen', 'work', items || [], 'item', (i) => (
                  <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{i.name}</span>
                      <span className="text-xs text-gray-500">{i.category}</span>
                  </div>
              ))}
              {renderSection('Orte', 'location_on', locations || [], 'location', (l) => (
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {l.street ? `${l.street} ${l.houseNumber}, ${l.city}` : l.name}
                  </div>
              ))}
              {renderSection('Ereignisse', 'event', events || [], 'event', (e) => (
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {e.title || e.type} <span className="text-gray-400 text-xs">({e.date})</span>
                  </div>
              ))}
          </div>
      );
  };

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-orange-500 text-3xl">pending</span>
                Offene Vorgänge (Import)
            </h1>
            <p className="text-sm text-gray-500 mt-1 ml-11">Unverteilte Eingänge aus externen Systemen und Dienststellen</p>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800 rounded-lg text-orange-700 dark:text-orange-400">
                <span className="material-symbols-outlined text-lg">notifications_active</span>
                <span className="text-xs font-bold">{cases.length} Neue Eingänge</span>
             </div>
             <span className="w-px h-6 bg-gray-300 dark:bg-gray-700"></span>
             <button className="material-symbols-outlined text-gray-400 hover:text-primary transition-colors">refresh</button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-[#e7ebf3] dark:border-gray-800 flex flex-wrap gap-4 items-end">
            <div className="w-64">
                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Quelle / System</label>
                 <select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-medium">
                    <option>Alle Quellen</option>
                    <option>Einsatzleitsystem (ELS)</option>
                    <option>Online-Wache</option>
                    <option>Behördenabgabe</option>
                    <option>Justiz / StA</option>
                 </select>
            </div>
            <div className="w-48">
                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Empfangen</label>
                 <select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-medium">
                    <option>Beliebig</option>
                    <option>Heute</option>
                    <option>Letzte 24 Stunden</option>
                    <option>Letzte 7 Tage</option>
                 </select>
            </div>
            <div className="flex-1"></div>
            <button className="flex items-center justify-center gap-2 px-6 py-2 bg-gray-900 dark:bg-gray-700 text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-all shadow-md">
                <span className="material-symbols-outlined text-sm">filter_alt</span>
                FILTER ANWENDEN
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto px-8 pb-8 custom-scrollbar">
        <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-[220px]">Quelle & Referenz</th>
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider">Sachverhalt / Importdaten</th>
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-[200px]">Herkunft</th>
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-[240px] text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {cases.map((c) => {
                  let badgeColor = 'bg-gray-100 text-gray-600';
                  if (c.source === 'ELS') badgeColor = 'bg-blue-100 text-blue-700 border-blue-200';
                  if (c.source === 'OWI') badgeColor = 'bg-teal-100 text-teal-700 border-teal-200';
                  if (c.source === 'EXT') badgeColor = 'bg-purple-100 text-purple-700 border-purple-200';
                  if (c.source === 'JUSTIZ') badgeColor = 'bg-red-100 text-red-700 border-red-200';

                  return (
                    <tr 
                      key={c.id} 
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group"
                    >
                      <td className="px-6 py-4 align-top">
                          <div className="flex flex-col gap-2">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${badgeColor} w-fit`}>
                                  <span className="material-symbols-outlined text-sm">{c.sourceIcon}</span>
                                  {c.sourceLabel}
                              </span>
                              <div>
                                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Ext. Referenz</p>
                                  <p className="font-mono text-xs font-bold text-gray-700 dark:text-gray-300">{c.sourceRef}</p>
                              </div>
                              <div className="text-xs text-orange-600 font-medium flex items-center gap-1 mt-1">
                                  <span className="material-symbols-outlined text-sm">schedule</span> {c.receivedAt}
                              </div>
                          </div>
                      </td>
                      <td className="px-6 py-4 align-top">
                        <div className="mb-2">
                             <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white">{c.delict}</h3>
                                {c.priority === 'Sofort' && <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">Sofort</span>}
                             </div>
                             <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700">
                                 {c.description}
                             </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">location_on</span> {c.locationString}</span>
                            <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">folder_zip</span> {c.data.people?.length || 0} Pers. / {c.data.items?.length || 0} Sachen</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 align-top">
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                              <div className="size-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                  <span className="material-symbols-outlined text-lg">domain</span>
                              </div>
                              <div className="flex flex-col">
                                  <span className="text-[10px] font-bold uppercase text-gray-400">Gesendet von</span>
                                  <span className="text-xs font-bold">{c.origin}</span>
                              </div>
                          </div>
                      </td>
                      <td className="px-6 py-4 align-middle text-right">
                          <div className="flex flex-col gap-2 items-end">
                              <button 
                                onClick={() => startImport(c)}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-all shadow-sm"
                              >
                                  <span className="material-symbols-outlined text-sm">input</span>
                                  ÜBERNEHMEN
                              </button>
                              
                              <div className="flex gap-2 w-full">
                                  <button 
                                    disabled
                                    className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-gray-100 text-gray-400 text-xs font-bold rounded-lg cursor-not-allowed opacity-60"
                                    title="Funktion noch nicht verfügbar"
                                  >
                                      <span className="material-symbols-outlined text-sm">person_add</span>
                                      ZUWEISEN
                                  </button>
                                  <button 
                                    onClick={() => startMerge(c)}
                                    className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-white border border-gray-200 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition-all"
                                    title="Daten einem bestehenden Vorgang hinzufügen"
                                  >
                                      <span className="material-symbols-outlined text-sm">post_add</span>
                                      ANFÜGEN
                                  </button>
                              </div>
                          </div>
                      </td>
                    </tr>
                  );
              })}
              {cases.length === 0 && (
                  <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                          <span className="material-symbols-outlined text-4xl mb-2 opacity-30">inbox</span>
                          <p>Keine offenen Importe vorhanden.</p>
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODAL FLOW --- */}

      {/* STEP 1: TARGET SELECTION (Only for Merge) */}
      {flowStep === 'TARGET_SELECT' && activeOpenCase && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[80vh]">
                  <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                      <div>
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Zielvorgang wählen</h3>
                          <p className="text-xs text-gray-500">Wählen Sie einen bestehenden Vorgang aus, um die Daten anzufügen.</p>
                      </div>
                      <button onClick={() => setFlowStep('IDLE')} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-outlined">close</span></button>
                  </div>
                  
                  <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                      <input 
                        autoFocus
                        type="text" 
                        placeholder="Vorgang suchen (Nummer, Delikt)..." 
                        className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 text-sm bg-white dark:bg-gray-900"
                        value={mergeSearch}
                        onChange={(e) => setMergeSearch(e.target.value)}
                      />
                  </div>

                  <div className="flex-1 overflow-y-auto p-2 custom-scrollbar space-y-1">
                      {filteredMergeTargets.map(c => (
                          <button 
                            key={c.id}
                            onClick={() => confirmMergeTarget(c)}
                            className="w-full text-left p-3 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg border border-transparent hover:border-blue-100 dark:hover:border-blue-800 group transition-all"
                          >
                              <div className="flex justify-between items-start">
                                  <div>
                                      <span className="block font-mono text-xs font-bold text-primary mb-0.5">{c.number}</span>
                                      <span className="block text-sm font-medium text-gray-900 dark:text-white">{c.delict}</span>
                                  </div>
                                  <span className="material-symbols-outlined text-gray-300 group-hover:text-primary">arrow_forward</span>
                              </div>
                              <div className="flex gap-4 mt-1 text-xs text-gray-500">
                                  <span>{c.agent}</span>
                                  <span>{c.status}</span>
                              </div>
                          </button>
                      ))}
                      {filteredMergeTargets.length === 0 && (
                          <div className="p-8 text-center text-gray-400 text-sm">Keine Vorgänge gefunden.</div>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* STEP 2: OBJECT SELECTION (For Import AND Merge) */}
      {flowStep === 'OBJECT_SELECT' && activeOpenCase && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-3xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[85vh]">
                  
                  <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                      <div>
                          <h3 className="text-xl font-black text-gray-900 dark:text-white">Datenübernahme</h3>
                          <p className="text-sm text-gray-500">Wählen Sie die Objekte aus, die übernommen werden sollen.</p>
                      </div>
                      <button onClick={() => setFlowStep('IDLE')} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-outlined text-2xl">close</span></button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-gray-50/30 dark:bg-gray-900">
                      <div className="flex justify-end gap-3 mb-4">
                          <button onClick={() => handleToggleAll(true)} className="text-xs font-bold text-primary hover:underline">Alle auswählen</button>
                          <span className="text-gray-300">|</span>
                          <button onClick={() => handleToggleAll(false)} className="text-xs font-bold text-gray-500 hover:text-gray-700 hover:underline">Keine</button>
                      </div>
                      
                      <SelectionList />
                  </div>

                  <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-white dark:bg-gray-900">
                      <button 
                          onClick={() => setFlowStep('IDLE')} 
                          className="px-6 py-3 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                          Abbrechen
                      </button>
                      <button 
                          onClick={finalizeAction}
                          disabled={selectedObjIds.size === 0}
                          className="px-8 py-3 bg-primary text-white rounded-xl font-bold shadow-lg hover:bg-primary/90 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          <span className="material-symbols-outlined">check</span>
                          {selectedTargetId ? 'Daten anfügen' : 'Vorgang anlegen'} ({selectedObjIds.size})
                      </button>
                  </div>
              </div>
          </div>
      )}

    </section>
  );
};
