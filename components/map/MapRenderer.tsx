
import React, { useRef, useState } from 'react';
import { MapBuilding, MAP_GRID_SIZE } from './MapObjects';

interface MapRendererProps {
    buildings: MapBuilding[];
    selectedId: string | null;
    hoveredId: string | null;
    onBuildingClick: (id: string, e: React.MouseEvent) => void;
    onBuildingHover: (id: string | null) => void;
    viewState: {
        rotation: number;
        tilt: number;
        zoom: number;
        panX: number;
        panY: number;
    };
    setViewMode: React.Dispatch<React.SetStateAction<any>>; // Setter for viewState
}

// 3D Cube Component
const BuildingCube: React.FC<{
    building: MapBuilding;
    isSelected: boolean;
    isHovered: boolean;
    viewState: any;
    onClick: (e: React.MouseEvent) => void;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
}> = ({ building, isSelected, isHovered, viewState, onClick, onMouseEnter, onMouseLeave }) => {
    
    // Calculate Dimensions
    const width = MAP_GRID_SIZE * (building.width || 1) * 0.8;
    const depth = MAP_GRID_SIZE * (building.depth || 1) * 0.8;
    const height = building.h * 24;
    
    // Position
    const x = building.x * MAP_GRID_SIZE;
    const y = building.y * MAP_GRID_SIZE;

    // Styling logic
    let wallColor = '#cbd5e1'; // Default Gray
    let roofColor = '#e2e8f0'; 
    let highlightColor = null;

    if (building.type === 'POLICE') { 
        wallColor = '#34d399'; roofColor = '#a7f3d0';
    } else if (building.type === 'INFRA') { 
        wallColor = '#f87171'; roofColor = '#fca5a5';
    } else if (building.type === 'COMMERCIAL') { 
        wallColor = '#60a5fa'; roofColor = '#bfdbfe';
    }

    if (isSelected) highlightColor = '#2563eb'; // Strong Blue
    if (isHovered && !isSelected) highlightColor = '#93c5fd'; // Light Blue

    const finalWallColor = highlightColor || wallColor;
    const finalRoofColor = highlightColor ? '#ffffff' : roofColor;

    // Lift effect on selection
    const lift = isSelected ? 20 : isHovered ? 10 : 0;
    
    // Common styles for faces to prevent gaps (stitching with outline)
    const faceCommon: React.CSSProperties = {
        position: 'absolute',
        backfaceVisibility: 'hidden',
        // Outline acts as a "grout" to fill subpixel gaps between CSS 3D planes
        outline: `1px solid ${finalWallColor}`,
    };

    // Selection border uses inset box-shadow to avoid dimension changes
    const selectionShadow = isSelected ? 'inset 0 0 0 2px #fff' : 'none';
    const roofSelectionShadow = isSelected ? 'inset 0 0 0 2px #2563eb' : 'inset 0 0 10px rgba(0,0,0,0.05)';

    return (
        <div
            onClick={(e) => { e.stopPropagation(); onClick(e); }}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="absolute transition-transform duration-300 ease-out cursor-pointer"
            style={{
                transformStyle: 'preserve-3d',
                transform: `translate3d(${x}px, ${y}px, ${lift}px)`,
                width: 0, height: 0 // Center point
            }}
        >
            {/* Shadow */}
            <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/30 rounded-lg blur-md transition-all duration-300"
                style={{
                    width: width * 1.2, 
                    height: depth * 1.2,
                    transform: `translateZ(${-lift + 1}px)`, // Stay on ground
                    opacity: 1 - lift/60
                }}
            />

            {/* CUBE FACES */}
            
            {/* ROOF (Top) */}
            <div style={{
                position: 'absolute',
                width: width, height: depth,
                backgroundColor: finalRoofColor,
                transform: `translate(-50%, -50%) translateZ(${height}px)`,
                outline: `1px solid ${finalRoofColor}`,
                boxShadow: roofSelectionShadow,
                backfaceVisibility: 'hidden',
            }}>
                {building.type === 'POLICE' && <div className="w-full h-full flex items-center justify-center text-[8px] font-bold text-green-800 tracking-widest opacity-50">POL</div>}
            </div>

            {/* SOUTH FACE (Front) */}
            <div style={{
                ...faceCommon,
                width: width, height: height,
                backgroundColor: finalWallColor,
                transform: `translate(-50%, -50%) translateY(${depth/2}px) rotateX(-90deg) translateY(${height/2}px)`,
                filter: 'brightness(0.95)',
                boxShadow: selectionShadow,
            }} />

            {/* NORTH FACE (Back) */}
            <div style={{
                ...faceCommon,
                width: width, height: height,
                backgroundColor: finalWallColor,
                transform: `translate(-50%, -50%) translateY(${-depth/2}px) rotateX(90deg) translateY(${height/2}px) rotateZ(180deg)`,
                filter: 'brightness(0.7)', 
                boxShadow: selectionShadow,
            }} />

            {/* EAST FACE (Right) */}
            <div style={{
                ...faceCommon,
                width: depth, height: height,
                backgroundColor: finalWallColor,
                transform: `translate(-50%, -50%) translateX(${width/2}px) rotateY(90deg) translateY(${height/2}px)`,
                filter: 'brightness(0.85)',
                boxShadow: selectionShadow,
            }} />

            {/* WEST FACE (Left) */}
            <div style={{
                ...faceCommon,
                width: depth, height: height,
                backgroundColor: finalWallColor,
                transform: `translate(-50%, -50%) translateX(${-width/2}px) rotateY(-90deg) translateY(${height/2}px)`,
                filter: 'brightness(1.05)',
                boxShadow: selectionShadow,
            }} />

            {/* Floating Label */}
            {(isSelected || isHovered) && (
                <div 
                    className="absolute top-0 left-0 z-50"
                    style={{
                        transform: `translate3d(0, 0, ${height + 20 + lift}px) 
                                    rotateX(-${viewState.tilt}deg) 
                                    rotateZ(-${viewState.rotation}deg) 
                                    scale(${1/viewState.zoom})`,
                        pointerEvents: 'none'
                    }}
                >
                    <div className="bg-slate-900/90 backdrop-blur text-white px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap shadow-xl border border-white/20 -translate-x-1/2 -translate-y-full">
                        {building.label}
                    </div>
                    <div className="w-0.5 h-4 bg-slate-900/50 mx-auto -translate-y-full"></div>
                </div>
            )}
        </div>
    );
};

