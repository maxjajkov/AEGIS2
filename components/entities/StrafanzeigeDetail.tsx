
import React, { useState, useRef, useEffect } from 'react';
import { Document, Case, DetailViewMode, DocumentReference } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { NetworkGraph } from '../shared/NetworkGraph';
import { RichTextEditor } from '../shared/RichTextEditor';
import { DocumentView } from '../documents/DocumentView';
import { DELICT_CATALOG, DelictEntry } from '../../data/delictCatalog';
import { DelictCatalogModal } from '../shared/DelictCatalogModal';

interface StrafanzeigeDetailProps {
  document: Document;
  caseData: Case;
  onUpdate: (doc: Document) => void;
  onDelete?: () => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

const ROLES = [
    'Beschuldigter',
    'Zeuge',
    'Geschädigter',
    'Tatmittel',
    'Tatort',
    'Spurenträger',
    'Meldender',
    'Halter',
    'Sonstiges',
    'Beteiligter'
];

export const StrafanzeigeDetail: React.FC<StrafanzeigeDetailProps> = ({ document, caseData, onUpdate, onDelete, onAnalyze }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isObjectModalOpen, setIsObjectModalOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const updateField = (field: keyof Document, value: any) => {
      onUpdate({ ...document, [field]: value });
  };

  const handleDelictSelect = (entry: DelictEntry) => {
      // Wir speichern den Deliktsnamen als Teil des Dokuments (oder nutzen ein internes Feld)
      // Für diese Demo erweitern wir den Dokumenttitel oder nutzen den Sachverhalt-Header
      updateField('type', 'Strafanzeige' as any); // Typ bleibt gleich, aber wir könnten Metadaten setzen
      setIsCatalogOpen(false);
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie diese Strafanzeige wirklich löschen?')) {
          onDelete();
      }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const addReference = (type: string, id: string, role: string) => {
      if (document.references.some(ref => ref.entityId === id)) return;
      const newRef: DocumentReference = {
          entityId: id,
          entityType: type as any,
          roleInDoc: role
      };
      updateField('references', [...document.references, newRef]);
  };

  const removeReference = (id: string) => {
      updateField('references', document.references.filter(r => r.entityId !== id));
  };

  const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      try {
          const dataStr = e.dataTransfer.getData('application/polizei-app');
          if (!dataStr) return;
          const data = JSON.parse(dataStr);
          if (data && data.id && data.type) {
              let defaultRole = 'Beteiligter';
              if (data.type === 'person') defaultRole = 'Beschuldigter'; 
              if (data.type === 'item') defaultRole = 'Tatmittel';
              if (data.type === 'location') defaultRole = 'Tatort';
              if (data.type === 'event') defaultRole = 'Straftat';
              addReference(data.type, data.id, defaultRole);
          }
      } catch (err) {
          console.error("Invalid drag data", err);
      }
  };

  const getReferencedEntities = () => {
      return document.references.map(ref => {
          let entity: any = null;
          if (ref.entityType === 'person') entity = caseData.people?.find(p => p.id === ref.entityId);
          if (ref.entityType === 'item') entity = caseData.items?.find(i => i.id === ref.entityId);
          if (ref.entityType === 'location') entity = caseData.locations?.find(l => l.id === ref.entityId);
          if (ref.entityType === 'event') entity = caseData.events?.find(e => e.id === ref.entityId);
          if (ref.entityType === 'institution') entity = caseData.institutions?.find(i => i.id === ref.entityId);
          return { ...ref, data: entity };
      }).filter(r => r.data);
  };

  const referencedEntities = getReferencedEntities();

