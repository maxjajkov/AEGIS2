
import React from 'react';
import { MapBuilding } from './MapObjects';
import { Case } from '../../types';

interface MapSidebarProps {
    selectedBuilding: MapBuilding | null;
    allBuildingsCount: number;
    onCloseSelection: () => void;
    cases: Case[];
    onSelectCase?: (c: Case) => void;
    onOpenDashboard: () => void; // New Prop
}

export const MapSidebar: React.FC<MapSidebarProps> = ({ selectedBuilding, allBuildingsCount, onCloseSelection, cases, onSelectCase, onOpenDashboard }) => {
    return (
        <aside className="w-80 bg-white border-l border-gray-200 flex flex-col shrink-0 z-20 shadow-2xl relative">
            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                        <span className="material-symbols-outlined">domain</span>
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-gray-800 uppercase tracking-wide leading-none">Stadtmodell</h2>
                        <p className="text-[10px] text-gray-500 font-bold mt-1">Lagevisualisierung</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
                {selectedBuilding ? (
                    <div className="animate-in slide-in-from-right-4 duration-300">
                        {/* Building Header Card */}
                        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm mb-6 relative overflow-hidden group">
                            <div className={`absolute top-0 left-0 w-1 h-full ${selectedBuilding.riskLevel === 'HIGH' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                            
                            <h3 className="text-lg font-black text-gray-900 mb-1">{selectedBuilding.label}</h3>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{selectedBuilding.type}</span>
                                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">ID: {selectedBuilding.id.toUpperCase()}</span>
                            </div>
                            
                            <p className="text-xs text-gray-600 leading-relaxed mb-4 border-t border-gray-100 pt-2">{selectedBuilding.description}</p>
                            
                            <div className="flex gap-2 mb-4">
                                <div className="flex-1 bg-gray-50 p-2 rounded border border-gray-100 text-center">
                                    <span className="block text-[9px] text-gray-400 uppercase font-bold">Risiko</span>
                                    <span className={`text-sm font-black ${selectedBuilding.riskLevel === 'HIGH' ? 'text-red-600' : selectedBuilding.riskLevel === 'MEDIUM' ? 'text-yellow-600' : 'text-green-600'}`}>{selectedBuilding.riskLevel}</span>
                                </div>
                                <div className="flex-1 bg-gray-50 p-2 rounded border border-gray-100 text-center">
                                    <span className="block text-[9px] text-gray-400 uppercase font-bold">Höhe</span>
                                    <span className="text-sm font-black text-gray-700">{Math.round(selectedBuilding.h * 3.5)}m</span>
                                </div>
                            </div>

                            <button 
                                onClick={onOpenDashboard}
                                className="w-full py-2.5 bg-gray-900 text-white rounded-lg text-xs font-bold uppercase tracking-wide hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 shadow-sm"
                            >
                                <span className="material-symbols-outlined text-sm">visibility</span> Objektübersicht
                            </button>
                            
                            <button 
                                onClick={onCloseSelection}
                                className="absolute top-2 right-2 text-gray-300 hover:text-gray-500 p-1"
                            >
                                <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Verknüpfte Vorgänge</h4>
                            {cases.slice(0, 3).map(c => (
                                <div 
                                  key={c.id} 
                                  onClick={() => onSelectCase && onSelectCase(c)}
                                  className="bg-white border border-gray-200 p-3 rounded-lg flex items-center gap-3 cursor-pointer hover:border-blue-400 hover:shadow-md transition-all group"
                                >
                                    <div className="size-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                        <span className="material-symbols-outlined text-lg">folder</span>
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-gray-800 truncate group-hover:text-blue-700">{c.delict}</div>
                                        <div className="text-[10px] text-gray-500 font-mono">{c.number}</div>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-300 text-sm ml-auto group-hover:text-blue-500">arrow_forward</span>
                                </div>
                            ))}
                            {cases.length === 0 && <p className="text-xs text-gray-400 italic pl-1">Keine Vorgänge in diesem Sektor.</p>}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="size-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <span className="material-symbols-outlined text-4xl text-gray-300">location_city</span>
                        </div>
                        <h3 className="text-sm font-bold text-gray-600">Kein Objekt ausgewählt</h3>
                        <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Klicken Sie auf ein Gebäude in der Karte, um Details und Vorgänge anzuzeigen.</p>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50 text-[10px] text-gray-400 font-medium flex justify-between">
                <span>Objekte: {allBuildingsCount}</span>
                <span>Engine: CSS3D</span>
            </div>
        </aside>
    );
};
