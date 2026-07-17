
import React, { useState, useMemo } from 'react';
import { Case, MapBuilding } from '../../types';
import { MapSidebar } from './MapSidebar';
import { MapRenderer } from './MapRenderer';
import { INITIAL_BUILDINGS } from './MapObjects';

interface MapModuleProps {
    cases: Case[];
    onSelectCase?: (c: Case) => void;
    onOpenBuilding?: (b: MapBuilding) => void;
}

export const MapModule: React.FC<MapModuleProps> = ({ cases, onSelectCase, onOpenBuilding }) => {
    // View State
    const [viewState, setViewState] = useState({
        rotation: 45,
        tilt: 55,
        zoom: 0.8,
        panX: 0,
        panY: 0
    });

    // Selection State
    const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
    const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Filtering
    const filteredBuildings = useMemo(() => {
        return INITIAL_BUILDINGS.filter(b => 
            b.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
            b.type.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery]);

    const selectedBuilding = INITIAL_BUILDINGS.find(b => b.id === selectedBuildingId) || null;

    const handleBuildingClick = (id: string) => {
        setSelectedBuildingId(prev => prev === id ? null : id);
    };

    const handleOpenDashboard = () => {
        if (selectedBuilding && onOpenBuilding) {
            onOpenBuilding(selectedBuilding);
        }
    };

    return (
        <div className="flex-1 flex overflow-hidden bg-[#eef2f6] relative font-sans text-slate-800">
            
            {/* HUD: Search */}
            <div className="absolute top-6 left-6 z-30 w-[350px]">
                <div className="bg-white/80 backdrop-blur-md border border-white/40 rounded-2xl flex items-center px-4 py-3 gap-3 shadow-xl">
                    <span className="material-symbols-outlined text-gray-400">search</span>
                    <input 
                        type="text" 
                        className="bg-transparent border-none flex-1 text-sm font-semibold text-gray-800 placeholder:text-gray-400 focus:ring-0"
                        placeholder="Objekt, Sektor oder Typ suchen..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600">
                            <span className="material-symbols-outlined text-lg">close</span>
                        </button>
                    )}
                </div>
            </div>

            {/* HUD: Controls */}
            <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-3">
                <div className="bg-white/80 backdrop-blur-md border border-white/40 rounded-xl p-2 shadow-xl flex flex-col gap-1">
                    <button 
                        onClick={() => setViewState({ rotation: 45, tilt: 55, zoom: 0.8, panX: 0, panY: 0 })} 
                        className="p-2 text-gray-600 hover:bg-white/50 rounded-lg transition-colors"
                        title="Reset View"
                    >
                        <span className="material-symbols-outlined">center_focus_strong</span>
                    </button>
                    <div className="h-px bg-gray-200 my-1"></div>
                    <button onClick={() => setViewState(p => ({...p, zoom: Math.min(p.zoom + 0.2, 3)}))} className="p-2 text-gray-600 hover:bg-white/50 rounded-lg"><span className="material-symbols-outlined">add</span></button>
                    <button onClick={() => setViewState(p => ({...p, zoom: Math.max(p.zoom - 0.2, 0.3)}))} className="p-2 text-gray-600 hover:bg-white/50 rounded-lg"><span className="material-symbols-outlined">remove</span></button>
                </div>
            </div>

            {/* 3D Renderer */}
            <MapRenderer 
                buildings={filteredBuildings}
                selectedId={selectedBuildingId}
                hoveredId={hoveredBuildingId}
                onBuildingClick={handleBuildingClick}
                onBuildingHover={setHoveredBuildingId}
                viewState={viewState}
                setViewMode={setViewState}
            />

            {/* Sidebar */}
            <MapSidebar 
                selectedBuilding={selectedBuilding}
                allBuildingsCount={INITIAL_BUILDINGS.length}
                onCloseSelection={() => setSelectedBuildingId(null)}
                cases={cases}
                onSelectCase={onSelectCase}
                onOpenDashboard={handleOpenDashboard}
            />
        </div>
    );
};