  const renderMask = () => (
      <div className="grid grid-cols-12 gap-6 pb-20">
          <div className="col-span-12 lg:col-span-8 space-y-6">
              <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6">
                  <h3 className="text-xs font-bold uppercase text-gray-500 mb-4">Tatzeit</h3>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Von Datum</label>
                          <input type="date" value={document.tattagFromDate || ''} onChange={e => updateField('tattagFromDate', e.target.value)} className="w-full text-sm border-gray-200 dark:border-gray-700 rounded-lg" />
                      </div>
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Von Uhrzeit</label>
                          <input type="time" value={document.tattagFromTime || ''} onChange={e => updateField('tattagFromTime', e.target.value)} className="w-full text-sm border-gray-200 dark:border-gray-700 rounded-lg" />
                      </div>
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Bis Datum</label>
                          <input type="date" value={document.tattagToDate || ''} onChange={e => updateField('tattagToDate', e.target.value)} className="w-full text-sm border-gray-200 dark:border-gray-700 rounded-lg" />
                      </div>
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Bis Uhrzeit</label>
                          <input type="time" value={document.tattagToTime || ''} onChange={e => updateField('tattagToTime', e.target.value)} className="w-full text-sm border-gray-200 dark:border-gray-700 rounded-lg" />
                      </div>
                  </div>
              </div>

              <div 
                className={`bg-white dark:bg-gray-900 border transition-all duration-200 rounded-xl shadow-sm overflow-hidden ${isDragOver ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-[#e7ebf3] dark:border-gray-800'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                  <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50">
                      <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-400">link</span>
                          <h3 className="text-xs font-bold uppercase text-gray-900 dark:text-white">Beteiligte Objekte</h3>
                      </div>
                      <button onClick={() => setIsObjectModalOpen(true)} className="text-[10px] font-bold text-primary hover:underline">AUS VORGANG WÄHLEN</button>
                  </div>
                  
                  {referencedEntities.length === 0 ? (
                      <div className="p-8 text-center text-gray-500">
                          <p className="text-sm">Ziehen Sie Personen, Sachen oder Orte aus der Seitenleiste hierher.</p>
                      </div>
                  ) : (
                      <table className="w-full text-left text-sm">
                          <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                              <tr>
                                  <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Typ</th>
                                  <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Bezeichnung</th>
                                  <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Rolle in Anzeige</th>
                                  <th className="px-6 py-3 w-10"></th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                              {referencedEntities.map((ref, idx) => {
                                  let name = 'Unbekannt';
                                  let icon = 'help';
                                  if (ref.entityType === 'person') { name = `${ref.data.firstName} ${ref.data.lastName}`; icon = 'person'; }
                                  if (ref.entityType === 'item') { name = ref.data.name; icon = 'work'; }
                                  if (ref.entityType === 'location') { name = ref.data.name; icon = 'location_on'; }
                                  if (ref.entityType === 'event') { name = ref.data.title || ref.data.type; icon = 'event_note'; }
                                  if (ref.entityType === 'institution') { name = ref.data.name; icon = 'business'; }

                                  return (
                                      <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                          <td className="px-6 py-3 flex items-center gap-2 text-gray-500">
                                              <span className="material-symbols-outlined text-lg">{icon}</span>
                                              <span className="capitalize">{ref.entityType}</span>
                                          </td>
                                          <td className="px-6 py-3 font-medium">{name}</td>
                                          <td className="px-6 py-3">
                                              <select
                                                value={ref.roleInDoc}
                                                onChange={(e) => {
                                                    const updatedRefs = [...document.references];
                                                    updatedRefs[idx].roleInDoc = e.target.value;
                                                    updateField('references', updatedRefs);
                                                }}
                                                className="w-full text-xs border-gray-200 rounded py-1 px-2 bg-white"
                                              >
                                                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                                              </select>
                                          </td>
                                          <td className="px-6 py-3 text-right">
                                              <button onClick={() => removeReference(ref.entityId)} className="text-gray-400 hover:text-red-500"><span className="material-symbols-outlined text-lg">close</span></button>
                                          </td>
                                      </tr>
                                  );
                              })}
                          </tbody>
                      </table>
                  )}
              </div>

              <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden flex flex-col h-[500px]">
                  <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50">
                      <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-400">article</span>
                          <h3 className="text-xs font-bold uppercase text-gray-900 dark:text-white">Sachverhalt</h3>
                      </div>
                  </div>
                  <RichTextEditor 
                    value={document.sachverhalt} 
                    onChange={(val) => updateField('sachverhalt', val)} 
                    placeholder="Schildern Sie hier den detaillierten Sachverhalt..."
                    className="flex-1"
                  />
              </div>
          </div>
          
          <div className="col-span-12 lg:col-span-4 space-y-6">
              <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6">
                  <h3 className="text-xs font-bold uppercase text-gray-500 mb-4">Anzeigen-Klassifizierung</h3>
                  <div className="space-y-4">
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Zugeordnetes Delikt (aus Katalog)</label>
                          <div className="relative">
                            <input 
                                type="text" 
                                readOnly
                                value={caseData.delict}
                                onClick={() => setIsCatalogOpen(true)}
                                className="w-full text-xs font-bold border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5 cursor-pointer hover:border-primary transition-colors" 
                            />
                            <span className="material-symbols-outlined absolute right-2 top-2 text-gray-400 pointer-events-none">menu_book</span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1">Standardmäßig wird das Hauptdelikt des Vorgangs übernommen.</p>
                      </div>
                      <div className="h-px bg-gray-100 dark:bg-gray-800 my-4"></div>
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Status</label>
                          <select 
                            value={document.status} 
                            onChange={(e) => updateField('status', e.target.value)}
                            className="w-full text-sm border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                          >
                              <option value="Entwurf">Entwurf</option>
                              <option value="Fertiggestellt">Fertiggestellt</option>
                              <option value="Versendet">Versendet</option>
                          </select>
                      </div>
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Erstellt am</label>
                          <input type="text" disabled value={new Date(document.createdAt).toLocaleString()} className="w-full text-sm border-gray-200 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-gray-500" />
                      </div>
                  </div>
              </div>
          </div>

          <DelictCatalogModal 
            isOpen={isCatalogOpen} 
            onClose={() => setIsCatalogOpen(false)} 
            onSelect={handleDelictSelect} 
          />
      </div>
  );

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Strafanzeige</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-blue-100 text-blue-700">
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
          {viewMode === 'mask' && renderMask()}
          {viewMode === 'graph' && (
              <div className="h-[600px] border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <NetworkGraph 
                    currentEntity={{ id: document.id, title: 'Strafanzeige', type: 'Strafanzeige' } as any}
                    connections={referencedEntities.map(ref => ({
                        id: `${document.id}-${ref.entityId}`,
                        fromId: document.id,
                        toId: ref.entityId,
                        type: ref.roleInDoc
                    }))}
                    availablePeople={caseData.people || []}
                    availableItems={caseData.items || []}
                    availableInstitutions={caseData.institutions || []}
                  />
              </div>
          )}
          {viewMode === 'document' && (
              <DocumentView 
                type="Strafanzeige" 
                entity={document} 
                caseData={caseData} 
              />
          )}
      </div>
    </section>
  );
};
