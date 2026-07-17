import React, { useState } from 'react';

type EmaSearchMode = 'SEARCH' | 'DOCUMENT';

export const EmaSearch: React.FC = () => {
  const [activeMode, setActiveMode] = useState<EmaSearchMode>('SEARCH');
  
  // Form State
  const [formData, setFormData] = useState({
      // Person
      lastName: '',
      firstName: '',
      birthName: '',
      dob: '',
      pob: '',
      gender: '',
      phonetic: false,
      history: false,
      
      // Address
      street: '',
      houseNumber: '',
      zip: '',
      city: '',
      part: '', // Teilwohnung
      
      // Document
      docType: '',
      docNumber: '',
      authority: ''
  });

  const updateForm = (key: string, value: any) => {
      setFormData(prev => ({ ...prev, [key]: value }));
  };

  const renderSearchForm = () => (
      <div className="grid grid-cols-12 gap-x-6 gap-y-4 animate-in slide-in-from-bottom-2 duration-300">
          
          {/* Person Data Section */}
          <div className="col-span-12 mb-2">
              <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 pb-2 mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-green-600">person</span> Personendaten
              </h3>
          </div>

          <div className="col-span-12 md:col-span-4">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname</label>
              <input 
                autoFocus
                placeholder="Mustermann" 
                className="w-full text-base font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-green-500/20 focus:border-green-500" 
                value={formData.lastName} 
                onChange={e => updateForm('lastName', e.target.value)} 
              />
          </div>
          <div className="col-span-12 md:col-span-4">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
              <input 
                placeholder="Max" 
                className="w-full text-base font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-green-500/20 focus:border-green-500" 
                value={formData.firstName} 
                onChange={e => updateForm('firstName', e.target.value)} 
              />
          </div>
          <div className="col-span-12 md:col-span-4">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsname</label>
              <input 
                placeholder="Optional" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.birthName} 
                onChange={e => updateForm('birthName', e.target.value)} 
              />
          </div>
          
          <div className="col-span-6 md:col-span-3">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
              <input 
                type="date" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.dob} 
                onChange={e => updateForm('dob', e.target.value)} 
              />
          </div>
          
          <div className="col-span-6 md:col-span-3">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geschlecht</label>
              <select 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.gender} 
                onChange={e => updateForm('gender', e.target.value)}
              >
                  <option value="">Alle</option>
                  <option value="M">Männlich</option>
                  <option value="W">Weiblich</option>
                  <option value="D">Divers</option>
                  <option value="X">Unbestimmt</option>
              </select>
          </div>

          <div className="col-span-12 md:col-span-6">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsort</label>
              <input 
                placeholder="Stadt / Gemeinde" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.pob} 
                onChange={e => updateForm('pob', e.target.value)} 
              />
          </div>

          {/* Address Data Section */}
          <div className="col-span-12 mt-4 mb-2">
              <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 pb-2 mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-orange-600">home_pin</span> Anschrift
              </h3>
          </div>

          <div className="col-span-8 md:col-span-6">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Straße</label>
              <input 
                placeholder="Straßenname" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.street} 
                onChange={e => updateForm('street', e.target.value)} 
              />
          </div>
          <div className="col-span-4 md:col-span-2">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nr.</label>
              <input 
                placeholder="" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.houseNumber} 
                onChange={e => updateForm('houseNumber', e.target.value)} 
              />
          </div>

          <div className="col-span-4 md:col-span-2">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">PLZ</label>
              <input 
                placeholder="12345" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.zip} 
                onChange={e => updateForm('zip', e.target.value)} 
              />
          </div>
          <div className="col-span-8 md:col-span-2">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ort</label>
              <input 
                placeholder="Stadt" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.city} 
                onChange={e => updateForm('city', e.target.value)} 
              />
          </div>

          <div className="col-span-12 md:col-span-6">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Wohnungsgeber / Zusatz (Optional)</label>
              <input 
                placeholder="z.B. c/o Müller oder App. 12" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.part} 
                onChange={e => updateForm('part', e.target.value)} 
              />
          </div>

          <div className="col-span-12 pt-6 border-t border-gray-100 dark:border-gray-800 flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="rounded text-green-600 focus:ring-green-500 border-gray-300" checked={formData.phonetic} onChange={e => updateForm('phonetic', e.target.checked)} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-green-600 transition-colors">Phonetische Suche</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="rounded text-green-600 focus:ring-green-500 border-gray-300" checked={formData.history} onChange={e => updateForm('history', e.target.checked)} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-green-600 transition-colors">Historische Daten einbeziehen</span>
              </label>
          </div>
      </div>
  );

  const renderDocumentForm = () => (
      <div className="grid grid-cols-12 gap-6 animate-in slide-in-from-bottom-2 duration-300">
          <div className="col-span-12 md:col-span-6">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Dokumentenart</label>
              <select 
                className="w-full text-sm font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-green-500/20 focus:border-green-500" 
                value={formData.docType} 
                onChange={e => updateForm('docType', e.target.value)}
              >
                  <option value="">Bitte wählen...</option>
                  <option value="PA">Personalausweis (PA)</option>
                  <option value="RP">Reisepass (RP)</option>
                  <option value="KRP">Kinderreisepass</option>
                  <option value="VA">Vorläufiger Ausweis</option>
              </select>
          </div>
          <div className="col-span-12 md:col-span-6">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Seriennummer</label>
              <input 
                autoFocus
                placeholder="z.B. L8273..." 
                className="w-full text-base font-mono font-bold uppercase border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-green-500/20 focus:border-green-500" 
                value={formData.docNumber} 
                onChange={e => updateForm('docNumber', e.target.value)} 
              />
          </div>
          <div className="col-span-12">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ausstellende Behörde (Optional)</label>
              <input 
                placeholder="Stadt / Gemeinde" 
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" 
                value={formData.authority} 
                onChange={e => updateForm('authority', e.target.value)} 
              />
          </div>
      </div>
  );

  return (
    <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <div className="max-w-5xl mx-auto">
                
                {/* Header */}
                <div className="mb-8 flex items-center gap-4">
                    <div className="size-12 bg-green-600 rounded-xl shadow-lg shadow-green-600/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-2xl">person_pin</span>
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-none">EMA</h2>
                        <p className="text-sm text-gray-500 mt-1">Einwohnermeldeamtsanfrage (EWOIS / MESO)</p>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    
                    {/* Main Content Card */}
                    <div className="col-span-12 lg:col-span-8">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden min-h-[500px] flex flex-col">
                            
                            {/* Mode Tabs */}
                            <div className="flex border-b border-gray-100 dark:border-gray-800 p-2 gap-2 bg-gray-50/50 dark:bg-gray-800/50">
                                <button 
                                    onClick={() => setActiveMode('SEARCH')}
                                    className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                                        activeMode === 'SEARCH' 
                                        ? 'bg-white dark:bg-gray-700 text-green-600 shadow-sm ring-1 ring-black/5' 
                                        : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-lg">person_search</span> Person & Anschrift
                                </button>
                                <button 
                                    onClick={() => setActiveMode('DOCUMENT')}
                                    className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                                        activeMode === 'DOCUMENT' 
                                        ? 'bg-white dark:bg-gray-700 text-slate-600 shadow-sm ring-1 ring-black/5' 
                                        : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-lg">badge</span> Dokument
                                </button>
                            </div>

                            {/* Form Area */}
                            <div className="p-8 flex-1">
                                {activeMode === 'SEARCH' && renderSearchForm()}
                                {activeMode === 'DOCUMENT' && renderDocumentForm()}
                            </div>

                            {/* Footer Actions */}
                            <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-gray-50/30 dark:bg-gray-900/30">
                                <button 
                                    onClick={() => setFormData({ lastName: '', firstName: '', birthName: '', dob: '', pob: '', gender: '', phonetic: false, history: false, street: '', houseNumber: '', zip: '', city: '', part: '', docType: '', docNumber: '', authority: '' })}
                                    className="px-6 py-3 text-gray-500 font-bold text-xs hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                                >
                                    ZURÜCKSETZEN
                                </button>
                                <button className="px-8 py-3 bg-green-600 text-white font-bold text-sm rounded-xl shadow-lg hover:bg-green-700 transition-all flex items-center gap-2">
                                    <span className="material-symbols-outlined text-xl">search</span>
                                    ABFRAGE SENDEN
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Info Panel */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        {/* Info Box */}
                        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                            <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest mb-4">Hinweise zur Suche</h3>
                            <ul className="space-y-3 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                                <li className="flex gap-2">
                                    <span className="material-symbols-outlined text-sm text-green-500">check_circle</span>
                                    <span>Die Abfrage erfolgt bundesweit über das XMeld-Verfahren.</span>
                                </li>
                                <li className="flex gap-2">
                                    <span className="material-symbols-outlined text-sm text-green-500">check_circle</span>
                                    <span>Bei <strong>phonetischer Suche</strong> werden auch ähnliche Schreibweisen berücksichtigt (z.B. Meier / Maier).</span>
                                </li>
                                <li className="flex gap-2">
                                    <span className="material-symbols-outlined text-sm text-green-500">check_circle</span>
                                    <span>Verwenden Sie das "%" Zeichen als Wildcard für unbekannte Namensteile.</span>
                                </li>
                            </ul>
                        </div>

                        {/* Recent Queries Mock */}
                        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 opacity-60 hover:opacity-100 transition-opacity">
                            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Letzte EMA-Anfragen</h3>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                                    <span className="font-bold">Müller, Hans</span>
                                    <span className="text-gray-400">10:42 Uhr</span>
                                </div>
                                <div className="flex items-center justify-between text-xs p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                                    <span className="font-bold">Königsallee 1</span>
                                    <span className="text-gray-400">09:15 Uhr</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
  );
};