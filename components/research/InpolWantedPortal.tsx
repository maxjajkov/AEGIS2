
import React, { useState, useEffect } from 'react';
import { WantedPersons } from './wanted/WantedPersons';
import { WantedItems } from './wanted/WantedItems';
import { UnsolvedCases } from './wanted/UnsolvedCases';
import { MissingPersonsRegistry } from './wanted/MissingPersonsRegistry';
import { CreateWantedPerson } from './wanted/CreateWantedPerson';
import { WantedMeasure } from '../../types';

type PortalTab = 'PERSONS' | 'ITEMS' | 'CASES' | 'MISSING';
type ViewMode = 'LIST' | 'CREATE_PERSON';

interface InpolWantedPortalProps {
    initialData?: WantedMeasure; // Data injected from outside
}

// Initial Mock Data moved here
const INITIAL_PERSONS = [
    { id: '1', name: 'Müller, Thomas', dob: '12.04.1985', reason: 'Haftbefehl (Raub)', risk: 'HIGH', image: 'https://ui-avatars.com/api/?name=Thomas+Muller&background=ef4444&color=fff', flags: ['Bewaffnet', 'Gewalttätig'], date: '12.04.2024' },
    { id: '2', name: 'Schmidt, Kevin', dob: '01.02.1999', reason: 'Aufenthaltsermittlung', risk: 'LOW', image: 'https://ui-avatars.com/api/?name=Kevin+Schmidt&background=3b82f6&color=fff', flags: [], date: '10.04.2024' },
    { id: '3', name: 'Kowalski, Jan', dob: '22.11.1978', reason: 'Haftbefehl (BTM)', risk: 'MEDIUM', image: 'https://ui-avatars.com/api/?name=Jan+Kowalski&background=f59e0b&color=fff', flags: ['BTM-Konsument'], date: '08.04.2024' },
    { id: '4', name: 'Unbekannt (Banküberfall)', dob: '-', reason: 'Lichtbildfahndung', risk: 'HIGH', image: 'https://ui-avatars.com/api/?name=Unbekannt&background=000&color=fff', flags: ['Bewaffnet'], date: '14.04.2024' },
    { id: '5', name: 'Al-Sayed, Amir', dob: '19.09.1990', reason: 'Terrorismusverdacht', risk: 'CRITICAL', image: 'https://ui-avatars.com/api/?name=Amir+AlSayed&background=7f1d1d&color=fff', flags: ['Bewaffnet', 'Sprengstoff', 'Extremist'], date: '01.04.2024' }
];

