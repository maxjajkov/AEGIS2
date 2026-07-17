
import React, { useState, useRef, useEffect } from 'react';
import { Case, DetailViewMode, Event, Location } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';
import { LocationInputWithSearch } from '../shared/LocationInputWithSearch';
import { DELICT_CATALOG, DelictEntry } from '../../data/delictCatalog';
import { DelictCatalogModal } from '../shared/DelictCatalogModal';
import { MiniMap } from '../shared/MiniMap';
import { findLocationByAddress } from '../../data/locationRegistry';
import { DateTimeInput } from '../shared/DateTimeInput';

interface CaseProofProps {
  data: Case;
  onChange: (updatedCase: Case) => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

export const CaseProof: React.FC<CaseProofProps> = ({ data, onChange, onAnalyze }) => {
    const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
    const [isCatalogOpen, setIsCatalogOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<DelictEntry[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [delictError, setDelictError] = useState(false);
    
    // Derive showRange from data presence to persist across tab switches
    const showRange = !!data.eventDateTo;
    
    const wrapperRef = useRef<HTMLDivElement>(null);

    const fullAddress = data.location 
        ? `${data.location.street || ''} ${data.location.houseNumber || ''}, ${data.location.zip || ''} ${data.location.city || ''}`.trim().replace(/^,/, '').replace(/,$/, '').replace(/\s+,/, ',')
        : "";

    const resolvedLoc = findLocationByAddress(fullAddress);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
          if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
            setShowSuggestions(false);
          }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const syncLeadEvent = (updatedCase: Case) => {
        if (!updatedCase.events) return updatedCase;
        
        const leadIdx = updatedCase.events.findIndex(e => e.isLeadEvent);
        if (leadIdx === -1) return updatedCase;

        const leadEvent = { ...updatedCase.events[leadIdx] };
        
        leadEvent.location = updatedCase.location 
            ? `${updatedCase.location.street || ''} ${updatedCase.location.houseNumber || ''}, ${updatedCase.location.zip || ''} ${updatedCase.location.city || ''}`.trim()
            : "";
        
        const [fromDate, fromTime] = (updatedCase.eventDateFrom || 'T').split('T');
        const [toDate, toTime] = (updatedCase.eventDateTo || 'T').split('T');
        
        leadEvent.date = fromDate;
        leadEvent.time = fromTime;
        leadEvent.endDate = toDate;
        leadEvent.endTime = toTime;
        
        leadEvent.title = updatedCase.delict;
        leadEvent.delictCode = updatedCase.delictCode;

        const newEvents = [...updatedCase.events];
        newEvents[leadIdx] = leadEvent;
        
        return { ...updatedCase, events: newEvents };
    };

    const updateField = (field: keyof Case, value: any) => {
        const updated = { ...data, [field]: value };
        onChange(syncLeadEvent(updated));
    };

    const handleLocationUpdate = (locString: string, locationId?: string, newLocation?: Location) => {
        const updatedCase = { ...data };
        if (newLocation) {
            updatedCase.locations = [...(updatedCase.locations || []), newLocation];
        }

        let street = locString;
        let houseNumber = '';
        let zip = '';
        let city = '';

        if (newLocation) {
            street = newLocation.street || locString;
            houseNumber = newLocation.houseNumber || '';
            zip = newLocation.zip || '';
            city = newLocation.city || '';
        } else if (locationId) {
            const existing = updatedCase.locations?.find(l => l.id === locationId);
            if (existing) {
                street = existing.street || existing.name;
                houseNumber = existing.houseNumber || '';
                zip = existing.zip || '';
                city = existing.city || '';
            }
        }

        updatedCase.location = { street, houseNumber, zip, city };
        onChange(syncLeadEvent(updatedCase));
    };

    const handleDelictChange = (value: string) => {
        updateField('delict', value);
        setDelictError(false);
        if (value.length > 0) {
            const matches = DELICT_CATALOG.filter(item => 
                item.name.toLowerCase().includes(value.toLowerCase()) || 
                item.code.toLowerCase().includes(value.toLowerCase())
            );
            setSuggestions(matches);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleDelictSelect = (entry: DelictEntry) => {
        let updatedCase = { 
            ...data, 
            delict: entry.name, 
            delictCode: entry.code, 
            delictIcon: entry.icon 
        };

        const hasLead = (updatedCase.events || []).some(e => e.isLeadEvent);

        if (!hasLead && entry.name !== "Neuer Vorgang") {
            let eventType: 'Straftat' | 'Maßnahme' | 'Verkehrsunfall' | 'Allgemeines Ereignis' | 'Ordnungswidrigkeit' = 'Allgemeines Ereignis';
            if (entry.type === 'crime') eventType = 'Straftat';
            if (entry.type === 'measure') eventType = 'Maßnahme';

            const [fromDate, fromTime] = (updatedCase.eventDateFrom || 'T').split('T');

            const newEvent: Event = {
                id: Date.now().toString(),
                type: eventType as any,
                title: entry.name,
                delictCode: entry.code,
                date: fromDate || new Date().toISOString().split('T')[0],
                time: fromTime || new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
                description: `Leitereignis erstellt für: ${entry.name}`,
                location: fullAddress,
                isLeadEvent: true
            };
            
            updatedCase.events = [...(updatedCase.events || []), newEvent];
        }

        onChange(syncLeadEvent(updatedCase));
        setShowSuggestions(false);
        setIsCatalogOpen(false);
        setDelictError(false);
    };

    const handleDelictBlur = () => {
        setTimeout(() => {
             const inputVal = data.delict.trim().toLowerCase();
             const match = DELICT_CATALOG.find(entry => 
                 entry.name.toLowerCase() === inputVal || 
                 entry.code.toLowerCase() === inputVal
             );
             
             if (match) {
                 const updated = { 
                     ...data, 
                     delict: match.name, 
                     delictCode: match.code, 
                     delictIcon: match.icon 
                 };
                 onChange(syncLeadEvent(updated));
                 setDelictError(false);
             } else if (inputVal !== "") {
                 setDelictError(true);
                 onChange({ ...data, delictCode: '', delictIcon: 'error' });
             }
             setShowSuggestions(false);
        }, 200);
    };

    const handleDateTimeChange = (field: 'eventDateFrom' | 'eventDateTo', type: 'date' | 'time', value: string) => {
        const currentFull = data[field] || '';
        let [curDate, curTime] = currentFull.split('T');
        if (!curDate) curDate = new Date().toISOString().split('T')[0];
        if (!curTime) curTime = '00:00';

        let newDate = curDate;
        let newTime = curTime;

        if (type === 'date') newDate = value;
        if (type === 'time') newTime = value;

        const updated = { ...data, [field]: `${newDate}T${newTime}` };
        onChange(syncLeadEvent(updated));
    };

    const toggleRange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const isChecked = e.target.checked;
        if (!isChecked) {
            updateField('eventDateTo', '');
        } else if (!data.eventDateTo) {
            const from = data.eventDateFrom || new Date().toISOString();
            updateField('eventDateTo', from);
        }
    };

    const renderContent = () => {
        if (viewMode === 'document') {
            return <DocumentView entity={data} type="Vorgang" connections={data.connections} availablePeople={data.people} availableItems={data.items} availableInstitutions={data.institutions} />;
        }
        if (viewMode === 'graph') {
            return <NetworkGraph currentEntity={data} connections={data.connections || []} availablePeople={data.people || []} availableItems={data.items || []} availableInstitutions={data.institutions || []} />;
        }

        const [fromDate, fromTime] = (data.eventDateFrom || '').split('T');
        const [toDate, toTime] = (data.eventDateTo || '').split('T');

        return (
            <div className="space-y-6 animate-in fade-in duration-300">
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Hauptinformationen</h2>
                        <span className="material-symbols-outlined text-gray-400">expand_more</span>
                    </div>
                    <div className="p-6 grid grid-cols-12 gap-6">
                        <div className="col-span-12 md:col-span-7 space-y-4">
                            <div className="relative">
                                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">Delikt / Anlass <span className="text-red-500">*</span></label>
                                <div className="flex gap-3 relative" ref={wrapperRef}>
                                    <div className="relative flex-1">
                                        <input className={`w-full border rounded-lg text-sm focus:ring-primary focus:border-primary pr-10 transition-colors ${delictError ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200' : 'border-gray-200 dark:border-gray-700 dark:bg-gray-800'}`} type="text" value={data.delict} onChange={(e) => handleDelictChange(e.target.value)} onBlur={handleDelictBlur} onFocus={() => { if(data.delict) setShowSuggestions(true); }} placeholder="Delikt oder Code eingeben..." autoComplete="off" />
                                        <button 
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => setIsCatalogOpen(true)} 
                                            className="absolute right-2 top-1.5 p-1 text-gray-400 hover:text-primary transition-colors rounded hover:bg-gray-100 dark:hover:bg-gray-700" 
                                            title="Katalog öffnen"
                                        >
                                            <span className="material-symbols-outlined text-xl">menu_book</span>
                                        </button>
                                        {showSuggestions && suggestions.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto custom-scrollbar">
                                                {suggestions.map((item) => (
                                                    <div key={item.code} onClick={() => handleDelictSelect(item)} className="px-3 py-2 text-sm hover:bg-primary/5 hover:text-primary cursor-pointer flex justify-between items-center group border-b border-gray-50 dark:border-gray-800 last:border-0"><div className="flex items-center gap-2"><span className="material-symbols-outlined text-gray-400 group-hover:text-primary text-lg">{item.icon}</span><span>{item.name}</span></div><span className="font-mono text-xs text-gray-400 group-hover:text-primary bg-gray-100 dark:bg-gray-900 px-1.5 py-0.5 rounded">{item.code}</span></div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="w-24">
                                        <input className="w-full border-gray-200 dark:border-gray-700 bg-gray-100 dark:border-gray-800/50 rounded-lg text-sm font-mono text-center text-gray-500 cursor-not-allowed" type="text" value={data.delictCode || ''} readOnly placeholder="CODE" />
                                    </div>
                                </div>
                                {delictError && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><span className="material-symbols-outlined text-xs">error</span>Bitte wählen Sie einen gültigen Wert aus dem Katalog.</p>}
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Sachverhaltsbeschreibung</label>
                                <textarea className="w-full border-gray-200 dark:border-gray-700 dark:bg-gray-800 rounded-lg text-sm focus:ring-primary focus:border-primary resize-none" rows={11} value={data.description || ''} onChange={(e) => updateField('description', e.target.value)} placeholder="Keine Beschreibung verfügbar."></textarea>
                            </div>
                        </div>
                        
                        <div className="col-span-12 md:col-span-5 space-y-6">
                            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-4">
                                <DateTimeInput 
                                    dateLabel="Ereignisdatum"
                                    timeLabel="Uhrzeit"
                                    dateValue={fromDate || ''}
                                    timeValue={fromTime || ''}
                                    onDateChange={(val) => handleDateTimeChange('eventDateFrom', 'date', val)}
                                    onTimeChange={(val) => handleDateTimeChange('eventDateFrom', 'time', val)}
                                />

                                <label className="flex items-center gap-2 cursor-pointer group w-fit">
                                    <input 
                                        type="checkbox" 
                                        className="rounded border-gray-300 text-primary focus:ring-primary" 
                                        checked={showRange}
                                        onChange={toggleRange}
                                    />
                                    <span className="text-[11px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-tighter group-hover:text-primary transition-colors">Zeitraum festlegen?</span>
                                </label>

                                {showRange && (
                                    <div className="animate-in slide-in-from-top-2 duration-200 pt-2 border-t border-gray-200 dark:border-gray-700">
                                        <DateTimeInput 
                                            dateLabel="Bis Datum (Ende)"
                                            timeLabel="Uhrzeit"
                                            dateValue={toDate || ''}
                                            timeValue={toTime || ''}
                                            onDateChange={(val) => handleDateTimeChange('eventDateTo', 'date', val)}
                                            onTimeChange={(val) => handleDateTimeChange('eventDateTo', 'time', val)}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-1">
                                    <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Priorität</label>
                                    <select className="w-full border-gray-200 dark:border-gray-700 dark:bg-gray-800 rounded-lg text-sm focus:ring-primary focus:border-primary" value={data.priority} onChange={(e) => updateField('priority', e.target.value)}>
                                        <option>Normal</option>
                                        <option>Hoch</option>
                                        <option>Sofort</option>
                                    </select>
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Status</label>
                                    <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-lg border border-blue-100 dark:border-blue-900/30">
                                        <span className="material-symbols-outlined text-sm">edit_note</span>
                                        <span className="text-xs font-bold uppercase tracking-tighter">ERSTAUFNAHME</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Tatort / Ort des Geschehens</h2>
                        </div>
                    </div>
                    <div className="grid grid-cols-12 h-[180px]">
                        <div className="col-span-12 md:col-span-5 p-6 space-y-4">
                            <LocationInputWithSearch 
                                label="Adresse"
                                value={fullAddress}
                                onUpdateEntity={handleLocationUpdate}
                                caseData={data}
                                onUpdateCase={onChange}
                            />
                            {resolvedLoc && resolvedLoc.label && (
                                <div className="animate-in slide-in-from-top-1">
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Objektbezeichnung</label>
                                    <div className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg flex items-center gap-2">
                                        <span className="material-symbols-outlined text-blue-600 text-xs">stars</span>
                                        <span className="text-[10px] font-black text-blue-800 dark:text-blue-300 truncate uppercase">{resolvedLoc.label}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="col-span-12 md:col-span-7 bg-gray-200 dark:bg-gray-800 relative h-full border-l border-gray-100 dark:border-gray-800">
                            {resolvedLoc ? (
                                <MiniMap 
                                    lat={resolvedLoc.lat} 
                                    lng={resolvedLoc.lng} 
                                    label={resolvedLoc.label || resolvedLoc.street} 
                                    interactive={true} 
                                    className="h-full w-full"
                                />
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center p-8">
                                    <span className="material-symbols-outlined text-4xl mb-2 opacity-20">map_off</span>
                                    <p className="text-[10px] font-bold">Keine Geodaten verfügbar</p>
                                </div>
                            )}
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

    return (
        <section className="flex flex-col gap-4">
            <div className="no-print">
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onPrint={() => window.print()} onAnalyze={onAnalyze ? () => onAnalyze('SPELLING') : undefined} />
            </div>
            {renderContent()}
        </section>
    );
};
