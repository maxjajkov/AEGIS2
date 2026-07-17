
import React, { useState } from 'react';

// Types for Mock Data
type SystemStatus = 'HIT' | 'NO_HIT' | 'SKIPPED' | 'ERROR' | 'LOADING';

interface SubSystem {
    id: string;
    label: string;
    status: SystemStatus;
}

interface MainSystem {
    id: string;
    label: string;
    icon: string;
    status: SystemStatus;
    subSystems: SubSystem[];
}

export interface ResultObject {
    id: string;
    type: 'PERSON' | 'VEHICLE' | 'ITEM' | 'LOCATION';
    title: string;
    sub: string;
    status: 'HIT' | 'NO_HIT' | 'PARTIAL';
    systems: MainSystem[];
}

interface ResultSidebarProps {
    objects: ResultObject[];
    selectedId: string | null;
    selectedSubId: string | null;
    onSelect: (id: string | null) => void;
    onSubSelect: (subId: string | null) => void;
}

export const ResultSidebar: React.FC<ResultSidebarProps> = ({ objects, selectedId, selectedSubId, onSelect, onSubSelect }) => {
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(objects.map(o => o.id)));

    const toggleExpand = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const newSet = new Set(expandedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setExpandedIds(newSet);
    };

    const handleObjectClick = (id: string | null) => {
        onSelect(id);
        onSubSelect(null); // Reset sub-selection when switching main object or going to dashboard
    };

    const handleSubClick = (objId: string, subId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (selectedId !== objId) {
            onSelect(objId); // Ensure parent object is selected
        }
        onSubSelect(subId);
    };

    // Helper to determine style based on System Status (Clean, Neutral Style)
    const getSystemStyle = (status: SystemStatus) => {
        if (status === 'HIT') {
            return {
                container: 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white',
                icon: 'text-gray-700 dark:text-gray-300',
                text: 'font-bold',
                dot: 'bg-primary' // Small accent dot for hits
            };
        }
        return {
            container: 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50',
            icon: 'text-gray-300',
            text: 'font-medium',
            dot: 'bg-gray-200 dark:bg-gray-700'
        };
    };

    const getObjectIcon = (type: string) => {
        switch (type) {
            case 'PERSON': return 'person';
            case 'VEHICLE': return 'directions_car';
            case 'ITEM': return 'work';
            case 'LOCATION': return 'location_on';
            default: return 'help';
        }
    };

    return (
        <aside className="w-80 bg-white dark:bg-gray-900 border-r border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider">Ergebnis-Explorer</h2>
                <p className="text-[10px] text-gray-500 mt-1">{objects.length} Objekte abgefragt</p>
            </div>

            <div className="flex-1 p-3 space-y-4">
                {/* General Overview Item */}
                <div 
                    onClick={() => handleObjectClick(null)}
                    className={`mb-2 px-3 py-2.5 rounded-lg border flex items-center gap-3 cursor-pointer transition-all ${
                        selectedId === null 
                        ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900/30' 
                        : 'bg-white dark:bg-gray-800 border-transparent hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                >
                    <div className={`size-8 rounded-lg flex items-center justify-center ${selectedId === null ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                        <span className="material-symbols-outlined text-xl">dashboard</span>
                    </div>
                    <div>
                        <span className={`text-sm font-bold block leading-none ${selectedId === null ? 'text-blue-800 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'}`}>Gesamtübersicht</span>
                        <span className="text-[10px] text-gray-400">Alle Treffer zusammengefasst</span>
                    </div>
                </div>

                <div className="h-px bg-gray-100 dark:bg-gray-800 mx-2"></div>

                {/* Object List */}
                {objects.map(obj => {
                    const isExpanded = expandedIds.has(obj.id);
                    const isSelected = selectedId === obj.id;
                    const hasWarning = obj.systems.some(s => s.id === 'INPOL' && s.status === 'HIT');

                    return (
                        <div key={obj.id} className="group">
                            {/* Object Header */}
                            <div 
                                onClick={() => handleObjectClick(obj.id)}
                                className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer mb-1 transition-all border border-transparent ${
                                    isSelected && selectedSubId === null
                                    ? 'bg-gray-100 dark:bg-gray-800 shadow-sm border-gray-200 dark:border-gray-700' 
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                                }`}
                            >
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className={`size-8 rounded-full border flex items-center justify-center shrink-0 ${
                                        hasWarning ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-500'
                                    }`}>
                                        <span className="material-symbols-outlined text-lg">{getObjectIcon(obj.type)}</span>
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-gray-900 dark:text-white truncate">{obj.title}</span>
                                            {hasWarning && <span className="material-symbols-outlined text-xs text-red-600 animate-pulse">warning</span>}
                                        </div>
                                        <span className="text-[10px] text-gray-500 truncate block">{obj.sub}</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={(e) => toggleExpand(obj.id, e)}
                                    className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-200 transition-colors"
                                >
                                    <span className={`material-symbols-outlined text-lg transition-transform ${isExpanded ? 'rotate-180' : ''}`}>expand_more</span>
                                </button>
                            </div>

                            {/* Systems List (Simple & Clean) */}
                            {isExpanded && (
                                <div className="ml-4 pl-3 border-l-2 border-gray-100 dark:border-gray-800 space-y-0.5 pb-2">
                                    {obj.systems.map(sys => {
                                        const style = getSystemStyle(sys.status);
                                        return (
                                            <div key={sys.id}>
                                                <div className={`flex items-center justify-between py-1.5 px-2 cursor-pointer rounded transition-colors ${style.container}`}>
                                                    <div className="flex items-center gap-2.5">
                                                        <span className={`material-symbols-outlined text-sm ${style.icon}`}>{sys.icon}</span>
                                                        <span className={`text-[11px] ${style.text}`}>{sys.label}</span>
                                                    </div>
                                                    <div className={`size-1.5 rounded-full ${style.dot}`}></div>
                                                </div>
                                                
                                                {/* SubSystems (Clickable, Indented) */}
                                                {sys.subSystems.length > 0 && sys.status === 'HIT' && (
                                                    <div className="ml-7 space-y-0.5 mt-0.5 mb-1 border-l border-gray-200 dark:border-gray-700 pl-1">
                                                        {sys.subSystems.map(sub => {
                                                            const isSubSelected = selectedSubId === sub.id && isSelected;
                                                            return (
                                                                <button 
                                                                    key={sub.id} 
                                                                    className={`w-full text-left flex items-center gap-2 py-1 px-2 rounded transition-all group/sub ${
                                                                        isSubSelected 
                                                                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' 
                                                                        : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                                                    }`}
                                                                    onClick={(e) => handleSubClick(obj.id, sub.id, e)}
                                                                >
                                                                    <span className={`text-[10px] font-medium truncate ${isSubSelected ? 'font-bold' : ''}`}>
                                                                        {sub.label}
                                                                    </span>
                                                                    {isSubSelected && <span className="material-symbols-outlined text-[10px] ml-auto">chevron_right</span>}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 text-[10px] text-gray-400">
                <div className="flex items-center gap-3 justify-center opacity-70">
                    <div className="flex items-center gap-1.5"><div className="size-1.5 rounded-full bg-gray-200"></div>Kein Treffer</div>
                    <div className="flex items-center gap-1.5"><div className="size-1.5 rounded-full bg-primary"></div>Treffer</div>
                </div>
            </div>
        </aside>
    );
};
