
import React, { useState } from 'react';
import { Case, AgentAccess, StationAccess, AccessControlEntry } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';

interface CaseAccessProps {
  data: Case;
  onChange: (updatedCase: Case) => void;
}

const MOCK_STATIONS = [
  'Dienststelle 12 (Innenstadt)', 
  'Dienststelle 41 (Nord)', 
  'Kriminalkommissariat 12',
  'Autobahnpolizei 3',
  'Polizeipräsidium Köln'
];

const MOCK_AGENTS_BY_STATION: Record<string, { group: string, agents: string[] }[]> = {
    'Dienststelle 12 (Innenstadt)': [
        { group: 'Dienstgruppe A', agents: ['PHK Müller', 'PK Hansen', 'POM Becker'] },
        { group: 'Dienstgruppe B', agents: ['POM Schmidt', 'KA Meier', 'PK Weber'] },
        { group: 'Dienstgruppe C', agents: ['POM Schneider', 'PHK Wagner'] },
        { group: 'Dienstgruppe D', agents: ['KA Fischer', 'PK Lange'] },
        { group: 'Dienstgruppe E', agents: ['POM Klein', 'PHK Wolf'] },
    ],
    'Dienststelle 41 (Nord)': [
        { group: 'Dienstgruppe A', agents: ['PHK Berger', 'PK Neumann'] },
        { group: 'Kriminalwache', agents: ['KHK Zander', 'KOM Richter'] },
    ],
    'Kriminalkommissariat 12': [
        { group: 'Ermittlungsgruppe SOKO', agents: ['KHK Lohmann', 'KOM Vogel', 'KA Hartmann'] },
    ]
};

