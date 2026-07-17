
import React, { useState } from 'react';
import { Fuehrerschein, LicenseData } from './Fuehrerschein';

// MOCK DATA
const MOCK_LICENSE_DATA: LicenseData = {
    lastName: 'Jajkov',
    firstName: 'Max',
    dob: '18.02.2002',
    pob: 'Bonn',
    dateIssue: '14.03.2020',
    dateExpiry: '18.02.2035',
    authority: 'Stadt Bonn',
    licenseNumber: 'B0128399120',
    image: 'https://ui-avatars.com/api/?name=Max+Jajkov&background=0D8ABC&color=fff&size=128',
    signature: 'M. Jajkov',
    serialNumber: 'C00918822',
    classes: [
        { category: 'B', dateIssue: '14.03.2020', dateExpiry: '', restrictions: '' },
        { category: 'AM', dateIssue: '14.03.2020', dateExpiry: '', restrictions: '' },
        { category: 'L', dateIssue: '14.03.2020', dateExpiry: '', restrictions: '' },
    ]
};

const MOCK_FAER_DATA = {
    points: 3,
    status: 'GELB', // GRÜN, GELB, ROT
    probation: true,
    probationEnd: '14.03.2022 (Verlängert bis 14.03.2024)',
    measures: [
        { date: '10.02.2024', type: 'Ahndung', reason: 'Geschwindigkeitsüberschreitung (+31 km/h)', points: 2 },
        { date: '15.11.2023', type: 'Ahndung', reason: 'Handy am Steuer', points: 1 },
        { date: '01.08.2022', type: 'Maßnahme', reason: 'Aufbauseminar (ASF) angeordnet', points: 0 }
    ]
};

type ViewSection = 'SHORT' | 'LICENSE' | 'CLASSES' | 'FAER' | 'HISTORY';

