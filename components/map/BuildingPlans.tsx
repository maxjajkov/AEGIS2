
import React, { useState, useMemo, useRef } from 'react';
import { MapBuilding } from '../../types';

interface BuildingPlansProps {
    building: MapBuilding;
}

interface Room {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    type: 'OFFICE' | 'CORRIDOR' | 'WC' | 'STAIRS' | 'TECH' | 'MEETING';
    area: number;
}

export const BuildingPlans: React.FC<BuildingPlansProps> = ({ building }) => {
    const [currentFloor, setCurrentFloor] = useState(0);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [transform, setTransform] = useState({ x: 50, y: 50, k: 1 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const floors = useMemo(() => {
        const f = [];
        const floorCount = Math.floor(building.h);
        f.push({ id: -1, label: 'UG (Keller / Technik)' });
        f.push({ id: 0, label: 'EG (Empfang / Zugang)' });
        for (let i = 1; i < floorCount; i++) {
            f.push({ id: i, label: `${i}. Obergeschoss` });
        }
        return f;
    }, [building.h]);

    const layout = useMemo(() => {
        const rooms: Room[] = [];
        const width = 800;
        const height = 500;
        const padding = 40;
        
        const innerW = width - 2 * padding;
        const innerH = height - 2 * padding;

        rooms.push({ id: 'core', x: 100, y: height/2 - 60, w: 100, h: 120, label: 'Treppenhaus / Aufzug', type: 'STAIRS', area: 45 });

        if (building.type === 'COMMERCIAL' || building.type === 'POLICE' || building.type === 'INFRA') {
            rooms.push({ id: 'corr', x: 200, y: height/2 - 30, w: innerW - 200, h: 60, label: 'Flur', type: 'CORRIDOR', area: 120 });
            
            const topRoomCount = 5;
            const roomW = (innerW - 200) / topRoomCount;
            for(let i=0; i<topRoomCount; i++) {
                rooms.push({ 
                    id: `t-${i}`, x: 200 + i*roomW, y: padding, w: roomW, h: (height/2 - 30) - padding, 
                    label: i === 2 ? 'Konferenz' : `Büro ${currentFloor}0${i+1}`, 
                    type: i === 2 ? 'MEETING' : 'OFFICE',
                    area: 25
                });
            }

            for(let i=0; i<topRoomCount; i++) {
                if (i===0) {
                     rooms.push({ id: `b-wc`, x: 200, y: height/2 + 30, w: roomW, h: (height/2 - 30) - padding, label: 'WC / Sanitär', type: 'WC', area: 15 });
                } else {
                    rooms.push({ 
                        id: `b-${i}`, x: 200 + i*roomW, y: height/2 + 30, w: roomW, h: (height/2 - 30) - padding, 
                        label: `Büro ${currentFloor}0${i+6}`, 
                        type: 'OFFICE',
                        area: 25
                    });
                }
            }

            rooms.push({ id: 'tech', x: padding, y: padding, w: 160, h: height/2 - 60 - padding, label: 'Server / IT', type: 'TECH', area: 30 });
            
        } else {
            rooms.push({ id: 'apt1', x: 200, y: padding, w: 250, h: innerH/2, label: `Wohnung ${currentFloor}.1`, type: 'OFFICE', area: 65 });
            rooms.push({ id: 'apt2', x: 450, y: padding, w: 300, h: innerH/2, label: `Wohnung ${currentFloor}.2`, type: 'OFFICE', area: 75 });
            rooms.push({ id: 'apt3', x: 200, y: height/2, w: 550, h: innerH/2, label: `Wohnung ${currentFloor}.3`, type: 'OFFICE', area: 110 });
            rooms.push({ id: 'common', x: padding, y: padding, w: 160, h: innerH, label: 'Allgemein', type: 'CORRIDOR', area: 50 });
        }

        return rooms;
    }, [building.type, currentFloor]);

    const getRoomColor = (type: string, isSelected: boolean) => {
        if (isSelected) return 'fill-primary/20 stroke-primary stroke-2';
        switch(type) {
            case 'CORRIDOR': return 'fill-gray-100 dark:fill-gray-800 stroke-gray-300 dark:stroke-gray-700';
            case 'STAIRS': return 'fill-gray-200 dark:fill-gray-700 stroke-gray-400 dark:stroke-gray-600';
            case 'WC': return 'fill-blue-50 dark:fill-blue-900/20 stroke-blue-200 dark:stroke-blue-800';
            case 'TECH': return 'fill-red-50 dark:fill-red-900/20 stroke-red-200 dark:stroke-red-800';
            case 'MEETING': return 'fill-purple-50 dark:fill-purple-900/20 stroke-purple-200 dark:stroke-purple-800';
            default: return 'fill-white dark:fill-gray-900 stroke-gray-800 dark:stroke-gray-500';
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            setTransform({
                ...transform,
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => setIsDragging(false);

    const handleWheel = (e: React.WheelEvent) => {
        const zoomIntensity = 0.1;
        const direction = e.deltaY > 0 ? -1 : 1;
        const factor = direction * zoomIntensity;
        let newK = transform.k + factor;
        if (newK < 0.2) newK = 0.2;
        if (newK > 5) newK = 5;

        setTransform(p => ({ ...p, k: newK }));
    };

    return (
        <div className="relative h-full w-full bg-[#f0f2f5] dark:bg-[#121212] overflow-hidden">
            {/* Infinite Grid Background Effect */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
                 style={{ 
                     backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', 
                     backgroundSize: '40px 40px',
                     transform: `translate(${transform.x % 40}px, ${transform.y % 40}px) scale(${transform.k})`
                 }}>
            </div>

            {/* Floating Sidebar */}
            <div className="absolute top-4 left-4 w-72 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl flex flex-col z-10 max-h-[calc(100%-2rem)]">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest mb-1">Stockwerk</h3>
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{building.label}</p>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1 max-h-60">
                    {floors.map(f => (
                        <button
                            key={f.id}
                            onClick={() => { setCurrentFloor(f.id); setSelectedRoom(null); }}
                            className={`w-full text-left px-4 py-2 rounded-lg text-xs font-bold transition-colors flex justify-between items-center ${
                                currentFloor === f.id 
                                ? 'bg-primary text-white shadow-sm' 
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                            }`}
                        >
                            <span>{f.label}</span>
                            {currentFloor === f.id && <span className="material-symbols-outlined text-sm">check</span>}
                        </button>
                    ))}
                </div>

                {selectedRoom && (
                     <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50/50 dark:bg-gray-800/50">
                        <div className="animate-in slide-in-from-bottom-2">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="material-symbols-outlined text-gray-400">meeting_room</span>
                                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase">{selectedRoom.label}</h4>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs pb-1 border-b border-gray-200 dark:border-gray-700">
                                    <span className="text-gray-500">Nutzung</span>
                                    <span className="font-mono font-bold dark:text-gray-300">{selectedRoom.type}</span>
                                </div>
                                <div className="flex justify-between text-xs pb-1 border-b border-gray-200 dark:border-gray-700">
                                    <span className="text-gray-500">Fläche</span>
                                    <span className="font-mono font-bold dark:text-gray-300">{selectedRoom.area} m²</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Status</span>
                                    <span className="font-bold text-green-600">Belegt / Aktiv</span>
                                </div>
                                <button className="w-full mt-2 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-[10px] font-bold rounded flex items-center justify-center gap-2 transition-colors">
                                    <span className="material-symbols-outlined text-sm">list_alt</span>
                                    INVENTAR
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            {/* Toolbar */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-1 flex flex-col shadow-lg">
                    <button onClick={() => setTransform(t => ({...t, k: Math.min(t.k + 0.2, 5)}))} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-500"><span className="material-symbols-outlined text-xl">add</span></button>
                    <button onClick={() => setTransform(t => ({...t, k: Math.max(t.k - 0.2, 0.2)}))} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-500"><span className="material-symbols-outlined text-xl">remove</span></button>
                    <div className="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>
                    <button onClick={() => setTransform({ x: 50, y: 50, k: 1 })} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-500" title="Reset View"><span className="material-symbols-outlined text-xl">center_focus_strong</span></button>
                </div>
            </div>

            {/* Canvas */}
            <div 
                className="w-full h-full cursor-grab active:cursor-grabbing"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
            >
                <svg width="100%" height="100%" className="block select-none">
                    <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
                        {/* Outer Shell */}
                        <rect x="20" y="20" width="760" height="460" fill="white" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" className="dark:fill-[#1e1e1e] text-gray-800 dark:text-gray-600 shadow-2xl" filter="drop-shadow(0px 10px 20px rgba(0,0,0,0.15))" />
                        
                        {/* Rooms */}
                        {layout.map(room => (
                            <g 
                                key={room.id} 
                                onClick={(e) => { e.stopPropagation(); setSelectedRoom(room); }}
                                className="cursor-pointer transition-opacity hover:opacity-80"
                            >
                                <rect 
                                    x={room.x} y={room.y} width={room.w} height={room.h} 
                                    className={`${getRoomColor(room.type, selectedRoom?.id === room.id)} transition-colors duration-200`}
                                    strokeWidth={selectedRoom?.id === room.id ? 3 : 2}
                                />
                                {room.w > 40 && (
                                    <text 
                                        x={room.x + room.w/2} 
                                        y={room.y + room.h/2} 
                                        textAnchor="middle" 
                                        dominantBaseline="middle"
                                        className={`text-[10px] font-bold font-mono pointer-events-none ${selectedRoom?.id === room.id ? 'fill-primary' : 'fill-gray-600 dark:fill-gray-400'}`}
                                    >
                                        {room.label}
                                    </text>
                                )}
                                {/* Icons based on Type */}
                                {room.type === 'STAIRS' && (
                                    <text x={room.x + room.w/2} y={room.y + room.h/2 + 20} textAnchor="middle" className="material-symbols-outlined text-[20px] fill-gray-400 pointer-events-none">stairs</text>
                                )}
                                {room.type === 'WC' && (
                                    <text x={room.x + room.w/2} y={room.y + room.h/2 + 20} textAnchor="middle" className="material-symbols-outlined text-[20px] fill-blue-300 pointer-events-none">wc</text>
                                )}
                                {room.type === 'TECH' && (
                                    <text x={room.x + room.w/2} y={room.y + room.h/2 + 20} textAnchor="middle" className="material-symbols-outlined text-[20px] fill-red-300 pointer-events-none">router</text>
                                )}
                            </g>
                        ))}

                        {/* Safety Symbols (Overlay) */}
                        <g transform="translate(210, 40)">
                            <circle cx="0" cy="0" r="6" fill="#ef4444" />
                            <text x="0" y="3" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">!</text>
                        </g>
                        <g transform="translate(750, 250)">
                            <circle cx="0" cy="0" r="8" fill="#10b981" />
                            <text x="0" y="4" textAnchor="middle" fontSize="10" className="material-symbols-outlined fill-white">emergency_exit</text>
                        </g>
                    </g>
                </svg>
            </div>
        </div>
    );
};
