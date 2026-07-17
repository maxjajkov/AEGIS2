import React, { useState } from 'react';

type ZevisCategory = 
    | 'PLATE' 
    | 'OWNER' 
    | 'VIN' 
    | 'LICENSE' 
    | 'BANS' 
    | 'BKR_FQ' 
    | 'TACHO' 
    | 'EUCARIS' 
    | 'RESPER' 
    | 'INT_BKR_FQ';

interface ZevisFormData {
    plate?: string;
    vin?: string;
    firstName?: string;
    lastName?: string;
    dob?: string;
    pob?: string; // Place of Birth
    licenseNumber?: string;
    cardNumber?: string;
    companyName?: string;
    country?: string;
    referenceDate?: string;
}

const COUNTRIES = ['Belgien', 'Dänemark', 'Frankreich', 'Luxemburg', 'Niederlande', 'Österreich', 'Polen', 'Schweiz', 'Tschechien'];

export const ZevisSearch: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ZevisCategory>('PLATE');
  const [formData, setFormData] = useState<ZevisFormData>({ referenceDate: new Date().toISOString().split('T')[0] });

  const updateForm = (key: keyof ZevisFormData, value: string) => {
      setFormData(prev => ({ ...prev, [key]: value }));
  };

  const NavButton = ({ id, label, icon, sub }: { id: ZevisCategory, label: string, icon: string, sub?: string }) => {
      const isActive = activeCategory === id;
      const isEU = ['EUCARIS', 'RESPER', 'INT_BKR_FQ'].includes(id);
      
      return (
          <button 
            onClick={() => setActiveCategory(id)}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${
                isActive 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
              <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                  <span className="material-symbols-outlined text-lg">{icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                      <span className="font-bold text-sm leading-tight">{label}</span>
                      {isEU && !isActive && <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100">EU</span>}
                  </div>
                  {sub && <div className={`text-[10px] truncate ${isActive ? 'text-blue-100' : 'text-gray-400'}`}>{sub}</div>}
              </div>
          </button>
      );
  };

  const renderFormFields = () => {
      switch (activeCategory) {
          case 'PLATE':
              return (
                  <>
                      <div className="col-span-12 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900/30 mb-4 flex items-start gap-3">
                          <span className="material-symbols-outlined text-blue-600 mt-0.5">info</span>
                          <div className="text-xs text-blue-800 dark:text-blue-300">
                              <span className="font-bold block mb-1">ZFZR - Zentrales Fahrzeugregister</span>
                              Abfrage von Fahrzeugdaten und Halterauskünften anhand des Kennzeichens. Beinhaltet auch historische Daten bei Angabe eines Stichtags.
                          </div>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Amtliches Kennzeichen</label>
                          <input autoFocus placeholder="K-XY 123" className="w-full text-lg font-mono font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.plate || ''} onChange={e => updateForm('plate', e.target.value)} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Stichtag (Optional)</label>
                          <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.referenceDate || ''} onChange={e => updateForm('referenceDate', e.target.value)} />
                      </div>
                  </>
              );
          case 'OWNER':
              return (
                  <>
                      <div className="col-span-12 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 mb-4">
                          <span className="text-xs font-bold text-gray-600 dark:text-gray-400 block mb-1 uppercase tracking-wider">Halterauskunft (Invers)</span>
                          <span className="text-xs text-gray-500">Suche nach Fahrzeugen, die auf eine bestimmte Person oder Firma zugelassen sind.</span>
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname / Firmenname</label>
                          <input placeholder="Mustermann" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.lastName || ''} onChange={e => updateForm('lastName', e.target.value)} />
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
                          <input placeholder="Max" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.firstName || ''} onChange={e => updateForm('firstName', e.target.value)} />
                      </div>
                      <div className="col-span-4">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
                          <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.dob || ''} onChange={e => updateForm('dob', e.target.value)} />
                      </div>
                      <div className="col-span-8">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Wohnort (Optional)</label>
                          <input placeholder="Stadt" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.pob || ''} onChange={e => updateForm('pob', e.target.value)} />
                      </div>
                  </>
              );
          case 'VIN':
              return (
                  <>
                      <div className="col-span-12">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Fahrzeug-Identifizierungsnummer (FIN / VIN)</label>
                          <input placeholder="WBA..." className="w-full text-lg font-mono font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 uppercase" value={formData.vin || ''} onChange={e => updateForm('vin', e.target.value)} />
                          <p className="text-[10px] text-gray-400 mt-2">Suche im ZFZR über die 17-stellige Identifikationsnummer.</p>
                      </div>
                  </>
              );
          case 'LICENSE':
          case 'BANS':
              return (
                  <>
                      <div className="col-span-12 p-4 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-100 dark:border-orange-900/30 mb-4 flex items-start gap-3">
                          <span className="material-symbols-outlined text-orange-600 mt-0.5">warning</span>
                          <div className="text-xs text-orange-800 dark:text-orange-300">
                              <span className="font-bold block mb-1">ZFER / FAER - Fahrerlaubnisregister</span>
                              Abfrage von Fahrerlaubnisdaten, Punkten und Sperren.
                          </div>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Führerscheinnummer (Optional)</label>
                          <input placeholder="Lern-Nr. oder Dokumentennr." className="w-full text-sm font-mono border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.licenseNumber || ''} onChange={e => updateForm('licenseNumber', e.target.value)} />
                      </div>
                      <div className="col-span-12 h-px bg-gray-100 dark:bg-gray-800 my-2"></div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname</label>
                          <input placeholder="Mustermann" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.lastName || ''} onChange={e => updateForm('lastName', e.target.value)} />
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
                          <input placeholder="Max" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.firstName || ''} onChange={e => updateForm('firstName', e.target.value)} />
                      </div>
                      <div className="col-span-4">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
                          <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.dob || ''} onChange={e => updateForm('dob', e.target.value)} />
                      </div>
                      <div className="col-span-8">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsort</label>
                          <input placeholder="Ort" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.pob || ''} onChange={e => updateForm('pob', e.target.value)} />
                      </div>
                  </>
              );
          case 'BKR_FQ':
          case 'INT_BKR_FQ':
              return (
                  <>
                      <div className="col-span-12 p-4 bg-teal-50 dark:bg-teal-900/10 rounded-lg border border-teal-100 dark:border-teal-900/30 mb-4">
                          <span className="text-xs font-bold text-teal-800 dark:text-teal-400 block mb-1 uppercase tracking-wider">
                              {activeCategory === 'INT_BKR_FQ' ? 'Internationales ' : 'Nationales '} Berufskraftfahrer-Qualifikations-Register (BKrFQR)
                          </span>
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname</label>
                          <input className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.lastName || ''} onChange={e => updateForm('lastName', e.target.value)} />
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
                          <input className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.firstName || ''} onChange={e => updateForm('firstName', e.target.value)} />
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
                          <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.dob || ''} onChange={e => updateForm('dob', e.target.value)} />
                      </div>
                      {activeCategory === 'INT_BKR_FQ' && (
                          <div className="col-span-6">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ausstellungsstaat</label>
                              <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.country || ''} onChange={e => updateForm('country', e.target.value)}>
                                  <option value="">Bitte wählen...</option>
                                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                          </div>
                      )}
                  </>
              );
          case 'TACHO':
              return (
                  <>
                      <div className="col-span-12 p-4 bg-slate-50 dark:bg-slate-900/10 rounded-lg border border-slate-200 dark:border-slate-800 mb-4">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1 uppercase tracking-wider">
                              Zentrales Kontrollgerätkartenregister (ZK)
                          </span>
                          <span className="text-xs text-gray-500">Suche nach Fahrer-, Werkstatt- oder Unternehmerkarten.</span>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Kartennummer</label>
                          <input placeholder="D-..." className="w-full text-sm font-mono border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.cardNumber || ''} onChange={e => updateForm('cardNumber', e.target.value)} />
                      </div>
                      <div className="col-span-12 h-px bg-gray-100 dark:bg-gray-800 my-2"></div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Name / Firma</label>
                          <input className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.lastName || ''} onChange={e => updateForm('lastName', e.target.value)} />
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname (bei Fahrern)</label>
                          <input className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.firstName || ''} onChange={e => updateForm('firstName', e.target.value)} />
                      </div>
                  </>
              );
          case 'EUCARIS':
              return (
                  <>
                      <div className="col-span-12 p-4 bg-indigo-50 dark:bg-indigo-900/10 rounded-lg border border-indigo-100 dark:border-indigo-900/30 mb-4 flex items-start gap-3">
                          <span className="material-symbols-outlined text-indigo-600 mt-0.5">language</span>
                          <div className="text-xs text-indigo-800 dark:text-indigo-300">
                              <span className="font-bold block mb-1">EUCARIS - European Car and Driving License Information System</span>
                              Grenzüberschreitender Halter- und Fahrzeugdatenaustausch.
                          </div>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Abfrageland <span className="text-red-500">*</span></label>
                          <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 font-bold" value={formData.country || ''} onChange={e => updateForm('country', e.target.value)}>
                              <option value="">Bitte Land wählen...</option>
                              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ausländisches Kennzeichen</label>
                          <input placeholder="" className="w-full text-lg font-mono font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 uppercase" value={formData.plate || ''} onChange={e => updateForm('plate', e.target.value)} />
                      </div>
                      <div className="col-span-12">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Alternativ: FIN / VIN</label>
                          <input placeholder="" className="w-full text-sm font-mono border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 uppercase" value={formData.vin || ''} onChange={e => updateForm('vin', e.target.value)} />
                      </div>
                  </>
              );
          case 'RESPER':
              return (
                  <>
                      <div className="col-span-12 p-4 bg-indigo-50 dark:bg-indigo-900/10 rounded-lg border border-indigo-100 dark:border-indigo-900/30 mb-4 flex items-start gap-3">
                          <span className="material-symbols-outlined text-indigo-600 mt-0.5">public</span>
                          <div className="text-xs text-indigo-800 dark:text-indigo-300">
                              <span className="font-bold block mb-1">RESPER - Réseau Permis de Conduire</span>
                              EU-weites Führerscheinnetzwerk zur Überprüfung von Fahrerlaubnissen.
                          </div>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ausstellungsland <span className="text-red-500">*</span></label>
                          <select className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 font-bold" value={formData.country || ''} onChange={e => updateForm('country', e.target.value)}>
                              <option value="">Bitte Land wählen...</option>
                              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Führerscheinnummer</label>
                          <input placeholder="" className="w-full text-sm font-mono border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.licenseNumber || ''} onChange={e => updateForm('licenseNumber', e.target.value)} />
                      </div>
                      <div className="col-span-12 h-px bg-gray-100 dark:bg-gray-800 my-2"></div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname</label>
                          <input placeholder="" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.lastName || ''} onChange={e => updateForm('lastName', e.target.value)} />
                      </div>
                      <div className="col-span-6">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
                          <input placeholder="" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.firstName || ''} onChange={e => updateForm('firstName', e.target.value)} />
                      </div>
                      <div className="col-span-4">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
                          <input type="date" className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800" value={formData.dob || ''} onChange={e => updateForm('dob', e.target.value)} />
                      </div>
                  </>
              );
          default:
              return null;
      }
  };

  return (
    <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8 flex items-center gap-3">
                    <div className="size-10 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                        <span className="material-symbols-outlined text-gray-700 dark:text-gray-300">commute</span>
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-none">ZEVIS</h2>
                        <p className="text-sm text-gray-500">Zentrales Verkehrsinformationssystem & EU-Register</p>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    
                    {/* Sidebar Navigation */}
                    <div className="col-span-12 lg:col-span-4">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <div className="p-2 space-y-1">
                                <NavButton id="PLATE" label="Kennzeichen" icon="directions_car" sub="Fahrzeughalterdaten (ZFZR)" />
                                <NavButton id="OWNER" label="Halter" icon="person_search" sub="Inverssuche Fahrzeuge" />
                                <NavButton id="VIN" label="FIN / VIN" icon="pin" sub="Fahrzeugidentnummer" />
                                <NavButton id="LICENSE" label="Führerschein" icon="badge" sub="Fahrerlaubnis (ZFER)" />
                                <NavButton id="BANS" label="Maßnahmen" icon="block" sub="Fahrerlaubnissperren (FAER)" />
                                <div className="h-px bg-gray-100 dark:bg-gray-800 my-2 mx-4"></div>
                                <NavButton id="BKR_FQ" label="BKrFQ" icon="school" sub="Berufskraftfahrer (National)" />
                                <NavButton id="TACHO" label="Fahrtenschreiber" icon="speed" sub="Tachographenkarten (ZK)" />
                                <div className="h-px bg-gray-100 dark:bg-gray-800 my-2 mx-4"></div>
                                <NavButton id="EUCARIS" label="EUCARIS" icon="euro" sub="EU-Fahrzeugdaten" />
                                <NavButton id="RESPER" label="RESPER" icon="public" sub="EU-Führerscheine" />
                                <NavButton id="INT_BKR_FQ" label="Int. BKrFQ" icon="language" sub="Berufskraftfahrer (International)" />
                            </div>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="col-span-12 lg:col-span-8">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 min-h-[500px] flex flex-col">
                            
                            <div className="grid grid-cols-12 gap-6 mb-8">
                                {renderFormFields()}
                            </div>

                            <div className="mt-auto flex justify-end gap-3 pt-6 border-t border-gray-100 dark:border-gray-800">
                                <button 
                                    className="px-6 py-3 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold text-sm rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    onClick={() => setFormData({ referenceDate: new Date().toISOString().split('T')[0] })}
                                >
                                    ZURÜCKSETZEN
                                </button>
                                <button className="px-8 py-3 bg-primary text-white font-bold text-sm rounded-xl shadow-lg hover:bg-primary/90 transition-all flex items-center gap-2">
                                    <span className="material-symbols-outlined text-lg">search</span>
                                    ABFRAGE STARTEN
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
  );
};