export const ResultZevisLicense: React.FC = () => {
    const [activeSection, setActiveSection] = useState<ViewSection>('SHORT');
    const d = MOCK_LICENSE_DATA;
    const f = MOCK_FAER_DATA;

    const NavButton = ({ id, label, icon }: { id: ViewSection, label: string, icon: string }) => (
        <button
            onClick={() => setActiveSection(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-lg transition-all ${
                activeSection === id 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 border border-transparent hover:border-gray-200'
            }`}
        >
            <span className="material-symbols-outlined text-lg">{icon}</span>
            {label}
        </button>
    );

    // Fix: Made children optional to resolve Property 'children' is missing error
    const ModernInfoCard = ({ title, icon, children, className="" }: { title: string, icon: string, children?: React.ReactNode, className?: string }) => (
        <div className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden ${className}`}>
            <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400">{icon}</span>
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">{title}</h3>
            </div>
            <div className="p-5">
                {children}
            </div>
        </div>
    );

    const KeyValueRow = ({ label, value }: { label: string, value: string }) => (
        <div className="flex justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
            <span className="text-xs font-bold text-gray-500 uppercase">{label}</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white text-right">{value}</span>
        </div>
    );

    return (
        <div className="flex-1 bg-[#f4f6f8] dark:bg-black/20 overflow-hidden flex flex-col">
            
            {/* Header / Context */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-8 py-4 shrink-0 shadow-sm z-10">
                <div className="flex justify-between items-center max-w-7xl mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="size-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                            <span className="material-symbols-outlined text-2xl">badge</span>
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-black text-gray-900 dark:text-white font-mono tracking-tight">{d.licenseNumber}</h1>
                                <span className="px-2 py-0.5 bg-green-100 text-green-800 text-[10px] font-bold rounded uppercase border border-green-200">Gültig</span>
                            </div>
                            <p className="text-xs text-gray-500 font-medium">ZFER / FAER Auskunft</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">person</span>
                            {d.lastName}, {d.firstName} ({d.dob})
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Layout */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8 relative">
                    
                    {/* Content Column */}
                    <div className="col-span-12 lg:col-span-9 space-y-6">
                        
                        {activeSection === 'SHORT' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-6">
                                {/* Top Stats */}
                                <div className="grid grid-cols-3 gap-6">
                                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden group">
                                        <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <span className="material-symbols-outlined text-6xl">school</span>
                                        </div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Probezeit</p>
                                        {f.probation ? (
                                            <>
                                                <div className="flex items-center gap-2 text-orange-600 font-bold mb-1">
                                                    <span className="material-symbols-outlined text-lg">warning</span>
                                                    AKTIV
                                                </div>
                                                <p className="text-[10px] text-gray-500">Bis: {f.probationEnd}</p>
                                            </>
                                        ) : (
                                            <div className="flex items-center gap-2 text-green-600 font-bold">
                                                <span className="material-symbols-outlined text-lg">check_circle</span>
                                                BEENDET
                                            </div>
                                        )}
                                    </div>

                                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden group">
                                        <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <span className="material-symbols-outlined text-6xl">gavel</span>
                                        </div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Punkte (FAER)</p>
                                        <div className={`flex items-center gap-2 font-black text-2xl ${f.points > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                                            {f.points}
                                        </div>
                                        <p className="text-[10px] text-gray-500">Stand: Heute</p>
                                    </div>

                                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden group">
                                        <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <span className="material-symbols-outlined text-6xl">block</span>
                                        </div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Maßnahmen</p>
                                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-bold">
                                            <span className="material-symbols-outlined text-lg">history</span>
                                            {f.measures.length} Einträge
                                        </div>
                                        <p className="text-[10px] text-gray-500">Letzte: {f.measures[0]?.date}</p>
                                    </div>
                                </div>

                                {/* Active Classes Bar */}
                                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-bold text-gray-500 uppercase">Erteilte Klassen:</span>
                                        <div className="flex gap-2">
                                            {d.classes.map(c => (
                                                <span key={c.category} className="size-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 flex items-center justify-center font-black text-blue-700 dark:text-blue-300 text-sm shadow-sm">
                                                    {c.category}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Document View */}
                                <div className="mt-8">
                                    <div className="flex items-center gap-2 mb-4 px-1">
                                        <span className="material-symbols-outlined text-gray-400">badge</span>
                                        <h3 className="text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Dokumentenvorschau: EU-Kartenführerschein</h3>
                                    </div>
                                    <Fuehrerschein data={d} />
                                </div>
                            </div>
                        )}

                        {activeSection === 'FAER' && (
                            <div className="animate-in slide-in-from-right-2 duration-300 space-y-6">
                                <ModernInfoCard title="Punktekonto & Tilgung" icon="format_list_numbered">
                                    <div className="space-y-4">
                                        {f.measures.map((m, idx) => (
                                            <div key={idx} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-100 dark:hover:border-gray-700">
                                                <div className={`size-10 rounded-full flex items-center justify-center shrink-0 font-bold ${m.points > 0 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>
                                                    {m.points}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between">
                                                        <h4 className="text-sm font-bold text-gray-900 dark:text-white">{m.reason}</h4>
                                                        <span className="text-xs font-mono text-gray-500">{m.date}</span>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1">{m.type}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </ModernInfoCard>
                            </div>
                        )}

                        {/* Placeholder for other sections */}
                        {!['SHORT', 'FAER'].includes(activeSection) && (
                            <div className="flex flex-col items-center justify-center h-96 bg-white dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl text-gray-400">
                                <span className="material-symbols-outlined text-6xl mb-4 opacity-20">construction</span>
                                <h3 className="text-lg font-bold text-gray-600 dark:text-gray-300">In Entwicklung</h3>
                                <p className="text-sm">Die Ansicht "{activeSection}" ist noch nicht implementiert.</p>
                            </div>
                        )}

                    </div>

                    {/* Right Navigation Column (Floating) */}
                    <div className="col-span-12 lg:col-span-3">
                        <div className="sticky top-4 space-y-2">
                            <NavButton id="SHORT" label="Übersicht & Karte" icon="dashboard" />
                            <NavButton id="LICENSE" label="Fahrerlaubnisdaten" icon="description" />
                            <NavButton id="CLASSES" label="Klassen & Auflagen" icon="category" />
                            <div className="h-px bg-gray-200 dark:bg-gray-700 my-2 mx-4"></div>
                            <NavButton id="FAER" label="Maßnahmen / FAER" icon="gavel" />
                            <NavButton id="HISTORY" label="Verlauf" icon="history" />
                            
                            <div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                                <button className="w-full py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white rounded-lg font-bold text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined">print</span>
                                    Auszug drucken
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};
