
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Case, MapBuilding } from '../../types';

interface ResearchMapModuleProps {
    cases: Case[];
    onSelectCase?: (c: Case) => void;
    onOpenBuilding?: (b: MapBuilding) => void;
}

// Configuration
const GRID_SIZE = 60; // px per block
const WORLD_SIZE = 6000; // px for ground plane

const INITIAL_BUILDINGS: MapBuilding[] = [
    { id: 'hq', x: 0, y: 0, h: 4, type: 'POLICE', label: 'Polizeipräsidium', description: 'Zentrale Dienststelle für den Bereich Innenstadt. Sicherheitsstufe 1.', riskLevel: 'LOW' },
    { id: 'b1', x: -4, y: -5, h: 7, type: 'COMMERCIAL', label: 'Tech Tower', description: 'Bürokomplex Sektor A. Hauptsitz mehrerer IT-Firmen.', riskLevel: 'LOW' },
    { id: 'b2', x: 6, y: 7, h: 5, type: 'INFRA', label: 'Kraftwerk Süd', description: 'Kritische Infrastruktur. Notstromversorgung für Bezirk 3.', riskLevel: 'HIGH' },
    { id: 'b3', x: 3, y: -7, h: 3, type: 'RESIDENTIAL', label: 'Wohnblock 44', description: 'Sozialbau, vermehrt Einsätze wegen Ruhestörung.', riskLevel: 'MEDIUM' },
    { id: 'b4', x: 8, y: 2, h: 2, type: 'COMMERCIAL', label: 'Mall "Centrum"', description: 'Einkaufszentrum mit 120 Geschäften. Videoüberwachung aktiv.', riskLevel: 'MEDIUM' },
    { id: 'b5', x: -8, y: 5, h: 3.5, type: 'RESIDENTIAL', label: 'Hochhaus Nord', description: 'Wohngebiet mit hoher Dichte.', riskLevel: 'LOW' },
    { id: 'b6', x: 9, y: -4, h: 4, type: 'INFRA', label: 'Bahnhof', description: 'Verkehrsknotenpunkt. Brennpunkt für BTM-Delikte.', riskLevel: 'HIGH' },
    { id: 'b7', x: -2, y: 5, h: 1.5, type: 'RESIDENTIAL', label: 'Siedlung West', description: 'Einfamilienhäuser, ruhig.', riskLevel: 'LOW' },
    { id: 'b8', x: 5, y: -2, h: 8, type: 'COMMERCIAL', label: 'Finanzturm', description: 'Bankenzentrum. Eigener Werkschutz.', riskLevel: 'LOW' },
    { id: 'b9', x: -5, y: 2, h: 2.5, type: 'RESIDENTIAL', label: 'Altbauviertel', description: 'Sanierungsgebiet.', riskLevel: 'MEDIUM' },
];