export const InpolWantedPortal: React.FC<InpolWantedPortalProps> = ({ initialData }) => {
    const [activeTab, setActiveTab] = useState<PortalTab>('PERSONS');
    const [viewMode, setViewMode] = useState<ViewMode>('LIST');
    const [personsList, setPersonsList] = useState(INITIAL_PERSONS);

    // Ingest initial data if present
    useEffect(() => {
        if (initialData) {
            // Map WantedMeasure to internal display format
            const newEntry = {
                id: initialData.id,
                name: `${initialData.lastName}, ${initialData.firstName}`,
                dob: initialData.dob ? new Date(initialData.dob).toLocaleDateString('de-DE') : 'Unbekannt',
                reason: initialData.reason,
                risk: initialData.riskLevel === 'Kritisch' ? 'CRITICAL' : initialData.riskLevel === 'Hoch' ? 'HIGH' : 'MEDIUM',
                image: `https://ui-avatars.com/api/?name=${initialData.lastName}+${initialData.firstName}&background=random&color=fff`,
                flags: initialData.flags,
                date: new Date().toLocaleDateString('de-DE')
            };

            setPersonsList(prev => {
                // Avoid duplicates
                if (prev.some(p => p.id === newEntry.id)) return prev;
                return [newEntry, ...prev];
            });
            setActiveTab('PERSONS');
        }
    }, [initialData]);

    // Navigation Handler
    const handleNavigateToCreate = () => {
        setViewMode('CREATE_PERSON');
    };

    const handleBackToList = () => {
        setViewMode('LIST');
    };

    const handleSaveNewPerson = (newPerson: any) => {
        setPersonsList([newPerson, ...personsList]);
        setViewMode('LIST');
    };

    const TabButton = ({ id, label, icon, active }: { id: PortalTab, label: string, icon: string, active: boolean }) => (
        <button 
            onClick={() => { setActiveTab(id); setViewMode('LIST'); }}
            className={`flex items-center gap-2 px-8 py-4 relative group transition-all ${
                active 
                ? 'text-red-700 bg-red-50/50' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
        >
            {active && <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>}
            <span className={`material-symbols-outlined ${active ? 'fill' : ''}`}>{icon}</span>
            <span className="font-bold text-sm uppercase tracking-wider">{label}</span>
        </button>
    );

    return (
        <div className="flex flex-col h-full w-full bg-[#f8fafc] text-slate-900 overflow-hidden font-sans relative">
            
            {/* Header Area */}
            <div className="bg-white border-b border-slate-200 shadow-sm shrink-0 z-20">
                <div className="px-8 py-5 flex justify-between items-end">
                    <div className="flex items-center gap-5">
                        <div className="size-16 bg-white border-2 border-slate-100 shadow-lg rounded-lg flex items-center justify-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-800"></div>
                            <span className="material-symbols-outlined text-4xl text-slate-800">policy</span>
                        </div>
                        <div>
                            {viewMode === 'LIST' ? (
                                <>
                                    <div className="flex items-center gap-3 mb-1">
                                        <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight leading-none">Fahndung</h1>
                                        <span className="px-2 py-0.5 bg-red-100 text-red-700 border border-red-200 text-[10px] font-bold uppercase rounded tracking-wider">
                                            Live-Abgleich
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">Zentraler Bestand • LKA NRW</p>
                                </>
                            ) : (
                                <>
                                     <div className="flex items-center gap-2 mb-1 text-slate-400 text-xs font-bold uppercase tracking-widest">
                                        <button onClick={handleBackToList} className="hover:text-red-600 hover:underline">Fahndung</button> 
                                        <span>/</span>
                                        <span className="text-red-600">Neue Erfassung</span>
                                     </div>
                                     <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight leading-none">Ausschreibung</h1>
                                </>
                            )}
                        </div>
                    </div>

                    {viewMode === 'LIST' && (
                        <div className="flex gap-8 pb-1">
                            <div className="text-right">
                                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Haftbefehle</span>
                                <span className="text-xl font-black text-slate-800">1.294</span>
                            </div>
                            <div className="w-px h-8 bg-slate-200"></div>
                            <div className="text-right">
                                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sachfahndung</span>
                                <span className="text-xl font-black text-slate-800">42.891</span>
                            </div>
                            <div className="w-px h-8 bg-slate-200"></div>
                            <div className="text-right">
                                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vermisst</span>
                                <span className="text-xl font-black text-red-600">312</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Navigation - Only show in LIST mode */}
                {viewMode === 'LIST' && (
                    <div className="flex px-8 border-t border-slate-100">
                        <TabButton id="PERSONS" label="Personen" icon="person_search" active={activeTab === 'PERSONS'} />
                        <TabButton id="ITEMS" label="Sachen" icon="manage_search" active={activeTab === 'ITEMS'} />
                        <TabButton id="CASES" label="Ungelöste Fälle" icon="mystery" active={activeTab === 'CASES'} />
                        <TabButton id="MISSING" label="Vermisste & Tote" icon="person_alert" active={activeTab === 'MISSING'} />
                    </div>
                )}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50 relative">
                 {/* Subtle Background Pattern */}
                 <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                 
                 <div className="max-w-[1800px] mx-auto min-h-full relative z-10 p-8">
                    {viewMode === 'CREATE_PERSON' ? (
                        <CreateWantedPerson onBack={handleBackToList} onSave={handleSaveNewPerson} />
                    ) : (
                        <>
                            {activeTab === 'PERSONS' && <WantedPersons persons={personsList} onCreate={handleNavigateToCreate} />}
                            {activeTab === 'ITEMS' && <WantedItems />}
                            {activeTab === 'CASES' && <UnsolvedCases />}
                            {activeTab === 'MISSING' && <MissingPersonsRegistry />}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
