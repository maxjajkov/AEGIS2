
import React from 'react';
import { MapBuilding, MAP_GRID_SIZE } from './MapObjects';

interface BuildingPreviewProps {
    building: MapBuilding;
    size?: number; // Size of the container in px
}

export const BuildingPreview: React.FC<BuildingPreviewProps> = ({ building, size = 120 }) => {
    // Calculate Dimensions relative to grid size but scaled down slightly for preview
    const scale = 0.6; 
    const width = MAP_GRID_SIZE * (building.width || 1) * scale;
    const depth = MAP_GRID_SIZE * (building.depth || 1) * scale;
    const height = building.h * 24 * scale;

    // Styling logic (Must match MapRenderer for consistency)
    let wallColor = '#cbd5e1'; 
    let roofColor = '#e2e8f0'; 

    if (building.type === 'POLICE') { 
        wallColor = '#34d399'; roofColor = '#a7f3d0';
    } else if (building.type === 'INFRA') { 
        wallColor = '#f87171'; roofColor = '#fca5a5';
    } else if (building.type === 'COMMERCIAL') { 
        wallColor = '#60a5fa'; roofColor = '#bfdbfe';
    }

    const faceStyle: React.CSSProperties = {
        position: 'absolute',
        backfaceVisibility: 'hidden',
        outline: `1px solid ${wallColor}`,
        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)',
        transition: 'all 0.3s'
    };

    return (
        <div 
            className="relative flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-inner overflow-hidden"
            style={{ width: size, height: size, perspective: '600px' }}
        >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5 pointer-events-none"></div>
            
            {/* Rotating Wrapper */}
            <div 
                className="relative preserve-3d animate-[spin_12s_linear_infinite]"
                style={{ 
                    transformStyle: 'preserve-3d',
                    transform: `rotateX(60deg) rotateZ(45deg)`, 
                }}
            >
                {/* Center Point */}
                <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
                    
                    {/* Shadow */}
                    <div 
                        className="absolute bg-black/20 blur-md rounded-full"
                        style={{
                            width: Math.max(width, depth) * 1.5,
                            height: Math.max(width, depth) * 1.5,
                            transform: `translate(-50%, -50%) translateZ(-10px)`,
                        }}
                    />

                    {/* ROOF */}
                    <div style={{
                        position: 'absolute',
                        width: width, height: depth,
                        backgroundColor: roofColor,
                        transform: `translate(-50%, -50%) translateZ(${height}px)`,
                        border: `1px solid white`,
                        backfaceVisibility: 'hidden',
                    }}>
                        {building.type === 'POLICE' && (
                            <div className="w-full h-full flex items-center justify-center text-[6px] font-bold text-green-800 tracking-widest opacity-50 rotate-90">
                                POL
                            </div>
                        )}
                    </div>

                    {/* FRONT (South) */}
                    <div style={{
                        ...faceStyle,
                        width: width, height: height,
                        backgroundColor: wallColor,
                        transform: `translate(-50%, -50%) translateY(${depth/2}px) rotateX(-90deg) translateY(${height/2}px)`,
                        filter: 'brightness(0.95)',
                    }} />

                    {/* BACK (North) */}
                    <div style={{
                        ...faceStyle,
                        width: width, height: height,
                        backgroundColor: wallColor,
                        transform: `translate(-50%, -50%) translateY(${-depth/2}px) rotateX(90deg) translateY(${height/2}px) rotateZ(180deg)`,
                        filter: 'brightness(0.7)',
                    }} />

                    {/* RIGHT (East) */}
                    <div style={{
                        ...faceStyle,
                        width: depth, height: height,
                        backgroundColor: wallColor,
                        transform: `translate(-50%, -50%) translateX(${width/2}px) rotateY(90deg) translateY(${height/2}px)`,
                        filter: 'brightness(0.85)',
                    }} />

                    {/* LEFT (West) */}
                    <div style={{
                        ...faceStyle,
                        width: depth, height: height,
                        backgroundColor: wallColor,
                        transform: `translate(-50%, -50%) translateX(${-width/2}px) rotateY(-90deg) translateY(${height/2}px)`,
                        filter: 'brightness(1.05)',
                    }} />

                </div>
            </div>
            
            {/* Status Indicator Overlay */}
            <div className={`absolute top-2 right-2 size-2 rounded-full ${building.riskLevel === 'HIGH' ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
        </div>
    );
};