export const CaseAccess: React.FC<CaseAccessProps> = ({ data, onChange }) => {
    const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
    const [isStationModalOpen, setIsStationModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'main' | 'additional'>('main');
    const [agentModalStation, setAgentModalStation] = useState(MOCK_STATIONS[0]);
    const [agentModalGroupTab, setAgentModalGroupTab] = useState('Dienstgruppe A');

    const [isStationAccessModalOpen, setIsStationAccessModalOpen] = useState(false);
    const [tempStationAccess, setTempStationAccess] = useState<Partial<StationAccess>>({
        station: '',
        objects: [],
        duration: 'Unbefristet',
        status: 'pending'
    });

    const [isAccessControlModalOpen, setIsAccessControlModalOpen] = useState(false);

    const handleGlobalLockToggle = () => {
        onChange({ 
            ...data, 
            isLocked: !data.isLocked, 
            accessListType: data.accessListType || 'whitelist' 
        });
    };

    const handleAgentSelect = (agentName: string) => {
        let updated = { ...data };
        const isExternal = agentModalStation !== data.station;
        
        if (modalType === 'main') {
            updated.agent = agentName;
        } else {
            const newAccess: AgentAccess = {
                name: agentName,
                station: agentModalStation,
                status: isExternal ? 'pending' : 'approved'
            };
            updated.agentAccess = [...(updated.agentAccess || []), newAccess];
        }
        onChange(updated);
        setIsAgentModalOpen(false);
    };

    const removeAgentAccess = (index: number) => {
        const updated = { ...data };
        updated.agentAccess = updated.agentAccess?.filter((_, i) => i !== index);
        onChange(updated);
    };

    const handleOpenStationAccess = (stationName: string) => {
        setTempStationAccess({
            station: stationName,
            objects: [],
            duration: 'Unbefristet',
            status: 'pending'
        });
        setIsStationAccessModalOpen(true);
        setIsStationModalOpen(false);
    };

    const submitStationAccess = () => {
        const updated = { ...data };
        updated.stationAccess = [...(updated.stationAccess || []), tempStationAccess as StationAccess];
        onChange(updated);
        setIsStationAccessModalOpen(false);
    };

    const removeStationAccess = (index: number) => {
        const updated = { ...data };
        updated.stationAccess = updated.stationAccess?.filter((_, i) => i !== index);
        onChange(updated);
    };

    const addToAccessList = (type: 'agent' | 'station', entryName: string) => {
        const newEntry: AccessControlEntry = {
            id: Math.random().toString(36).substr(2, 9),
            type,
            name: entryName
        };
        const updated = { ...data, accessList: [...(data.accessList || []), newEntry] };
        onChange(updated);
        setIsAccessControlModalOpen(false);
    };

    const removeFromAccessList = (id: string) => {
        const updated = { ...data, accessList: (data.accessList || []).filter(e => e.id !== id) };
        onChange(updated);
    };

    const openAgentModal = (type: 'main' | 'additional') => {
        setModalType(type);
        setIsAgentModalOpen(true);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="mb-2">
                <ActionToolbar />
            </div>

             {/* Access Control Master */}
            <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Erweiterte Zugriffskontrolle</h2>
                        <p className="text-xs text-gray-500 mt-1">Sperren Sie den Vorgang und definieren Sie explizite Zugriffsrechte.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 pr-4 border-r border-gray-200 dark:border-gray-700">
                            <span className={`text-xs font-bold uppercase ${data.isLocked ? 'text-red-500' : 'text-gray-400'}`}>
                                {data.isLocked ? 'GESPERRT' : 'OFFEN'}
                            </span>
                            <button 
                                onClick={handleGlobalLockToggle}
                                className={`relative w-12 h-6 rounded-full transition-colors ${data.isLocked ? 'bg-red-500' : 'bg-gray-200 dark:bg-gray-700'}`}
                            >
                                <div className={`absolute top-1 size-4 bg-white rounded-full transition-transform ${data.isLocked ? 'translate-x-7' : 'translate-x-1'}`}></div>
                            </button>
                        </div>
                        <select 
                            disabled={!data.isLocked}
                            value={data.accessListType}
                            onChange={(e) => onChange({...data, accessListType: e.target.value as any})}
                            className="text-xs border-gray-200 dark:border-gray-700 rounded-lg py-1.5 pl-2 pr-8 bg-gray-50 dark:bg-gray-800 disabled:opacity-50"
                        >
                            <option value="whitelist">Whitelist (Einschließend)</option>
                            <option value="blacklist">Blacklist (Ausschließend)</option>
                        </select>
                    </div>
                </div>

                {data.isLocked && (
                    <div className="animate-in slide-in-from-top-2">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Liste der berechtigten/ausgeschlossenen Objekte</h3>
                            <button 
                                onClick={() => setIsAccessControlModalOpen(true)}
                                className="flex items-center gap-1 text-[10px] font-bold text-primary hover:bg-primary/5 px-2 py-1 rounded"
                            >
                                <span className="material-symbols-outlined text-sm">person_add</span> HINZUFÜGEN
                            </button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {(data.accessList || []).map(entry => (
                                <div key={entry.id} className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg group">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <span className="material-symbols-outlined text-gray-400 text-lg shrink-0">
                                            {entry.type === 'agent' ? 'person' : 'apartment'}
                                        </span>
                                        <span className="text-xs font-medium truncate">{entry.name}</span>
                                    </div>
                                    <button onClick={() => removeFromAccessList(entry.id)} className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                        <span className="material-symbols-outlined text-sm">close</span>
                                    </button>
                                </div>
                            ))}
                            {(!data.accessList || data.accessList.length === 0) && (
                                <div className="col-span-full py-6 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-lg text-center">
                                    <p className="text-xs text-gray-400">Keine Einträge vorhanden.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sachbearbeitung Section */}
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50">
                        <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Personelle Beteiligung</h2>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4 bg-primary/5 p-4 rounded-lg border border-primary/10 mb-6 group relative">
                            <div className="size-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                <span className="material-symbols-outlined">badge</span>
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Hauptsachbearbeiter</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">{data.agent}</p>
                            </div>
                            <button 
                                onClick={() => openAgentModal('main')}
                                className="p-2 text-gray-400 hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <span className="material-symbols-outlined">edit</span>
                            </button>
                        </div>

                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Zusätzliche Sachbearbeiter</h3>
                            <button onClick={() => openAgentModal('additional')} className="flex items-center gap-1 text-[10px] font-bold text-primary hover:bg-primary/5 px-2 py-1 rounded">
                                <span className="material-symbols-outlined text-sm">add</span> HINZUFÜGEN
                            </button>
                        </div>
                        <div className="space-y-2">
                            {data.agentAccess?.map((agent, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-transparent hover:border-gray-200 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-400">
                                            <span className="material-symbols-outlined text-lg">person</span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold">{agent.name}</p>
                                            <p className="text-[10px] text-gray-500">{agent.station}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {agent.status === 'pending' ? (
                                            <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-[9px] font-bold uppercase animate-pulse">
                                                <span className="material-symbols-outlined text-[10px]">timer</span> Ausstehend
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded text-[9px] font-bold uppercase">
                                                <span className="material-symbols-outlined text-[10px]">check</span> Aktiv
                                            </span>
                                        )}
                                        <button onClick={() => removeAgentAccess(idx)} className="text-gray-400 hover:text-red-500">
                                            <span className="material-symbols-outlined text-lg">remove_circle</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {!data.agentAccess?.length && (
                                <div className="py-8 text-center text-gray-400 italic bg-gray-50/50 dark:bg-gray-800/30 rounded-lg border-2 border-dashed border-gray-100 dark:border-gray-700">
                                    Keine weiteren Sachbearbeiter.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Dienststellen Section */}
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50">
                        <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Strukturelle Beteiligung</h2>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
                            <div className="size-10 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-500 shadow-sm">
                                <span className="material-symbols-outlined">account_balance</span>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Federführende Dienststelle</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">{data.station}</p>
                            </div>
                        </div>

                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Beteiligte Dienststellen (Lese-/Schreibzugriff)</h3>
                            <button onClick={() => setIsStationModalOpen(true)} className="flex items-center gap-1 text-[10px] font-bold text-primary hover:bg-primary/5 px-2 py-1 rounded">
                                <span className="material-symbols-outlined text-sm">add</span> DIENSTSTELLE BETEILIGEN
                            </button>
                        </div>
                        <div className="space-y-3">
                            {data.stationAccess?.map((access, idx) => (
                                <div key={idx} className="flex flex-col p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <span className="material-symbols-outlined text-gray-400">apartment</span>
                                            <span className="text-sm font-bold">{access.station}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {access.status === 'pending' ? (
                                                <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-[9px] font-bold uppercase flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-sm animate-spin">sync</span> Vormerkung
                                                </span>
                                            ) : (
                                                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-[9px] font-bold uppercase flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-sm">verified_user</span> Genehmigt
                                                </span>
                                            )}
                                            <button onClick={() => removeStationAccess(idx)} className="text-gray-400 hover:text-red-500">
                                                <span className="material-symbols-outlined text-lg">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white dark:bg-gray-900 p-2 rounded border border-gray-100 dark:border-gray-700">
                                            <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">Objektzugriff</p>
                                            <p className="text-xs">{access.objects.length} Objekte freigegeben</p>
                                        </div>
                                        <div className="bg-white dark:bg-gray-900 p-2 rounded border border-gray-100 dark:border-gray-700">
                                            <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">Gültigkeit</p>
                                            <p className="text-xs">{access.duration}</p>
                                        </div>
                                    </div>
                                    {access.status === 'pending' && (
                                        <p className="mt-3 text-[10px] text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded border border-orange-100 dark:border-orange-800 flex items-center gap-2">
                                            <span className="material-symbols-outlined text-sm">info</span>
                                            Wartet auf Bestätigung durch Dienstgruppenleiter (DGL)
                                        </p>
                                    )}
                                </div>
                            ))}
                            {!data.stationAccess?.length && (
                                <div className="py-8 text-center text-gray-400 italic bg-gray-50/50 dark:bg-gray-800/30 rounded-lg border-2 border-dashed border-gray-100 dark:border-gray-700">
                                    Keine weiteren Dienststellen beteiligt.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* MODALS */}
            {/* Agent Selection Modal with Stations & Groups */}
            {isAgentModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                            <h3 className="font-bold">Sachbearbeiter auswählen</h3>
                            <button onClick={() => setIsAgentModalOpen(false)} className="material-symbols-outlined text-gray-400 hover:text-gray-600">close</button>
                        </div>
                        
                        <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex flex-col gap-4">
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 block">Dienststelle wechseln</label>
                                <select 
                                    value={agentModalStation}
                                    onChange={(e) => {
                                        setAgentModalStation(e.target.value);
                                        const firstGroup = MOCK_AGENTS_BY_STATION[e.target.value]?.[0]?.group || '';
                                        setAgentModalGroupTab(firstGroup);
                                    }}
                                    className="w-full text-sm border-gray-200 dark:border-gray-700 rounded-lg py-2"
                                >
                                    {MOCK_STATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            
                            <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                                {MOCK_AGENTS_BY_STATION[agentModalStation]?.map(g => (
                                    <button 
                                        key={g.group}
                                        onClick={() => setAgentModalGroupTab(g.group)}
                                        className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg border transition-all whitespace-nowrap ${agentModalGroupTab === g.group ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-gray-800 text-gray-500 border-gray-200'}`}
                                    >
                                        {g.group}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {MOCK_AGENTS_BY_STATION[agentModalStation]?.find(g => g.group === agentModalGroupTab)?.agents.map(agent => (
                                <button
                                    key={agent}
                                    onClick={() => handleAgentSelect(agent)}
                                    className="w-full text-left px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors flex items-center justify-between group border border-gray-100 dark:border-gray-800 rounded-lg"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="material-symbols-outlined text-gray-400 group-hover:text-primary">person</span>
                                        <span className="text-sm font-medium">{agent}</span>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-300 opacity-0 group-hover:opacity-100 text-lg">add_circle</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Station Participation Modal */}
            {isStationAccessModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-xl border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                            <div>
                                <h3 className="font-bold">Dienststelle beteiligen (Vormerkung)</h3>
                                <p className="text-xs text-gray-400">{tempStationAccess.station}</p>
                            </div>
                            <button onClick={() => setIsStationAccessModalOpen(false)} className="material-symbols-outlined text-gray-400 hover:text-gray-600">close</button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Access Targets */}
                            <div>
                                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-3 block">Objekt-Berechtigungen festlegen</label>
                                <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Personen</p>
                                    {data.people?.map(p => (
                                        <label key={p.id} className="flex items-center gap-3 p-2.5 bg-gray-50 dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                                            <input 
                                                type="checkbox" 
                                                checked={tempStationAccess.objects?.includes(p.id)}
                                                onChange={(e) => {
                                                    const list = tempStationAccess.objects || [];
                                                    setTempStationAccess({ ...tempStationAccess, objects: e.target.checked ? [...list, p.id] : list.filter(id => id !== p.id) });
                                                }}
                                                className="rounded text-primary focus:ring-primary"
                                            />
                                            <span className="text-xs">{p.firstName} {p.lastName}</span>
                                        </label>
                                    ))}
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 mt-4">Sachen</p>
                                    {data.items?.map(i => (
                                        <label key={i.id} className="flex items-center gap-3 p-2.5 bg-gray-50 dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                                            <input 
                                                type="checkbox" 
                                                checked={tempStationAccess.objects?.includes(i.id)}
                                                onChange={(e) => {
                                                    const list = tempStationAccess.objects || [];
                                                    setTempStationAccess({ ...tempStationAccess, objects: e.target.checked ? [...list, i.id] : list.filter(id => id !== i.id) });
                                                }}
                                                className="rounded text-primary focus:ring-primary"
                                            />
                                            <span className="text-xs">{i.name} ({i.category})</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Duration */}
                            <div>
                                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 block">Gültigkeitsdauer</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={() => setTempStationAccess({...tempStationAccess, duration: 'Unbefristet'})}
                                        className={`py-2 px-3 text-xs font-medium rounded-lg border transition-all ${tempStationAccess.duration === 'Unbefristet' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-gray-800 border-gray-200 text-gray-600'}`}
                                    >
                                        Unbefristet
                                    </button>
                                    <button 
                                        onClick={() => setTempStationAccess({...tempStationAccess, duration: 'Bis Tagesende'})}
                                        className={`py-2 px-3 text-xs font-medium rounded-lg border transition-all ${tempStationAccess.duration === 'Bis Tagesende' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-gray-800 border-gray-200 text-gray-600'}`}
                                    >
                                        Bis Tagesende
                                    </button>
                                </div>
                                <input 
                                    type="text" 
                                    placeholder="Anderes Datum (z.B. 12.12.2024)"
                                    value={tempStationAccess.duration === 'Unbefristet' || tempStationAccess.duration === 'Bis Tagesende' ? '' : tempStationAccess.duration}
                                    onChange={(e) => setTempStationAccess({...tempStationAccess, duration: e.target.value})}
                                    className="w-full mt-3 text-sm border-gray-200 dark:border-gray-700 rounded-lg"
                                />
                            </div>
                        </div>
                        
                        <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 flex gap-3">
                            <button onClick={() => setIsStationAccessModalOpen(false)} className="flex-1 py-2 text-xs font-bold text-gray-500 hover:text-gray-700">ABBRECHEN</button>
                            <button onClick={submitStationAccess} className="flex-1 py-2 bg-primary text-white text-xs font-bold rounded-lg shadow-md">VORBEMERKUNG SPEICHERN</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Access List Add Modal */}
            {isAccessControlModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center font-bold">Zugriffsberechtigung hinzufügen</div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Typ</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button className="py-2 bg-primary text-white text-xs font-bold rounded-lg">Einzelperson</button>
                                    <button className="py-2 bg-gray-100 text-gray-500 text-xs font-bold rounded-lg opacity-50">Dienststelle</button>
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Name suchen</label>
                                <input type="text" className="w-full border-gray-200 rounded-lg text-sm" placeholder="Nachname, Vorname..." />
                            </div>
                            <div className="space-y-1">
                                {['POM Schmidt', 'KHK Lohmann', 'PK Weber'].map(name => (
                                    <button key={name} onClick={() => addToAccessList('agent', name)} className="w-full text-left px-3 py-2 text-xs hover:bg-primary/5 rounded-lg flex items-center justify-between group">
                                        <span>{name}</span>
                                        <span className="material-symbols-outlined text-sm opacity-0 group-hover:opacity-100">add</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="p-4 flex justify-end">
                            <button onClick={() => setIsAccessControlModalOpen(false)} className="text-xs font-bold text-gray-400">ABBRECHEN</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Station Search Modal */}
            {isStationModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center font-bold">Dienststelle wählen</div>
                        <div className="p-2 overflow-y-auto max-h-80 custom-scrollbar">
                            {MOCK_STATIONS.map(station => (
                                <button key={station} onClick={() => handleOpenStationAccess(station)} className="w-full text-left px-4 py-3 hover:bg-primary/5 hover:text-primary rounded-lg transition-colors flex items-center gap-3">
                                    <span className="material-symbols-outlined text-gray-400">apartment</span><span className="text-sm font-medium">{station}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
