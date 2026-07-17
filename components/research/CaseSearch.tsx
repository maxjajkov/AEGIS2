import React, { useState } from 'react';

type CaseSearchFormType = 
    | 'FULLTEXT'
    | 'CASE_DATA' 
    | 'PERSON' 
    | 'INSTITUTION'
    | 'VEHICLE' 
    | 'ITEM' 
    | 'LOCATION'
    | 'EVENT';

interface SearchCriteriaEntry {
    id: string;
    type: CaseSearchFormType;
    data: any;
}

export const CaseSearch: React.FC = () => {
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteriaEntry[]>([
      { id: 'initial-case', type: 'CASE_DATA', data: {} } // Always start with Case Data form
  ]);
  const [searchScope, setSearchScope] = useState<'ALL' | 'STATION'>('ALL');

  const addCriteria = (type: CaseSearchFormType) => {
      setSearchCriteria(prev => [...prev, {
          id: Date.now().toString() + Math.random(),
          type,
          data: {}
      }]);
  };

  const removeCriteria = (id: string) => {
      setSearchCriteria(prev => prev.filter(f => f.id !== id));
  };

  const updateCriteriaData = (id: string, key: string, value: string) => {
      setSearchCriteria(prev => prev.map(f => {
          if (f.id === id) {
              return { ...f, data: { ...f.data, [key]: value } };
          }
          return f;
      }));
  };

  const AddButton = ({ type, label, icon, color }: { type: CaseSearchFormType, label: string, icon: string, color: string }) => (
      <button 
        onClick={() => addCriteria(type)} 
        className={`flex items-center justify-center gap-2 py-2 px-3 border border-${color}-200 dark:border-${color}-800 bg-${color}-50 text-${color}-700 dark:bg-${color}-900/20 dark:text-${color}-400 rounded-lg text-xs font-bold hover:bg-${color}-100 dark:hover:bg-${color}-900/40 transition-colors shadow-sm`}
      >
          <span className="material-symbols-outlined text-sm">{icon}</span> {label}
      </button>
  );

  const renderForm = (entry: SearchCriteriaEntry) => {
      const { id, type, data } = entry;
      
      let title = 'Unbekannt';
      let icon = 'help';
      let color = 'gray';

      switch(type) {
          case 'FULLTEXT': title = 'Volltextsuche'; icon = 'text_fields'; color = 'teal'; break;
          case 'CASE_DATA': title = 'Vorgangsdaten'; icon = 'folder_shared'; color = 'blue'; break;
          case 'PERSON': title = 'Person'; icon = 'person'; color = 'indigo'; break;
          case 'INSTITUTION': title = 'Institution'; icon = 'business'; color = 'purple'; break;
          case 'VEHICLE': title = 'KFZ'; icon = 'directions_car'; color = 'orange'; break;
          case 'ITEM': title = 'Sache'; icon = 'work'; color = 'yellow'; break;
          case 'LOCATION': title = 'Tatort / Adresse'; icon = 'location_on'; color = 'red'; break;
          case 'EVENT': title = 'Ereignis / Anlass'; icon = 'event_note'; color = 'pink'; break;
      }

      return (
          <div key={id} className={`bg-white dark:bg-gray-900 border-l-4 border-l-${color}-500 border-y border-r border-gray-200 dark:border-gray-700 rounded-lg p-5 shadow-sm mb-4 relative group animate-in slide-in-from-top-2 duration-200`}>
              <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                      <div className={`size-8 rounded-lg bg-${color}-50 dark:bg-${color}-900/20 text-${color}-600 dark:text-${color}-400 flex items-center justify-center`}>
                          <span className="material-symbols-outlined text-lg">{icon}</span>
                      </div>
                      <div>
                          <span className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wide block">{title}</span>
                          <span className="text-[10px] text-gray-400">Suchkriterium</span>
                      </div>
                  </div>
                  <button 
                    onClick={() => removeCriteria(id)} 
                    className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Kriterium entfernen"
                  >
                      <span className="material-symbols-outlined text-lg">close</span>
                  </button>
              </div>

              <div className="grid grid-cols-12 gap-4">
                  {type === 'FULLTEXT' && (
                      <div className="col-span-12">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Suchbegriffe</label>
                          <input placeholder="Stichworte, Namen oder Fragmente..." className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.query || ''} onChange={e => updateCriteriaData(id, 'query', e.target.value)} />
                          <p className="text-[10px] text-gray-400 mt-1">Durchsucht Sachverhalte, Vermerke und Beschreibungen.</p>
                      </div>
                  )}

                  {type === 'CASE_DATA' && (
                      <>
                          <div className="col-span-12 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorgangsnummer / AZ</label>
                              <input placeholder="z.B. 2024-NRW..." className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800 font-mono" value={data.number || ''} onChange={e => updateCriteriaData(id, 'number', e.target.value)} />
                          </div>
                          <div className="col-span-12 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Delikt / Stichwort</label>
                              <input placeholder="z.B. Diebstahl" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.delict || ''} onChange={e => updateCriteriaData(id, 'delict', e.target.value)} />
                          </div>
                          <div className="col-span-12 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Sachbearbeiter</label>
                              <input placeholder="Name" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.agent || ''} onChange={e => updateCriteriaData(id, 'agent', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Zeitraum von</label>
                              <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.dateFrom || ''} onChange={e => updateCriteriaData(id, 'dateFrom', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Zeitraum bis</label>
                              <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.dateTo || ''} onChange={e => updateCriteriaData(id, 'dateTo', e.target.value)} />
                          </div>
                          <div className="col-span-12 md:col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Status</label>
                              <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.status || ''} onChange={e => updateCriteriaData(id, 'status', e.target.value)}>
                                  <option value="">Alle</option>
                                  <option value="Offen">Offen</option>
                                  <option value="In Bearbeitung">In Bearbeitung</option>
                                  <option value="Abgeschlossen">Abgeschlossen</option>
                                  <option value="Abgegeben">Abgegeben</option>
                              </select>
                          </div>
                      </>
                  )}

                  {type === 'PERSON' && (
                      <>
                          <div className="col-span-6 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname</label>
                              <input placeholder="Mustermann" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.lastName || ''} onChange={e => updateCriteriaData(id, 'lastName', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
                              <input placeholder="Max" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.firstName || ''} onChange={e => updateCriteriaData(id, 'firstName', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
                              <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.dob || ''} onChange={e => updateCriteriaData(id, 'dob', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Rolle im Vorgang</label>
                              <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.role || ''} onChange={e => updateCriteriaData(id, 'role', e.target.value)}>
                                  <option value="">Alle Rollen</option>
                                  <option value="Beschuldigter">Beschuldigter</option>
                                  <option value="Zeuge">Zeuge</option>
                                  <option value="Geschädigter">Geschädigter</option>
                                  <option value="Meldender">Meldender</option>
                              </select>
                          </div>
                          <div className="col-span-6 md:col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Wohnort</label>
                              <input placeholder="Stadt" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.city || ''} onChange={e => updateCriteriaData(id, 'city', e.target.value)} />
                          </div>
                      </>
                  )}

                  {type === 'INSTITUTION' && (
                      <>
                          <div className="col-span-12 md:col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Name</label>
                              <input placeholder="Firmenname / Behörde" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.name || ''} onChange={e => updateCriteriaData(id, 'name', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Art</label>
                              <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.instType || ''} onChange={e => updateCriteriaData(id, 'instType', e.target.value)}>
                                  <option value="">Alle</option>
                                  <option value="Behörde">Behörde</option>
                                  <option value="Firma">Firma</option>
                                  <option value="Verein">Verein</option>
                              </select>
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ort</label>
                              <input placeholder="Stadt" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.city || ''} onChange={e => updateCriteriaData(id, 'city', e.target.value)} />
                          </div>
                      </>
                  )}

                  {type === 'VEHICLE' && (
                      <>
                          <div className="col-span-6 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Kennzeichen</label>
                              <input placeholder="K-XY 123" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800 font-mono uppercase" value={data.plate || ''} onChange={e => updateCriteriaData(id, 'plate', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">FIN / VIN</label>
                              <input placeholder="17-stellig" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800 font-mono uppercase" value={data.vin || ''} onChange={e => updateCriteriaData(id, 'vin', e.target.value)} />
                          </div>
                          <div className="col-span-12 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Marke / Typ</label>
                              <input placeholder="z.B. VW Golf" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.model || ''} onChange={e => updateCriteriaData(id, 'model', e.target.value)} />
                          </div>
                      </>
                  )}

                  {type === 'ITEM' && (
                      <>
                          <div className="col-span-12 md:col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Bezeichnung / Beschreibung</label>
                              <input placeholder="z.B. iPhone 13, Bohrmaschine..." className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.desc || ''} onChange={e => updateCriteriaData(id, 'desc', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Seriennummer</label>
                              <input placeholder="SN / IMEI" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.serial || ''} onChange={e => updateCriteriaData(id, 'serial', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Kategorie</label>
                              <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.category || ''} onChange={e => updateCriteriaData(id, 'category', e.target.value)}>
                                  <option value="">Alle</option>
                                  <option value="Tatmittel">Tatmittel</option>
                                  <option value="Diebesgut">Diebesgut</option>
                                  <option value="Spurenträger">Spurenträger</option>
                              </select>
                          </div>
                      </>
                  )}

                  {type === 'LOCATION' && (
                      <>
                          <div className="col-span-12 md:col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Straße</label>
                              <input placeholder="Straßenname" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.street || ''} onChange={e => updateCriteriaData(id, 'street', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-2">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">PLZ</label>
                              <input placeholder="12345" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.zip || ''} onChange={e => updateCriteriaData(id, 'zip', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-4">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ort</label>
                              <input placeholder="Stadtname" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.city || ''} onChange={e => updateCriteriaData(id, 'city', e.target.value)} />
                          </div>
                      </>
                  )}

                  {type === 'EVENT' && (
                      <>
                          <div className="col-span-12 md:col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ereignis / Anlass</label>
                              <input placeholder="Titel oder Beschreibung" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.title || ''} onChange={e => updateCriteriaData(id, 'title', e.target.value)} />
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Typ</label>
                              <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.eventType || ''} onChange={e => updateCriteriaData(id, 'eventType', e.target.value)}>
                                  <option value="">Alle</option>
                                  <option value="Straftat">Straftat</option>
                                  <option value="Maßnahme">Maßnahme</option>
                                  <option value="Anlass">Allg. Anlass</option>
                              </select>
                          </div>
                          <div className="col-span-6 md:col-span-3">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Datum</label>
                              <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800" value={data.date || ''} onChange={e => updateCriteriaData(id, 'date', e.target.value)} />
                          </div>
                      </>
                  )}
              </div>
          </div>
      );
  };

  return (
    <div className="flex-1 flex overflow-hidden w-full bg-gray-50/50 dark:bg-black/20">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <div className="max-w-5xl mx-auto">
                
                <div className="mb-8">
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Vorgangssuche (Intern)</h2>
                    <p className="text-sm text-gray-500">
                        Durchsuchen Sie den gesamten Aktenbestand anhand detaillierter Kriterien. 
                        Kombinieren Sie Blöcke für präzise Treffer.
                    </p>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    
                    {/* Left: Criteria Builder */}
                    <div className="col-span-12 lg:col-span-8">
                        {/* Toolbar */}
                        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm mb-6">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Suchkriterien hinzufügen</label>
                            <div className="flex flex-wrap gap-2">
                                <AddButton type="FULLTEXT" label="Volltext" icon="text_fields" color="teal" />
                                <AddButton type="CASE_DATA" label="Vorgang" icon="folder_open" color="blue" />
                                <AddButton type="PERSON" label="Person" icon="person_add" color="indigo" />
                                <AddButton type="INSTITUTION" label="Institution" icon="business" color="purple" />
                                <AddButton type="VEHICLE" label="KFZ" icon="directions_car" color="orange" />
                                <AddButton type="ITEM" label="Sache" icon="work" color="yellow" />
                                <AddButton type="LOCATION" label="Ort" icon="location_on" color="red" />
                                <AddButton type="EVENT" label="Ereignis" icon="event_note" color="pink" />
                            </div>
                        </div>

                        {/* Active Forms */}
                        <div className="space-y-4">
                            {searchCriteria.map(entry => renderForm(entry))}
                        </div>
                    </div>

                    {/* Right: Action Panel */}
                    <div className="col-span-12 lg:col-span-4">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 sticky top-4 p-6">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide mb-4">Suche ausführen</h3>
                            
                            <div className="mb-6">
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Suchbereich</label>
                                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
                                    <button 
                                        onClick={() => setSearchScope('ALL')}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${searchScope === 'ALL' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-500'}`}
                                    >
                                        Gesamter Bestand
                                    </button>
                                    <button 
                                        onClick={() => setSearchScope('STATION')}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${searchScope === 'STATION' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-500'}`}
                                    >
                                        Dienststellen-Bestand
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Aktive Filterblöcke:</span>
                                    <span className="font-bold">{searchCriteria.length}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Bereich:</span>
                                    <span className="font-bold">{searchScope === 'ALL' ? 'Alle Dienststellen' : 'Nur eigene Dienststelle'}</span>
                                </div>
                            </div>

                            <button className="w-full py-3 bg-primary text-white text-sm font-bold rounded-xl shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 mb-3">
                                <span className="material-symbols-outlined">search</span>
                                VORGÄNGE SUCHEN
                            </button>
                            
                            <button 
                                onClick={() => setSearchCriteria([{ id: 'initial-case', type: 'CASE_DATA', data: {} }])}
                                className="w-full py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 text-xs font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                ZURÜCKSETZEN
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
  );
};