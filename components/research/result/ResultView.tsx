
import React, { useState, useEffect } from 'react';
import { ResultSidebar, ResultObject } from './ResultSidebar';
import { ResultOverview } from './ResultOverview';
import { ResultZevisCar } from './ResultZevisCar';
import { ResultZevisLicense } from './ResultZevisLicense';

interface ResultViewProps {
    hasLoaded?: boolean;
    onLoaded?: () => void;
}

// Mock Data - Updated with Warrant (Haftbefehl) & Warnings and all systems
const MOCK_OBJECTS: ResultObject[] = [
    {
        id: 'obj-1',
        type: 'PERSON',
        title: 'Jajkov, Max',
        sub: '18.02.2002 • Bonn',
        status: 'HIT', 
        systems: [
            {
                id: 'AEGIS', label: 'AEGIS', icon: 'shield', status: 'HIT',
                subSystems: [
                    { id: 'vorg', label: 'Vorgänge (14)', status: 'HIT' },
                    { id: 'ed', label: 'ED-Behandlung', status: 'HIT' }
                ]
            },
            {
                id: 'INPOL', label: 'INPOL', icon: 'local_police', status: 'HIT',
                subSystems: [
                    { id: 'hb', label: 'Haftbefehl', status: 'HIT' },
                    { id: 'phw', label: 'Gefahrenhinweise', status: 'HIT' }
                ]
            },
            {
                id: 'ZEVIS', label: 'ZEVIS', icon: 'commute', status: 'HIT',
                subSystems: [
                    { id: 'veh', label: 'Fahrzeuge', status: 'HIT' }, 
                    { id: 'lic', label: 'Fahrerlaubnis', status: 'HIT' }
                ]
            },
            {
                id: 'EMA', label: 'EMA', icon: 'person_pin', status: 'HIT',
                subSystems: [
                    { id: 'addr', label: 'Anschrift', status: 'HIT' }, 
                    { id: 'doc', label: 'Dokumente', status: 'HIT' }
                ]
            },
            { id: 'AZR', label: 'AZR', icon: 'public', status: 'NO_HIT', subSystems: [] },
            { id: 'SIS', label: 'SIS', icon: 'language', status: 'NO_HIT', subSystems: [] },
            { id: 'NWR', label: 'NWR', icon: 'security', status: 'NO_HIT', subSystems: [] }
        ]
    }
];

