
import React, { useState, useRef, useEffect } from 'react';
import { Event, DetailViewMode, Case, Location, Person, Item } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';
import { LocationInputWithSearch } from '../shared/LocationInputWithSearch';
import { DateTimeInput } from '../shared/DateTimeInput';
import { DELICT_CATALOG, DelictEntry } from '../../data/delictCatalog';
import { DelictCatalogModal } from '../shared/DelictCatalogModal';

interface EventDetailProps {
  event: Event;
  caseData: Case;
  onUpdateCase: (updatedCase: Case) => void;
  onUpdate?: (event: Event) => void;
  onDelete?: () => void;
  onAddConnection?: (fromId: string, toId: string, type: string) => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

export const EventDetail: React.FC<EventDetailProps> = ({ event, caseData, onUpdateCase, onUpdate, onDelete, onAddConnection, onAnalyze }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isObjectDragOver, setIsObjectDragOver] = useState(false);
  const [isPersonDragOver, setIsPersonDragOver] = useState(false);
  const [isLocationDragOver, setIsLocationDragOver] = useState(false);

  const updateField = (field: keyof Event, value: any) => {
    if (onUpdate) {
      onUpdate({ ...event, [field]: value });
    }
  };

  const handleDelictSelect = (entry: DelictEntry) => {
    if (onUpdate) {
      onUpdate({
        ...event,
        title: entry.name,
        delictCode: entry.code,
      });
    }
    setIsCatalogOpen(false);
  };

  const handleLocationUpdate = (locString: string, locationId?: string, newLocation?: Location) => {
      let updatedEvent = { ...event, location: locString };
      let updatedCaseData = { ...caseData };
      if (newLocation) {
          updatedCaseData.locations = [...(updatedCaseData.locations || []), newLocation];
      }
      updatedCaseData.events = updatedCaseData.events?.map(e => e.id === event.id ? updatedEvent : e);
      if (locationId) {
          const newConnection = {
              id: Date.now().toString(),
              fromId: event.id,
              toId: locationId,
              type: 'Tatort / Ort'
          };
          updatedCaseData.connections = [...(updatedCaseData.connections || []), newConnection];
      }
      onUpdateCase(updatedCaseData);
  };

  const handleDrop = (e: React.DragEvent, type: 'person' | 'item' | 'location') => {
      e.preventDefault();
      setIsObjectDragOver(false);
      setIsPersonDragOver(false);
      setIsLocationDragOver(false);
      
      try {
          const dataStr = e.dataTransfer.getData('application/polizei-app');
          if (!dataStr) return;
          const data = JSON.parse(dataStr);
          
          if (data && data.type === type) {
              if (type === 'location') {
                  const loc = caseData.locations?.find(l => l.id === data.id);
                  if (loc) handleLocationUpdate(loc.name || '', loc.id);
              } else {
                  const field = type === 'person' ? 'participants' : 'objects';
                  const current = event[field] || [];
                  if (!current.includes(data.id)) {
                      updateField(field, [...current, data.id]);
                  }
              }
          }
      } catch (err) {
          console.error("Drop failed", err);
      }
  };

  const removeLink = (id: string, type: 'participants' | 'objects') => {
      const current = event[type] || [];
      updateField(type, current.filter(x => x !== id));
  };

  const renderLinkedEntities = (type: 'person' | 'item', label: string, isDragging: boolean, setDragging: (v: boolean) => void) => {
      const field = type === 'person' ? 'participants' : 'objects';
      const ids = event[field] || [];
      const entities = type === 'person' 
          ? caseData.people?.filter(p => ids.includes(p.id)) || []
          : caseData.items?.filter(i => ids.includes(i.id)) || [];

      return (
          <div 
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => handleDrop(e, type)}
            className={`bg-white dark:bg-gray-900 border rounded-xl p-4 transition-all ${isDragging ? 'border-primary ring-2 ring-primary/10 bg-primary/5' : 'border-gray-200 dark:border-gray-700'}`}
          >
              <div className="flex justify-between items-center mb-3">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</h4>
                  {isDragging && <span className="text-[10px] font-black text-primary animate-pulse">ABLEGEN</span>}
              </div>
              <div className="space-y-1">
                  {entities.map((ent: any) => (
                      <div key={ent.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded border border-gray-100 dark:border-gray-700">
                          <span className="text-xs font-bold truncate">{'lastName' in ent ? `${ent.lastName}, ${ent.firstName}` : ent.name}</span>
                          <button onClick={() => removeLink(ent.id, field)} className="text-gray-400 hover:text-red-500 transition-colors">
                              <span className="material-symbols-outlined text-sm">close</span>
                          </button>
                      </div>
                  ))}
                  {entities.length === 0 && <p className="text-[10px] text-gray-400 italic text-center py-2">Objekte aus Sidebar hierher ziehen</p>}
              </div>
          </div>
      );
  };

