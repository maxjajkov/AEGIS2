
import React, { useState } from 'react';
import { MapBuilding } from '../../types';
import { BuildingPreview } from './BuildingPreview';
import { BuildingPlans } from './BuildingPlans';

interface BuildingDashboardProps {
    building: MapBuilding;
}

// Mock Data Generators
const generateResidents = (count: number) => {
    const names = ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann'];
    const firstNames = ['Thomas', 'Sabine', 'Michael', 'Julia', 'Andreas', 'Sandra', 'Christian', 'Nicole', 'Stefan', 'Christina'];
    return Array.from({ length: count }).map((_, i) => ({
        id: `res-${i}`,
        name: `${names[i % names.length]}, ${firstNames[i % firstNames.length]}`,
        dob: `${10 + i}.0${(i % 9) + 1}.${1960 + (i * 2)}`,
        floor: `${(i % 5) + 1}. OG`,
        status: i === 2 ? 'Vorbestraft' : 'Unbescholten'
    }));
};

const generateCameras = (count: number) => Array.from({ length: count }).map((_, i) => ({
    id: `cam-${i}`,
    label: `Kamera ${i + 1} (${i % 2 === 0 ? 'Eingang' : 'Flur'})`,
    status: Math.random() > 0.1 ? 'ONLINE' : 'OFFLINE'
}));

const generateHazards = () => [
    { code: '33', type: 'Leicht entzündlich', amount: '2000L', location: 'Kellerlager' },
    { code: '60', type: 'Giftig', amount: '50L', location: 'Labor 2. OG' }
];

