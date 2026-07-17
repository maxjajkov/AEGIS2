
import React, { useState } from 'react';

type InpolCategory = 
    | 'COMBI' 
    | 'FINGERPRINT' 
    | 'ID' 
    | 'SEARCH' 
    | 'SIS' 
    | 'FACE';

// Interfaces for the Search Builder
type ManualFormType = 'PERSON' | 'VEHICLE' | 'ITEM' | 'WEAPON' | 'DOCUMENT' | 'INSTITUTION' | 'LOCATION';
interface SearchCriteriaEntry {
    id: string;
    type: ManualFormType;
    data: any;
}

interface InpolSearchProps {
    onOpenPortal?: () => void;
}

export const InpolSearch: React.FC<InpolSearchProps> = ({ onOpenPortal }) => {
  const [activeCategory, setActiveCategory] = useState<InpolCategory>('COMBI');
  
  // State for "Kombiabfrage" (Combi Search) - Default Person + Item
  const [combiCriteria, setCombiCriteria] = useState<SearchCriteriaEntry[]>([
      { id: 'fixed-person', type: 'PERSON', data: {} },
      { id: 'fixed-item', type: 'ITEM', data: {} }
  ]);

  // State for "Recherche" (Complex Builder)
  const [researchCriteria, setResearchCriteria] = useState<SearchCriteriaEntry[]>([
      { id: 'init-person', type: 'PERSON', data: {} }
  ]);

  // Helper for Search Criteria manipulation
  const updateCriteriaData = (listSetter: React.Dispatch<React.SetStateAction<SearchCriteriaEntry[]>>, id: string, key: string, value: string) => {
      listSetter(prev => prev.map(f => {
          if (f.id === id) {
              return { ...f, data: { ...f.data, [key]: value } };
          }
          return f;
      }));
  };

  const addCriteria = (listSetter: React.Dispatch<React.SetStateAction<SearchCriteriaEntry[]>>, type: ManualFormType) => {
      listSetter(prev => [...prev, {
          id: Date.now().toString() + Math.random(),
          type,
          data: {}
      }]);
  };

  const removeCriteria = (listSetter: React.Dispatch<React.SetStateAction<SearchCriteriaEntry[]>>, id: string) => {
      listSetter(prev => prev.filter(f => f.id !== id));
  };

  const NavButton = ({ id, label, icon, sub, isNew }: { id: InpolCategory, label: string, icon: string, sub?: string, isNew?: boolean }) => {
      const isActive = activeCategory === id;
      
      return (
          <button 
            onClick={() => setActiveCategory(id)}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${
                isActive 
                ? 'bg-blue-900 text-white shadow-md ring-1 ring-blue-700' 
                : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
              <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                  <span className="material-symbols-outlined text-lg">{icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                      <span className="font-bold text-sm leading-tight">{label}</span>
                      {isNew && !isActive && <span className="text-[9px] font-bold bg-pink-500 text-white px-1.5 py-0.5 rounded shadow-sm">NEU</span>}
                  </div>
                  {sub && <div className={`text-[10px] truncate ${isActive ? 'text-blue-200' : 'text-gray-400'}`}>{sub}</div>}
              </div>
          </button>
      );
  };

  const renderCriteriaForm = (entry: SearchCriteriaEntry, listSetter: React.Dispatch<React.SetStateAction<SearchCriteriaEntry[]>>, isRemovable: boolean = true) => {
      const { id, type, data } = entry;
      let title = 'Unbekannt';
      let icon = 'help';
      
      switch(type) {
          case 'PERSON': title = 'Person'; icon = 'person'; break;
          case 'ITEM': title = 'Sache'; icon = 'work'; break;
          case 'VEHICLE': title = 'KFZ'; icon = 'directions_car'; break;
          case 'WEAPON': title = 'Waffe'; icon = 'security'; break;
          case 'DOCUMENT': title = 'Dokument'; icon = 'badge'; break;
          case 'INSTITUTION': title = 'Institution'; icon = 'business'; break;
      }

      return (
          <div key={id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm mb-4 relative">
              <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                      <div className="size-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
                          <span className="material-symbols-outlined text-sm">{icon}</span>
                      </div>
                      <span className="font-bold text-sm text-gray-700 dark:text-gray-300 uppercase tracking-wide">{title}</span>
                  </div>
                  {isRemovable && (
                      <button onClick={() => removeCriteria(listSetter, id)} className="text-gray-400 hover:text-red-500">
                          <span className="material-symbols-outlined text-lg">close</span>
                      </button>
                  )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                  {type === 'PERSON' && (
                      <>
                          <input placeholder="Nachname" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800" value={data.lastName || ''} onChange={e => updateCriteriaData(listSetter, id, 'lastName', e.target.value)} />
                          <input placeholder="Vorname" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800" value={data.firstName || ''} onChange={e => updateCriteriaData(listSetter, id, 'firstName', e.target.value)} />
                          <input type="date" placeholder="Geburtsdatum" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800" value={data.dob || ''} onChange={e => updateCriteriaData(listSetter, id, 'dob', e.target.value)} />
                          <input placeholder="Geburtsort" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800" value={data.pob || ''} onChange={e => updateCriteriaData(listSetter, id, 'pob', e.target.value)} />
                      </>
                  )}
                  {type === 'ITEM' && (
                      <>
                          <input placeholder="Beschreibung / Art" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800 col-span-2" value={data.desc || ''} onChange={e => updateCriteriaData(listSetter, id, 'desc', e.target.value)} />
                          <input placeholder="Seriennummer / IMEI" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800 col-span-2 font-mono" value={data.serial || ''} onChange={e => updateCriteriaData(listSetter, id, 'serial', e.target.value)} />
                      </>
                  )}
                  {type === 'VEHICLE' && (
                      <>
                          <input placeholder="Kennzeichen" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800 font-mono uppercase" value={data.plate || ''} onChange={e => updateCriteriaData(listSetter, id, 'plate', e.target.value)} />
                          <input placeholder="FIN / VIN" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800 font-mono uppercase" value={data.vin || ''} onChange={e => updateCriteriaData(listSetter, id, 'vin', e.target.value)} />
                      </>
                  )}
                  {type === 'WEAPON' && (
                      <>
                          <input placeholder="Waffenart" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800" value={data.type || ''} onChange={e => updateCriteriaData(listSetter, id, 'type', e.target.value)} />
                          <input placeholder="Hersteller" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800" value={data.manufacturer || ''} onChange={e => updateCriteriaData(listSetter, id, 'manufacturer', e.target.value)} />
                          <input placeholder="Seriennummer" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800 col-span-2" value={data.serial || ''} onChange={e => updateCriteriaData(listSetter, id, 'serial', e.target.value)} />
                      </>
                  )}
                  {type === 'DOCUMENT' && (
                      <>
                          <input placeholder="Dokumentenart" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800" value={data.docType || ''} onChange={e => updateCriteriaData(listSetter, id, 'docType', e.target.value)} />
                          <input placeholder="Nummer" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800 font-mono" value={data.number || ''} onChange={e => updateCriteriaData(listSetter, id, 'number', e.target.value)} />
                      </>
                  )}
                  {type === 'INSTITUTION' && (
                      <>
                          <input placeholder="Name" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-800 col-span-2" value={data.name || ''} onChange={e => updateCriteriaData(listSetter, id, 'name', e.target.value)} />
                      </>
                  )}
              </div>
          </div>
      );
  };

  const renderContent = () => {
      switch (activeCategory) {
          case 'COMBI':
              return (
                  <div className="max-w-4xl mx-auto">
                      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-4 rounded-lg mb-6 flex gap-3">
                          <span className="material-symbols-outlined text-blue-600 mt-0.5">info</span>
                          <div className="text-xs text-blue-800 dark:text-blue-300">
                              <span className="font-bold block mb-1">Kombi-Abfrage (Schnellsuche)</span>
                              Gleichzeitige Abfrage von Personen- und Sachfahndung. Füllen Sie mindestens ein Feld aus.
                          </div>
                      </div>
                      
                      <div className="space-y-4">
                          {combiCriteria.map((entry, idx) => 
                              // First two items are fixed (Person & Item) and not removable
                              renderCriteriaForm(entry, setCombiCriteria, idx > 1)
                          )}
                      </div>

                      <div className="mt-6 flex gap-2">
                          <button onClick={() => addCriteria(setCombiCriteria, 'PERSON')} className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-bold rounded hover:bg-gray-200 dark:hover:bg-gray-700">+ Person</button>
                          <button onClick={() => addCriteria(setCombiCriteria, 'ITEM')} className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-bold rounded hover:bg-gray-200 dark:hover:bg-gray-700">+ Sache</button>
                          <button onClick={() => addCriteria(setCombiCriteria, 'VEHICLE')} className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-bold rounded hover:bg-gray-200 dark:hover:bg-gray-700">+ KFZ</button>
                      </div>
                  </div>
              );

          case 'SEARCH':
              return (
                  <div className="max-w-4xl mx-auto">
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide mb-4">Erweiterte Recherche</h3>
                      <div className="space-y-4">
                          {researchCriteria.map(entry => renderCriteriaForm(entry, setResearchCriteria, true))}
                      </div>
                      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Suchobjekt hinzufügen</label>
                          <div className="flex flex-wrap gap-2">
                              <button onClick={() => addCriteria(setResearchCriteria, 'PERSON')} className="flex items-center gap-2 px-3 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded text-xs font-bold hover:bg-blue-100"><span className="material-symbols-outlined text-sm">person</span> Person</button>
                              <button onClick={() => addCriteria(setResearchCriteria, 'VEHICLE')} className="flex items-center gap-2 px-3 py-2 border border-orange-200 bg-orange-50 text-orange-700 rounded text-xs font-bold hover:bg-orange-100"><span className="material-symbols-outlined text-sm">directions_car</span> KFZ</button>
                              <button onClick={() => addCriteria(setResearchCriteria, 'WEAPON')} className="flex items-center gap-2 px-3 py-2 border border-gray-200 bg-gray-50 text-gray-700 rounded text-xs font-bold hover:bg-gray-100"><span className="material-symbols-outlined text-sm">security</span> Waffe</button>
                              <button onClick={() => addCriteria(setResearchCriteria, 'DOCUMENT')} className="flex items-center gap-2 px-3 py-2 border border-slate-200 bg-slate-50 text-slate-700 rounded text-xs font-bold hover:bg-slate-100"><span className="material-symbols-outlined text-sm">badge</span> Dokument</button>
                              <button onClick={() => addCriteria(setResearchCriteria, 'ITEM')} className="flex items-center gap-2 px-3 py-2 border border-yellow-200 bg-yellow-50 text-yellow-700 rounded text-xs font-bold hover:bg-yellow-100"><span className="material-symbols-outlined text-sm">work</span> Sache</button>
                          </div>
                      </div>
                  </div>
              );

          case 'FINGERPRINT':
              return (
                  <div className="max-w-2xl mx-auto flex flex-col items-center">
                      <div className="w-full bg-white dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-12 text-center hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all cursor-pointer group">
                          <span className="material-symbols-outlined text-6xl text-gray-300 group-hover:text-primary transition-colors mb-4">fingerprint</span>
                          <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">Fast-ID / AFIS Abgleich</h3>
                          <p className="text-sm text-gray-500 mt-2">
                              Ziehen Sie Fingerabdruckbögen (.eft, .jpg) hierher oder <span className="text-primary underline">klicken Sie zum Hochladen</span>.
                          </p>
                      </div>
                      <div className="w-full flex items-center gap-4 my-6">
                          <div className="h-px bg-gray-200 dark:bg-gray-700 flex-1"></div>
                          <span className="text-xs font-bold text-gray-400 uppercase">Oder manuell</span>
                          <div className="h-px bg-gray-200 dark:bg-gray-700 flex-1"></div>
                      </div>
                      <div className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">TCN / AFIS-Nummer</label>
                          <div className="flex gap-2">
                              <input placeholder="z.B. 1234567890..." className="flex-1 text-sm font-mono border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-gray-50 dark:bg-gray-800" />
                              <button className="px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg text-xs font-bold">SUCHEN</button>
                          </div>
                      </div>
                  </div>
              );

          case 'ID':
              return (
                  <div className="max-w-xl mx-auto">
                      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-8 shadow-sm">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                              <span className="material-symbols-outlined text-primary">pin</span>
                              INPOL Datensatz-Suche
                          </h3>
                          <div className="space-y-4">
                              <div>
                                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">INPOL-Fall-ID / E-Nummer</label>
                                  <input placeholder="E123456/2024" className="w-full text-lg font-mono font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50 dark:bg-gray-800" />
                              </div>
                              <div>
                                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Quellsystem (Optional)</label>
                                  <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-gray-50 dark:bg-gray-800">
                                      <option>Alle (INPOL-Zentral)</option>
                                      <option>INPOL-Land (NRW)</option>
                                      <option>BKA</option>
                                  </select>
                              </div>
                          </div>
                      </div>
                  </div>
              );

          case 'SIS':
              return (
                  <div className="max-w-4xl mx-auto">
                      <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 p-4 rounded-lg mb-6 flex items-start gap-3">
                          <span className="material-symbols-outlined text-orange-600 mt-0.5">share</span>
                          <div className="text-xs text-orange-800 dark:text-orange-300">
                              <span className="font-bold block mb-1">SIS-Beziehungssuche</span>
                              Suche nach verknüpften Ausschreibungen im Schengen-Informationssystem. Geben Sie ein Ausgangsobjekt ein, um Relationen (z.B. Begleiter, genutzte Fahrzeuge) zu finden.
                          </div>
                      </div>
                      
                      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Ausgangsobjekt für Relation</label>
                          <div className="grid grid-cols-2 gap-4 mb-4">
                              <input placeholder="Personennachname" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2.5 bg-gray-50 dark:bg-gray-800" />
                              <input placeholder="Vorname" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2.5 bg-gray-50 dark:bg-gray-800" />
                              <input placeholder="Geburtsdatum" type="date" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2.5 bg-gray-50 dark:bg-gray-800" />
                              <input placeholder="Ausweisnummer (optional)" className="text-sm border border-gray-200 dark:border-gray-700 rounded p-2.5 bg-gray-50 dark:bg-gray-800" />
                          </div>
                          <div className="flex justify-end">
                              <button className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-bold shadow-sm flex items-center gap-2">
                                  <span className="material-symbols-outlined text-sm">hub</span> BEZIEHUNGEN SUCHEN
                              </button>
                          </div>
                      </div>
                  </div>
              );

          case 'FACE':
              return (
                  <div className="max-w-2xl mx-auto flex flex-col items-center">
                      <div className="bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-900/30 p-4 rounded-lg mb-6 w-full flex gap-3">
                          <span className="material-symbols-outlined text-purple-600">face</span>
                          <div className="text-xs text-purple-800 dark:text-purple-300">
                              <span className="font-bold block mb-1">Gesichtserkennung (Biometrie)</span>
                              Abgleich von Lichtbildern mit der INPOL-Lichtbilddatenbank. Bitte beachten Sie die rechtlichen Voraussetzungen für den biometrischen Abgleich.
                          </div>
                      </div>

                      <div className="w-full bg-white dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-12 text-center hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all cursor-pointer group relative overflow-hidden">
                          <div className="relative z-10">
                              <span className="material-symbols-outlined text-6xl text-gray-300 group-hover:text-purple-500 transition-colors mb-4">add_a_photo</span>
                              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">Bildmaterial hochladen</h3>
                              <p className="text-sm text-gray-500 mt-2">
                                  Drag & Drop oder <span className="text-purple-600 underline">Datei auswählen</span>
                              </p>
                              <p className="text-[10px] text-gray-400 mt-4 uppercase">Unterstützt: JPG, PNG, BMP (Max. 10MB)</p>
                          </div>
                      </div>
                      
                      <div className="mt-6 w-full flex justify-end">
                          <button disabled className="px-8 py-3 bg-gray-200 dark:bg-gray-800 text-gray-400 font-bold text-sm rounded-xl cursor-not-allowed flex items-center gap-2">
                              <span className="material-symbols-outlined">face_retouching_natural</span>
                              ABGLEICH STARTEN
                          </button>
                      </div>
                  </div>
              );
      }
  };

  return (
    <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-blue-900 rounded-xl shadow-sm flex items-center justify-center">
                            <span className="material-symbols-outlined text-white">local_police</span>
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-none">INPOL</h2>
                            <p className="text-sm text-gray-500">Polizeiliches Informationssystem</p>
                        </div>
                    </div>
                    
                    {onOpenPortal && (
                        <button 
                            onClick={onOpenPortal}
                            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg transition-all active:scale-95 group"
                        >
                            <span className="material-symbols-outlined group-hover:animate-pulse">policy</span>
                            <span className="text-xs font-bold uppercase tracking-wide">Fahndungsportal öffnen</span>
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-12 gap-8">
                    
                    {/* Sidebar Navigation */}
                    <div className="col-span-12 lg:col-span-4">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <div className="p-2 space-y-1">
                                <NavButton id="COMBI" label="Kombi-Abfrage" icon="dashboard" sub="Person & Sache gleichzeitig" />
                                <NavButton id="SEARCH" label="Recherche" icon="travel_explore" sub="Detail- & Baukastensuche" />
                                <NavButton id="FINGERPRINT" label="Fast-ID / AFIS" icon="fingerprint" sub="Fingerabdrucksuche" />
                                <NavButton id="ID" label="Satz-ID" icon="pin" sub="Direktzugriff per ID" />
                                <div className="h-px bg-gray-100 dark:bg-gray-800 my-2 mx-4"></div>
                                <NavButton id="SIS" label="SIS-Beziehungen" icon="share" sub="Schengen-Relationen" />
                                <NavButton id="FACE" label="Gesichtssuche" icon="face" sub="Biometrischer Abgleich" isNew={true} />
                            </div>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="col-span-12 lg:col-span-8">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 min-h-[500px] flex flex-col">
                            
                            {renderContent()}

                            {/* Global Search Button Footer (Only visible for certain types) */}
                            {['COMBI', 'SEARCH'].includes(activeCategory) && (
                                <div className="mt-auto flex justify-end gap-3 pt-6 border-t border-gray-100 dark:border-gray-800">
                                    <button 
                                        className="px-6 py-3 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold text-sm rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    >
                                        ZURÜCKSETZEN
                                    </button>
                                    <button className="px-8 py-3 bg-blue-900 text-white font-bold text-sm rounded-xl shadow-lg hover:bg-blue-800 transition-all flex items-center gap-2">
                                        <span className="material-symbols-outlined text-lg">search</span>
                                        FAHNDUNG PRÜFEN
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
  );
};