  const renderMask = () => {
      return (
          <div className="grid grid-cols-12 gap-6 pb-20">
              <div className="col-span-12 lg:col-span-8 space-y-6">
                  {/* Common: Title & Description */}
                  <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6 space-y-6">
                      <div className="grid grid-cols-12 gap-6">
                          <div className="col-span-8">
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Bezeichnung / Titel</label>
                                    {event.isLeadEvent && (
                                        <span className="flex items-center gap-1 text-[9px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest bg-purple-50 dark:bg-purple-900/20 px-2 py-0.5 rounded border border-purple-100 dark:border-purple-800">
                                            <span className="material-symbols-outlined text-[10px]">anchor</span> LEIT-EREIGNIS
                                        </span>
                                    )}
                                </div>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        value={event.title} 
                                        onChange={(e) => updateField('title', e.target.value)}
                                        className="w-full text-sm font-bold py-2 px-3 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20" 
                                    />
                                    {event.type === 'Straftat' && (
                                        <button 
                                            onClick={() => setIsCatalogOpen(true)}
                                            className="absolute right-2 top-1.5 p-1 text-gray-400 hover:text-primary transition-colors"
                                            title="Katalog"
                                        >
                                            <span className="material-symbols-outlined text-xl">menu_book</span>
                                        </button>
                                    )}
                                </div>
                                {event.isLeadEvent && (
                                    <p className="text-[10px] text-gray-400 mt-1.5 flex items-center gap-1">
                                        <span className="material-symbols-outlined text-xs">sync</span>
                                        Dieses Ereignis wird automatisch mit den Grunddaten synchronisiert.
                                    </p>
                                )}
                          </div>
                          <div className="col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ereigniszeitraum</label>
                              <div className="space-y-3">
                                  <DateTimeInput 
                                      dateValue={event.date}
                                      timeValue={event.time}
                                      onDateChange={(val) => updateField('date', val)}
                                      onTimeChange={(val) => updateField('time', val)}
                                  />
                                  {event.endDate !== undefined && (
                                      <div className="animate-in slide-in-from-top-1">
                                          <DateTimeInput 
                                              dateLabel="Bis"
                                              dateValue={event.endDate || ''}
                                              timeValue={event.endTime || ''}
                                              onDateChange={(val) => updateField('endDate', val)}
                                              onTimeChange={(val) => updateField('endTime', val)}
                                          />
                                      </div>
                                  )}
                              </div>
                          </div>
                          
                          <div className="col-span-12" 
                               onDragOver={(e) => { e.preventDefault(); setIsLocationDragOver(true); }}
                               onDragLeave={() => setIsLocationDragOver(false)}
                               onDrop={(e) => handleDrop(e, 'location')}
                          >
                                <LocationInputWithSearch 
                                    label="Tatort / Ort des Geschehens"
                                    value={event.location || ''}
                                    onUpdateEntity={handleLocationUpdate}
                                    caseData={caseData}
                                    onUpdateCase={onUpdateCase}
                                />
                                {isLocationDragOver && (
                                    <div className="mt-1 text-[10px] font-black text-primary animate-pulse uppercase">Ort hier ablegen</div>
                                )}
                          </div>

                          <div className="col-span-12">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Beschreibung / Sachverhalt</label>
                              <textarea 
                                rows={8}
                                value={event.description} 
                                onChange={(e) => updateField('description', e.target.value)} 
                                className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg resize-none" 
                                placeholder="Schilderung des Geschehens..."
                              />
                          </div>
                      </div>
                  </div>

                  {/* Specialized Fields based on Type */}
                  {event.type === 'Straftat' && (
                      <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-xl p-6 shadow-sm animate-in slide-in-from-left-2">
                           <h3 className="text-xs font-black text-red-800 dark:text-red-400 uppercase tracking-widest mb-4">Strafrechtliche Details</h3>
                           <div className="grid grid-cols-2 gap-4 text-sm">
                               <div>
                                   <label className="block text-[10px] font-bold text-red-400 uppercase mb-1">Deliktsschwere</label>
                                   <select value={event.severity || ''} onChange={e => updateField('severity', e.target.value)} className="w-full border-gray-200 rounded-lg p-2 font-bold">
                                       <option value="Vergehen">Vergehen</option>
                                       <option value="Verbrechen">Verbrechen</option>
                                   </select>
                               </div>
                               <div>
                                   <label className="block text-[10px] font-bold text-red-400 uppercase mb-1">Deliktscode (PKS)</label>
                                   <input value={event.delictCode || ''} readOnly className="w-full border-gray-200 bg-gray-100 rounded-lg p-2 font-mono" />
                               </div>
                           </div>
                      </div>
                  )}

                  {event.type === 'Maßnahme' && (
                      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-6 shadow-sm animate-in slide-in-from-left-2">
                           <h3 className="text-xs font-black text-blue-800 dark:text-blue-400 uppercase tracking-widest mb-4">Maßnahmen-Dokumentation</h3>
                           <div className="grid grid-cols-1 gap-4">
                               <div>
                                   <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1">Rechtsgrundlage</label>
                                   <input value={event.legalBasis || ''} onChange={e => updateField('legalBasis', e.target.value)} placeholder="z.B. § 12 PolG NRW" className="w-full border-gray-200 rounded-lg p-2" />
                               </div>
                           </div>
                      </div>
                  )}

                  {event.type === 'Verkehrsunfall' && (
                      <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-xl p-6 shadow-sm animate-in slide-in-from-left-2">
                           <h3 className="text-xs font-black text-orange-800 dark:text-orange-400 uppercase tracking-widest mb-4">Unfall-Spezifika</h3>
                           <div className="grid grid-cols-2 gap-4">
                               <div>
                                   <label className="block text-[10px] font-bold text-orange-400 uppercase mb-1">Unfalltyp</label>
                                   <select value={event.accidentType || ''} onChange={e => updateField('accidentType', e.target.value)} className="w-full border-gray-200 rounded-lg p-2">
                                       <option>Einbiegen/Kreuzen</option>
                                       <option>Abbiege-Unfall</option>
                                       <option>Auffahrunfall</option>
                                       <option>Wildunfall</option>
                                   </select>
                               </div>
                           </div>
                      </div>
                  )}
              </div>

              {/* Sidebar for Relations (Right Side) */}
              <div className="col-span-12 lg:col-span-4 space-y-6">
                  {renderLinkedEntities('person', 'Beteiligte Personen', isPersonDragOver, setIsPersonDragOver)}
                  {renderLinkedEntities('item', 'Involvierte Sachen', isObjectDragOver, setIsObjectDragOver)}
                  
                  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
                      <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Status & Priorität</h3>
                      <div className="space-y-4">
                           <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-between">
                               <span className="text-xs font-bold text-gray-600">Archivierungsstatus</span>
                               <span className="text-[10px] font-black uppercase text-green-600">Aktiv</span>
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
  };

  const getEventBadge = (type: string) => {
      switch(type) {
          case 'Straftat': return 'bg-red-100 text-red-700 border-red-200';
          case 'Maßnahme': return 'bg-blue-100 text-blue-700 border-blue-200';
          case 'Verkehrsunfall': return 'bg-orange-100 text-orange-700 border-orange-200';
          case 'Ordnungswidrigkeit': return 'bg-teal-100 text-teal-700 border-teal-200';
          default: return 'bg-gray-100 text-gray-700 border-gray-200';
      }
  };

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
       <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                  {event.title || event.type}
                </h1>
                 <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider border ${getEventBadge(event.type)}`}>
                     {event.type}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">Vorgangs-ID: <span className="font-mono text-gray-900 dark:text-gray-300">NRW-E-{event.id}</span></p>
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
                                onClick={() => { if(confirm('Ereignis löschen?')) onDelete(); }}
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

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar no-print">
          {viewMode === 'document' ? (
              <div className="flex justify-center p-4">
                  <DocumentView entity={event} type={`Event-${event.type}`} caseData={caseData} />
              </div>
          ) : viewMode === 'graph' ? (
              <NetworkGraph 
                  currentEntity={event as any} 
                  connections={[]} 
                  availablePeople={caseData.people || []} 
                  availableItems={caseData.items || []} 
                  availableInstitutions={[]} 
              />
          ) : renderMask()}
      </div>
    </section>
  );
};