export const BuildingDashboard: React.FC<BuildingDashboardProps> = ({ building }) => {
    const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SECURITY' | 'PLANS' | 'HAZARDS'>('OVERVIEW');
    const isCommercial = building.type === 'COMMERCIAL' || building.type === 'INFRA' || building.type === 'POLICE';
    
    // Mock Data based on building type
    const residents = isCommercial ? [] : generateResidents(Math.floor(building.h * 4));
    const employees = isCommercial ? generateResidents(Math.floor(building.h * 15)) : [];
    const cameras = isCommercial ? generateCameras(Math.floor(building.h * 2)) : [];
    const hazards = building.type === 'INFRA' ? generateHazards() : [];

    // Tab Button Helper
    const TabBtn = ({ id, label, icon }: { id: typeof activeTab, label: string, icon: string }) => (
        <button 
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${activeTab === id ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
        >
            <span className="material-symbols-outlined text-lg">{icon}</span>
            <span className="text-sm font-bold uppercase">{label}</span>
        </button>
    );

    return (
        <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative w-full h-full animate-in fade-in duration-300">
            
            {/* Header */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-6 flex justify-between items-start shrink-0 shadow-sm z-10">
                <div className="flex gap-8 items-center">
                    {/* 3D Preview Component */}
                    <BuildingPreview building={building} size={100} />
                    
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{building.label}</h1>
                            <span className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                                building.riskLevel === 'HIGH' ? 'bg-red-100 text-red-700' : 
                                building.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                            }`}>
                                Risiko: {building.riskLevel}
                            </span>
                        </div>
                        <p className="text-base text-gray-500 font-medium max-w-2xl">{building.description}</p>
                        <div className="flex gap-4 mt-3 text-sm text-gray-400 font-mono">
                            <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">height</span> {Math.round(building.h * 3.5)}m Höhe</span>
                            <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">layers</span> {Math.floor(building.h)} Etagen</span>
                            <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">grid_4x4</span> Sektor {building.x}/{building.y}</span>
                            <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">category</span> {building.type}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation (Only for Commercial/Infra/Police) */}
            {isCommercial && (
                <div className="px-8 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex gap-4 shrink-0">
                    <TabBtn id="OVERVIEW" label="Übersicht" icon="dashboard" />
                    <TabBtn id="SECURITY" label="Sicherheit & Kameras" icon="videocam" />
                    <TabBtn id="PLANS" label="Gebäudepläne" icon="map" />
                    {(building.type === 'INFRA' || building.type === 'COMMERCIAL') && <TabBtn id="HAZARDS" label="Gefahrenstoffe" icon="warning" />}
                </div>
            )}

            {/* Content Area */}
            <div className={`flex-1 overflow-y-auto custom-scrollbar ${activeTab !== 'PLANS' ? 'p-8' : ''}`}>
                <div className={activeTab !== 'PLANS' ? 'max-w-7xl mx-auto' : 'h-full'}>
                    
                    {/* RESIDENTIAL VIEW (Simple) */}
                    {!isCommercial && (
                        <div className="grid grid-cols-3 gap-6">
                            <div className="col-span-2 space-y-6">
                                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center">
                                        <h3 className="font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider text-sm">Gemeldete Personen ({residents.length})</h3>
                                        <span className="material-symbols-outlined text-gray-400">group</span>
                                    </div>
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs">
                                            <tr>
                                                <th className="px-6 py-3">Name</th>
                                                <th className="px-6 py-3">Geburtsdatum</th>
                                                <th className="px-6 py-3">Etage</th>
                                                <th className="px-6 py-3 text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                            {residents.map(res => (
                                                <tr key={res.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                                    <td className="px-6 py-3 font-bold text-gray-900 dark:text-white">{res.name}</td>
                                                    <td className="px-6 py-3 text-gray-500 font-mono">{res.dob}</td>
                                                    <td className="px-6 py-3 text-gray-500">{res.floor}</td>
                                                    <td className="px-6 py-3 text-right">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${res.status === 'Vorbestraft' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                            {res.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="col-span-1 space-y-6">
                                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
                                    <h3 className="font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider text-sm mb-4">Polizeiliche Historie</h3>
                                    <div className="space-y-4">
                                        <div className="flex gap-3">
                                            <div className="w-px bg-gray-200 dark:bg-gray-700 relative">
                                                <div className="absolute top-1 -left-1 size-2.5 bg-gray-300 rounded-full"></div>
                                            </div>
                                            <div className="pb-4">
                                                <p className="text-xs text-gray-400 font-bold mb-0.5">12.02.2024</p>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">Ruhestörung</p>
                                                <p className="text-xs text-gray-500 mt-1">Einsatz 34/22. Ermahnung ausgesprochen.</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <div className="w-px bg-gray-200 dark:bg-gray-700 relative">
                                                <div className="absolute top-1 -left-1 size-2.5 bg-blue-500 rounded-full"></div>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-400 font-bold mb-0.5">05.11.2023</p>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">Einbruchsversuch</p>
                                                <p className="text-xs text-gray-500 mt-1">Anzeige aufgenommen. Spuren gesichert.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* COMMERCIAL VIEWS */}
                    {isCommercial && activeTab === 'OVERVIEW' && (
                        <div className="grid grid-cols-12 gap-6">
                            {/* Key Metrics */}
                            <div className="col-span-12 grid grid-cols-4 gap-4">
                                <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Belegung</div>
                                    <div className="text-3xl font-black text-gray-900 dark:text-white">{employees.length}</div>
                                    <div className="text-xs text-green-600 font-bold mt-1">Personen gemeldet</div>
                                </div>
                                <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Sicherheit</div>
                                    <div className="text-3xl font-black text-blue-600">{cameras.length}</div>
                                    <div className="text-xs text-blue-600 font-bold mt-1">Kameras aktiv</div>
                                </div>
                                <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Zugänge</div>
                                    <div className="text-3xl font-black text-gray-900 dark:text-white">4</div>
                                    <div className="text-xs text-gray-500 font-bold mt-1">Haupt- & Nebeneingänge</div>
                                </div>
                                <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Letzte Prüfung</div>
                                    <div className="text-xl font-black text-gray-900 dark:text-white mt-1">14.02.24</div>
                                    <div className="text-xs text-gray-500 font-bold mt-1">Brandschutz</div>
                                </div>
                            </div>

                            {/* Main Content: Floor List & Contact */}
                            <div className="col-span-8 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
                                <h3 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-sm mb-4">Firmen & Abteilungen</h3>
                                <div className="space-y-3">
                                    {[...Array(Math.floor(building.h))].map((_, i) => (
                                        <div key={i} className="flex items-center p-3 border border-gray-100 dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                            <div className="size-10 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center font-bold text-gray-500 mr-4">
                                                {i}. OG
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-gray-900 dark:text-white text-sm">
                                                    {i === 0 ? 'Empfang / Sicherheit' : `Bürofläche ${String.fromCharCode(65+i)}`}
                                                </p>
                                                <p className="text-xs text-gray-500">Ca. {Math.floor(Math.random() * 20 + 5)} Arbeitsplätze</p>
                                            </div>
                                            <button className="text-xs font-bold text-primary hover:underline">Details</button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="col-span-4 space-y-6">
                                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
                                    <h3 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-sm mb-4">Objektverantwortliche</h3>
                                    <div className="space-y-4">
                                        <div className="flex gap-3 items-center">
                                            <div className="size-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><span className="material-symbols-outlined text-sm">person</span></div>
                                            <div>
                                                <p className="text-xs font-bold">Dr. A. Kobert</p>
                                                <p className="text-[10px] text-gray-500 uppercase">Geschäftsführung</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-3 items-center">
                                            <div className="size-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center"><span className="material-symbols-outlined text-sm">security</span></div>
                                            <div>
                                                <p className="text-xs font-bold">T. Wiegald</p>
                                                <p className="text-[10px] text-gray-500 uppercase">Sicherheitsdienst</p>
                                            </div>
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                                            <button className="w-full py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                                                KONTAKTLISTE DRUCKEN
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {isCommercial && activeTab === 'SECURITY' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Überwachungskameras</h3>
                                <div className="flex gap-2">
                                    <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100"><span className="size-2 rounded-full bg-green-500 animate-pulse"></span> System Aktiv</span>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                {cameras.map(cam => (
                                    <div key={cam.id} className="bg-black rounded-xl overflow-hidden aspect-video relative group border border-gray-800 shadow-sm">
                                        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center text-gray-700">
                                            <span className="material-symbols-outlined text-4xl opacity-20">videocam_off</span>
                                        </div>
                                        {/* Mock live feed overlay */}
                                        <div className="absolute top-2 left-2 bg-black/50 text-white text-[9px] px-1.5 py-0.5 rounded backdrop-blur-sm font-mono">
                                            {cam.label}
                                        </div>
                                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/50 text-white text-[9px] px-1.5 py-0.5 rounded backdrop-blur-sm">
                                            <div className={`size-1.5 rounded-full ${cam.status === 'ONLINE' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                            {cam.status}
                                        </div>
                                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                                            <button className="w-full py-1.5 bg-white text-black text-xs font-bold rounded hover:bg-gray-200">
                                                FEED ÖFFNEN
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {isCommercial && activeTab === 'HAZARDS' && (
                        <div className="space-y-6">
                            <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900 p-4 rounded-xl flex items-start gap-4">
                                <div className="size-12 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg flex items-center justify-center shrink-0">
                                    <span className="material-symbols-outlined text-2xl">warning</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-red-800 dark:text-red-400">Gefahrenhinweis</h3>
                                    <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                                        In diesem Objekt werden Gefahrstoffe gelagert. Bei Einsätzen ist zwingend Schutzausrüstung zu prüfen.
                                        Feuerwehrpläne beachten!
                                    </p>
                                </div>
                            </div>
                            
                            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs">
                                        <tr>
                                            <th className="px-6 py-3">Gefahrnummer</th>
                                            <th className="px-6 py-3">Art der Gefahr</th>
                                            <th className="px-6 py-3">Menge (ca.)</th>
                                            <th className="px-6 py-3">Lagerort</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {hazards.map((h, i) => (
                                            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                                <td className="px-6 py-3 font-mono font-bold text-orange-600">{h.code}</td>
                                                <td className="px-6 py-3 font-bold">{h.type}</td>
                                                <td className="px-6 py-3">{h.amount}</td>
                                                <td className="px-6 py-3">{h.location}</td>
                                            </tr>
                                        ))}
                                        {hazards.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-8 text-center text-gray-400 italic">Keine besonderen Gefahrenstoffe verzeichnet.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {isCommercial && activeTab === 'PLANS' && (
                         <div className="h-full w-full bg-white dark:bg-gray-900 rounded-xl overflow-hidden">
                             <BuildingPlans building={building} />
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};