export const MapRenderer: React.FC<MapRendererProps> = ({ 
    buildings, selectedId, hoveredId, onBuildingClick, onBuildingHover, viewState, setViewMode 
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [dragMode, setDragMode] = useState<'ROTATE' | 'PAN'>('ROTATE');

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX, y: e.clientY });
        setDragMode(e.button === 2 || e.ctrlKey ? 'PAN' : 'ROTATE');
        e.preventDefault(); 
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        const deltaX = e.clientX - dragStart.x;
        const deltaY = e.clientY - dragStart.y;

        setViewMode((prev: any) => {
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

    const handleWheel = (e: React.WheelEvent) => {
        setViewMode((prev: any) => ({
            ...prev,
            zoom: Math.min(Math.max(prev.zoom - e.deltaY * 0.001, 0.3), 3)
        }));
    };

    return (
        <div 
            ref={containerRef}
            className="flex-1 overflow-hidden relative cursor-move bg-[#eef2f6]"
            style={{
                perspective: '1200px',
                backgroundImage: 'radial-gradient(circle at center, #ffffff 0%, #eef2f6 100%)'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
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
                {/* Ground Plane */}
                <div 
                    className="absolute bg-white"
                    style={{
                        width: '6000px', height: '6000px',
                        top: '-3000px', left: '-3000px',
                        transform: 'translateZ(0)',
                        backgroundImage: `
                            linear-gradient(#cbd5e1 1px, transparent 1px), 
                            linear-gradient(90deg, #cbd5e1 1px, transparent 1px)
                        `,
                        backgroundSize: `${MAP_GRID_SIZE}px ${MAP_GRID_SIZE}px`,
                        backfaceVisibility: 'hidden',
                        maskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)',
                        WebkitMaskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)'
                    }}
                />

                {/* Buildings */}
                {buildings.map(b => (
                    <BuildingCube 
                        key={b.id}
                        building={b}
                        isSelected={b.id === selectedId}
                        isHovered={b.id === hoveredId}
                        viewState={viewState}
                        onClick={(e) => onBuildingClick(b.id, e)}
                        onMouseEnter={() => onBuildingHover(b.id)}
                        onMouseLeave={() => onBuildingHover(null)}
                    />
                ))}
            </div>
        </div>
    );
};