export const ResultView: React.FC<ResultViewProps> = ({ hasLoaded, onLoaded }) => {
    const [isLoading, setIsLoading] = useState(!hasLoaded);
    const [loadingStep, setLoadingStep] = useState(0);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedSubId, setSelectedSubId] = useState<string | null>(null);

    const steps = [
        'Initialisiere Verbindung zu Zentralregistern...',
        'Authentifizierung Gateway...',
        'Abfrage EMA (Einwohnermeldeamt)...',
        'Abfrage ZEVIS (Kraftfahrt-Bundesamt)...',
        'Abfrage INPOL (Polizeiliches Auskunftssystem)...',
        'Abfrage SIS (Schengen Information System)...',
        'Daten werden aggregiert...'
    ];

    useEffect(() => {
        if (!hasLoaded) {
            const interval = setInterval(() => {
                setLoadingStep(prev => {
                    if (prev >= steps.length - 1) {
                        clearInterval(interval);
                        finishLoading();
                        return prev;
                    }
                    return prev + 1;
                });
            }, 400);
            return () => clearInterval(interval);
        } else {
            finishLoading(true);
        }
    }, [hasLoaded]);

    const finishLoading = (immediate = false) => {
        const finalize = () => {
            setIsLoading(false);
            if (onLoaded) onLoaded();
            
            // Logic: Auto-select if only 1 object exists
            if (MOCK_OBJECTS.length === 1) {
                setSelectedId(MOCK_OBJECTS[0].id);
            }
        };

        if (immediate) {
            finalize();
        } else {
            setTimeout(finalize, 800);
        }
    };

    if (isLoading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-gray-900">
                <div className="w-full max-w-md p-8 text-center">
                    <div className="relative size-20 mx-auto mb-8">
                        <div className="absolute inset-0 rounded-full border-4 border-gray-100 dark:border-gray-800"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="material-symbols-outlined text-primary text-3xl animate-pulse">search</span>
                        </div>
                    </div>
                    
                    <h2 className="text-xl font-black text-gray-900 dark:text-white mb-2">Führe Abfrage durch</h2>
                    <p className="text-sm text-gray-500 mb-8 min-h-[20px] transition-all duration-300">
                        {steps[loadingStep]}
                    </p>

                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-primary transition-all duration-300 ease-out" 
                            style={{ width: `${((loadingStep + 1) / steps.length) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>
        );
    }

    const GeneralOverview = () => {
        // Collect aggregated stats
        let totalHits = 0;
        MOCK_OBJECTS.forEach(obj => {
            totalHits += obj.systems.filter(s => s.status === 'HIT').length;
        });

        return (
            <div className="flex-1 bg-gray-50/50 dark:bg-black/10 overflow-y-auto custom-scrollbar p-8">
                <div className="max-w-6xl mx-auto space-y-6">
                    <div className="flex items-center justify-between mb-2">
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Gesamtübersicht</h1>
                            <p className="text-gray-500 text-sm">Zusammenfassung aller abgefragten Objekte und deren Registerstatus.</p>
                        </div>
                        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 flex items-center gap-3 shadow-sm">
                            <span className="flex items-center gap-2 text-xs font-bold text-gray-600 dark:text-gray-300">
                                <span className="size-2 rounded-full bg-blue-500"></span> {MOCK_OBJECTS.length} Objekte
                            </span>
                            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700"></div>
                            <span className="flex items-center gap-2 text-xs font-bold text-green-600 dark:text-green-400">
                                <span className="size-2 rounded-full bg-green-500"></span> {totalHits} Treffer
                            </span>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                                <tr>
                                    <th className="px-6 py-4 font-bold text-[10px] text-gray-500 uppercase tracking-widest w-1/4">Objekt</th>
                                    <th className="px-6 py-4 font-bold text-[10px] text-gray-500 uppercase tracking-widest w-1/3">Register-Status</th>
                                    <th className="px-6 py-4 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Kernaussage / Hinweise</th>
                                    <th className="px-6 py-4 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {MOCK_OBJECTS.map((obj) => {
                                    // Analyze hits for summary
                                    const hits = obj.systems.filter(s => s.status === 'HIT');
                                    const hasInpol = hits.some(h => h.id === 'INPOL');
                                    const hasEma = hits.some(h => h.id === 'EMA');
                                    const hasZevis = hits.some(h => h.id === 'ZEVIS');
                                    
                                    // Generate dynamic summary string
                                    let summary = [];
                                    let critical = false;

                                    if (hasInpol) {
                                        summary.push('FAHNDUNG: HAFTBEFEHL');
                                        summary.push('GEWALTBEREIT / PHW');
                                        critical = true;
                                    } else {
                                        if (hasEma) summary.push('Identifiziert');
                                        if (hasZevis && obj.type === 'VEHICLE') summary.push('Halter ermittelt');
                                    }

                                    return (
                                        <tr 
                                            key={obj.id} 
                                            onClick={() => setSelectedId(obj.id)}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors group"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="size-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 border border-gray-200 dark:border-gray-700">
                                                        <span className="material-symbols-outlined text-xl">
                                                            {obj.type === 'PERSON' ? 'person' : 'directions_car'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-900 dark:text-white text-base">
                                                            {obj.title}
                                                        </div>
                                                        <div className="text-xs text-gray-500">{obj.sub}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-2">
                                                    {hits.length > 0 ? hits.map(sys => (
                                                        <span 
                                                            key={sys.id}
                                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                                                                sys.id === 'INPOL' ? 'bg-red-100 text-red-700 border-red-200' : 
                                                                'bg-green-50 text-green-700 border-green-100'
                                                            }`}
                                                        >
                                                            <span className="material-symbols-outlined text-sm">{sys.icon}</span>
                                                            {sys.label}
                                                        </span>
                                                    )) : (
                                                        <span className="text-gray-400 text-xs italic">Keine Treffer</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {summary.length > 0 && (
                                                    <div className="flex flex-col items-start gap-1">
                                                        {critical && (
                                                            <span className="text-[10px] font-bold bg-red-600 text-white px-2 py-0.5 rounded uppercase flex items-center gap-1 animate-pulse">
                                                                <span className="material-symbols-outlined text-sm">warning</span>
                                                                {summary[0]}
                                                            </span>
                                                        )}
                                                        {critical && summary[1] && (
                                                            <span className="text-[10px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded uppercase border border-orange-200">
                                                                {summary[1]}
                                                            </span>
                                                        )}
                                                        {!critical && (
                                                            <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                                                                {summary.join(', ')}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">chevron_right</span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    const renderContent = () => {
        if (!selectedId) return <GeneralOverview />;
        
        const obj = MOCK_OBJECTS.find(o => o.id === selectedId);
        if (!obj) return <div>Nicht gefunden</div>;

        // Specific Subsystem Views (Drill-down)
        if (selectedSubId === 'veh' || selectedSubId === 'zfzr') {
            return <ResultZevisCar />;
        }
        
        if (selectedSubId === 'lic' || selectedSubId === 'zfer' || selectedSubId === 'faer') {
            return <ResultZevisLicense />;
        }

        // Default Object Views
        if (obj.type === 'PERSON') {
            return <ResultOverview />;
        } else if (obj.type === 'VEHICLE') {
            return <ResultZevisCar />;
        } else {
            return (
                <div className="flex-1 bg-gray-50/50 dark:bg-black/10 overflow-y-auto custom-scrollbar p-8 flex items-center justify-center">
                    <div className="text-center text-gray-400">
                        <span className="material-symbols-outlined text-6xl mb-2">help_center</span>
                        <h2 className="text-xl font-bold text-gray-600 mb-1">{obj.title}</h2>
                        <p>Detailansicht für diesen Objekttyp noch nicht implementiert.</p>
                    </div>
                </div>
            );
        }
    };

    return (
        <div className="flex-1 flex overflow-hidden w-full h-full animate-in fade-in zoom-in-95 duration-300">
            <ResultSidebar 
                objects={MOCK_OBJECTS} 
                selectedId={selectedId} 
                selectedSubId={selectedSubId}
                onSelect={setSelectedId} 
                onSubSelect={setSelectedSubId}
            />
            {renderContent()}
        </div>
    );
};