export const ResearchMapModule: React.FC<ResearchMapModuleProps> = ({ cases, onSelectCase, onOpenBuilding }) => {
    // Navigation State
    const [viewState, setViewState] = useState({
        rotation: 45, // deg
        tilt: 55,     // deg
        zoom: 0.8,    // scale
        panX: 0,      // px
        panY: 0       // px
    });
    
    // Interaction State
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [dragMode, setDragMode] = useState<'ROTATE' | 'PAN'>('ROTATE');
    const containerRef = useRef<HTMLDivElement>(null);

    // Selection State
    const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
    const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Generate random city fillers
    const allBuildings = useMemo(() => {
        const fillers: MapBuilding[] = [];
        for (let i = 0; i < 30; i++) {
            const x = Math.floor(Math.random() * 20) - 10;
            const y = Math.floor(Math.random() * 20) - 10;
            if (!INITIAL_BUILDINGS.some(b => Math.abs(b.x - x) < 2 && Math.abs(b.y - y) < 2)) {
                fillers.push({
                    id: `fill-${i}`,
                    x,
                    y,
                    h: Math.random() * 2 + 1,
                    type: Math.random() > 0.6 ? 'COMMERCIAL' : 'RESIDENTIAL',
                    label: `Objekt ${100 + i}`,
                    description: 'Gebäudekomplex',
                    riskLevel: 'LOW'
                });
            }
        }
        return [...INITIAL_BUILDINGS, ...fillers];
    }, []);

    const filteredBuildings = allBuildings.filter(b => 
        b.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
        b.type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedBuilding = allBuildings.find(b => b.id === selectedBuildingId);

    // --- Interaction Handlers ---

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX, y: e.clientY });
        setDragMode(e.button === 2 || e.ctrlKey ? 'PAN' : 'ROTATE');
        e.preventDefault(); // Prevent text selection
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;

        const deltaX = e.clientX - dragStart.x;
        const deltaY = e.clientY - dragStart.y;

        setViewState(prev => {
            if (dragMode === 'ROTATE') {
                return {
                    ...prev,
                    rotation: prev.rotation + deltaX * 0.4,
                    tilt: Math.min(Math.max(prev.tilt - deltaY * 0.4, 10), 85)
                };
            } else {
                return {
                    ...prev,
                    panX: prev.panX + deltaX,
                    panY: prev.panY + deltaY
                };
            }
        });

        setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleWheel = (e: React.WheelEvent) => {
        setViewState(prev => ({
            ...prev,
            zoom: Math.min(Math.max(prev.zoom - e.deltaY * 0.001, 0.3), 3)
        }));
    };

    const handleBuildingClick = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedBuildingId(id === selectedBuildingId ? null : id);
    };

    // --- 3D Colors & Textures ---

    const getBuildingTheme = (type: MapBuilding['type'], isSelected: boolean) => {
        // Base Colors
        let wallColor = '#cbd5e1'; // Gray-300
        let roofColor = '#f1f5f9'; // Gray-100
        let windowColor = 'rgba(255,255,255,0.4)';
        let accentColor = '#94a3b8';

        if (type === 'POLICE') { 
            wallColor = '#34d399'; // Emerald-400
            roofColor = '#ecfdf5'; // Emerald-50
            windowColor = 'rgba(255,255,255,0.3)';
            accentColor = '#10b981';
        } 
        else if (type === 'INFRA') { 
            wallColor = '#f87171'; // Red-400
            roofColor = '#fef2f2'; // Red-50
            windowColor = 'rgba(255,255,255,0.2)';
            accentColor = '#ef4444';
        }
        else if (type === 'COMMERCIAL') { 
            wallColor = '#60a5fa'; // Blue-400
            roofColor = '#eff6ff'; // Blue-50
            windowColor = 'rgba(255,255,255,0.5)';
            accentColor = '#3b82f6';
        }

        if (isSelected) {
            wallColor = '#3b82f6'; // Primary Blue
            roofColor = '#ffffff';
            accentColor = '#2563eb';
        }

        return { wallColor, roofColor, windowColor, accentColor };
    };

    return (
        <div className="flex-1 flex overflow-hidden bg-[#eef2f6] relative font-sans text-slate-800">
            
            {/* --- HUD: Search --- */}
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

            {/* --- HUD: Controls --- */}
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

            {/* --- 3D VIEWPORT --- */}
            <div 
                ref={containerRef}
                className="flex-1 overflow-hidden relative cursor-move"
                style={{
                    perspective: '1200px',
                    backgroundImage: 'radial-gradient(circle at center, #ffffff 0%, #eef2f6 100%)'
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
                onContextMenu={(e) => e.preventDefault()}
            >
                <div 
                    className="absolute top-1/2 left-1/2 w-0 h-0"
                    style={{
                        transformStyle: 'preserve-3d',
                        transform: `
                            translate(-50%, -50%) 
                            translateX(${viewState.panX}px)
                            translateY(${viewState.panY}px)
                            rotateX(${viewState.tilt}deg) 
                            rotateZ(${viewState.rotation}deg) 
                            scale(${viewState.zoom})
                        `
                    }}
                >
                    {/* --- GROUND PLANE (Infinite Grid) --- */}
                    <div 
                        className="absolute bg-white"
                        style={{
                            width: `${WORLD_SIZE}px`,
                            height: `${WORLD_SIZE}px`,
                            top: `-${WORLD_SIZE / 2}px`,
                            left: `-${WORLD_SIZE / 2}px`,
                            transform: 'translateZ(0)',
                            backgroundImage: `
                                linear-gradient(#cbd5e1 1px, transparent 1px), 
                                linear-gradient(90deg, #cbd5e1 1px, transparent 1px)
                            `,
                            backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
                            backfaceVisibility: 'hidden',
                            // Fade grid into distance
                            maskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)',
                            WebkitMaskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)'
                        }}
                    ></div>

                    {/* --- BUILDINGS --- */}
                    {filteredBuildings.map(b => {
                        const isSelected = b.id === selectedBuildingId;
                        const isHovered = b.id === hoveredBuildingId;
                        const { wallColor, roofColor, windowColor, accentColor } = getBuildingTheme(b.type, isSelected);
                        
                        // Dimensions
                        const width = GRID_SIZE * 0.7; // Box width
                        const depth = GRID_SIZE * 0.7; // Box depth
                        const height = b.h * 24; // Height factor
                        
                        // Position (centered in grid cell)
                        const x = b.x * GRID_SIZE;
                        const y = b.y * GRID_SIZE;
                        
                        // Lift animation
                        const lift = isSelected ? 15 : isHovered ? 8 : 0;
                        const zPos = (height / 2) + lift;

                        // CSS for Faces
                        const faceCommon: React.CSSProperties = {
                            position: 'absolute',
                            backfaceVisibility: 'hidden', // Performance optimization
                            border: `1px solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.2)'}`,
                            transition: 'background-color 0.2s'
                        };

                        const windowPattern = {
                            backgroundImage: `
                                linear-gradient(to right, ${windowColor} 35%, transparent 35%),
                                linear-gradient(to bottom, ${windowColor} 35%, transparent 35%)
                            `,
                            backgroundSize: '8px 12px',
                            backgroundPosition: '2px 2px'
                        };

                        return (
                            <div
                                key={b.id}
                                onMouseEnter={() => setHoveredBuildingId(b.id)}
                                onMouseLeave={() => setHoveredBuildingId(null)}
                                onClick={(e) => handleBuildingClick(b.id, e)}
                                className="absolute transition-transform duration-300 ease-out"
                                style={{
                                    transformStyle: 'preserve-3d',
                                    transform: `translate3d(${x}px, ${y}px, ${zPos}px)`,
                                    width: 0, height: 0
                                }}
                            >
                                {/* Shadow on Ground */}
                                <div 
                                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/20 rounded-full blur-md transition-all duration-300"
                                    style={{
                                        width: width * 1.2, 
                                        height: depth * 1.2,
                                        transform: `translateZ(${-zPos + 1}px) scale(${1 - lift/50})`, // Stay on ground
                                        opacity: 1 - lift/40
                                    }}
                                ></div>

                                {/* -- THE CUBE (Centered at 0,0,0 relative to parent) -- */}
                                
                                {/* ROOF (Top) */}
                                <div style={{
                                    ...faceCommon,
                                    width: width, height: depth,
                                    backgroundColor: roofColor,
                                    transform: `translate(-50%, -50%) translateZ(${height/2}px)`,
                                }}>
                                    {/* Roof Detail */}
                                    {b.type === 'POLICE' && <div className="size-full flex items-center justify-center font-bold text-[8px] text-green-600 tracking-wider">POL</div>}
                                    {b.type === 'INFRA' && <div className="absolute top-1 right-1 size-2 bg-red-500 rounded-full animate-pulse"></div>}
                                </div>

                                {/* FRONT Face */}
                                <div style={{
                                    ...faceCommon, ...windowPattern,
                                    width: width, height: height,
                                    backgroundColor: wallColor,
                                    transform: `translate(-50%, -50%) translateY(${depth/2}px) rotateX(-90deg)`,
                                    filter: 'brightness(0.95)'
                                }}></div>

                                {/* BACK Face */}
                                <div style={{
                                    ...faceCommon, ...windowPattern,
                                    width: width, height: height,
                                    backgroundColor: wallColor,
                                    transform: `translate(-50%, -50%) translateY(${-depth/2}px) rotateX(90deg) rotateY(180deg)`,
                                    filter: 'brightness(0.85)'
                                }}></div>

                                {/* RIGHT Face */}
                                <div style={{
                                    ...faceCommon, ...windowPattern,
                                    width: depth, height: height,
                                    backgroundColor: wallColor,
                                    transform: `translate(-50%, -50%) translateX(${width/2}px) rotateY(90deg)`,
                                    filter: 'brightness(0.9)'
                                }}></div>

                                {/* LEFT Face */}
                                <div style={{
                                    ...faceCommon, ...windowPattern,
                                    width: depth, height: height,
                                    backgroundColor: wallColor,
                                    transform: `translate(-50%, -50%) translateX(${-width/2}px) rotateY(-90deg)`,
                                    filter: 'brightness(1.05)' // Light source side
                                }}></div>

                                {/* Floating Label */}
                                {(isSelected || isHovered) && (
                                    <div 
                                        className="absolute top-0 left-0"
                                        style={{
                                            transform: `translate3d(0, 0, ${height/2 + 20}px) rotateX(-${viewState.tilt}deg) rotateZ(-${viewState.rotation}deg) scale(${1/viewState.zoom})`,
                                            pointerEvents: 'none'
                                        }}
                                    >
                                        <div className="bg-slate-900/90 backdrop-blur text-white px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap shadow-xl border border-white/20 -translate-x-1/2 -translate-y-full">
                                            {b.label}
                                        </div>
                                        <div className="w-0.5 h-4 bg-slate-900/50 mx-auto -translate-y-full"></div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* --- SIDEBAR --- */}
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
                                        <span className="text-sm font-black text-gray-700">{Math.round(selectedBuilding.h * 10)}m</span>
                                    </div>
                                </div>

                                {onOpenBuilding && (
                                    <button 
                                        onClick={() => onOpenBuilding(selectedBuilding)}
                                        className="w-full py-2 bg-slate-800 text-white rounded-lg text-xs font-bold uppercase tracking-wide hover:bg-slate-700 transition-colors shadow-sm flex items-center justify-center gap-2"
                                    >
                                        <span className="material-symbols-outlined text-sm">visibility</span> Objekt-Dashboard
                                    </button>
                                )}
                                
                                <button 
                                    onClick={() => setSelectedBuildingId(null)}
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
                    <span>Objekte: {allBuildings.length}</span>
                    <span>Grid: {GRID_SIZE}m</span>
                </div>
            </aside>
        </div>
    );
};
