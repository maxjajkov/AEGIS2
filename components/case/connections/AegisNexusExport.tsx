
import React, { useState, useEffect, useRef } from 'react';
import { Case } from '../../../types';
import { EXTERNAL_CASES_MOCK } from './ExternalExportSystem';

interface AegisNexusExportProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (fallId: string, exportedEntityIds: string[]) => void;
    sourceCase: Case;
}

export const AegisNexusExport: React.FC<AegisNexusExportProps> = ({ isOpen, onClose, onComplete, sourceCase }) => {
    const [phase, setPhase] = useState<'STARTUP' | 'INTERFACE'>('STARTUP');
    const [progress, setProgress] = useState(0);
    
    // Window Position State
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragOffset = useRef({ x: 0, y: 0 });

    // Nexus UI State
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFallId, setSelectedFallId] = useState<string | null>(sourceCase.externalTargetFallId || null);
    const [selectedEntities, setSelectedEntities] = useState<Set<string>>(new Set(sourceCase.exportedEntityIds || []));
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setPhase('STARTUP');
            setProgress(0);
            setPosition({ x: 0, y: 0 }); // Reset to center
            
            // Longer, steady loading sequence (3 seconds)
            const duration = 3000;
            const intervalTime = 50;
            const step = 100 / (duration / intervalTime);
            
            const timer = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(timer);
                        setTimeout(() => setPhase('INTERFACE'), 500);
                        return 100;
                    }
                    return prev + step;
                });
            }, intervalTime);

            return () => clearInterval(timer);
        }
    }, [isOpen]);

    // Drag Logic
    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        dragOffset.current = {
            x: e.clientX - position.x,
            y: e.clientY - position.y
        };
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            setPosition({
                x: e.clientX - dragOffset.current.x,
                y: e.clientY - dragOffset.current.y
            });
        };
        const handleMouseUp = () => setIsDragging(false);

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging]);

    const handleToggleEntity = (id: string) => {
        const next = new Set(selectedEntities);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelectedEntities(next);
    };

    const handleConfirm = () => {
        if (!selectedFallId) return;
        setIsSaving(true);
        setTimeout(() => {
            onComplete(selectedFallId, Array.from(selectedEntities));
            setIsSaving(false);
        }, 1200);
    };

    const filteredCases = EXTERNAL_CASES_MOCK.filter(f => 
        f.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        f.reference.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isOpen) return null;

    // Common Window Style Classes
    const windowBaseClass = "bg-[#f3f3f3] dark:bg-[#1e1e1e] border border-[#999] dark:border-[#444] shadow-2xl flex flex-col overflow-hidden select-none";
    const titleBarClass = "h-8 bg-gradient-to-b from-[#ffffff] to-[#e1e1e1] dark:from-[#333] dark:to-[#222] border-b border-[#ccc] dark:border-[#111] flex items-center justify-between px-3 cursor-default shrink-0";

    // --- PHASE 1: STARTUP (Square, no buttons) ---
    if (phase === 'STARTUP') {
        return (
            <div className="fixed inset-0 z-[120] flex items-center justify-center">
                <div 
                    className={`${windowBaseClass} w-80 aspect-square border-2 border-slate-700`}
                    style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
                >
                    <div className={titleBarClass} onMouseDown={handleMouseDown}>
                        <div className="flex items-center gap-2">
                             <span className="material-symbols-outlined text-sm text-slate-500">hub</span>
                             <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">NEXUS Launch</span>
                        </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col items-center justify-center p-10 bg-[#0a0a0a] relative">
                         {/* Professional Background Accent */}
                        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, #4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                        
                        <div className="size-20 bg-indigo-600 flex items-center justify-center text-white mb-8 shadow-2xl">
                            <span className="material-symbols-outlined text-5xl">hub</span>
                        </div>
                        
                        <h2 className="text-lg font-black text-white uppercase tracking-[0.3em] mb-12">AEGIS NEXUS</h2>
                        
                        <div className="w-full space-y-2">
                            <div className="h-1.5 w-full bg-slate-800">
                                <div 
                                    className="h-full bg-indigo-500 transition-all duration-100 ease-linear shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">System Link...</span>
                                <span className="text-[8px] font-mono text-indigo-400">{Math.round(progress)}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- PHASE 2: MAIN INTERFACE (Windows Window Style) ---
    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/20">
            <div 
                className={`${windowBaseClass} w-full max-w-5xl h-[700px]`}
                style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
            >
                {/* WINDOW TITLE BAR */}
                <div className={titleBarClass} onMouseDown={handleMouseDown}>
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm text-indigo-600">hub</span>
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">AEGIS NEXUS - Externer Datentransfer</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button className="size-6 hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center text-slate-500">
                            <span className="material-symbols-outlined text-sm">minimize</span>
                        </button>
                        <button className="size-6 hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center text-slate-500">
                            <span className="material-symbols-outlined text-sm">check_box_outline_blank</span>
                        </button>
                        <button 
                            onClick={onClose}
                            className="size-6 hover:bg-red-600 hover:text-white flex items-center justify-center text-slate-500 transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                    </div>
                </div>

                {/* CONTENT AREA */}
                <div className="flex-1 flex overflow-hidden bg-white dark:bg-[#0d1117]">
                    
                    {/* LEFT: Case Selection */}
                    <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 bg-slate-50 dark:bg-black/20">
                        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Ziel-Vorgang suchen</label>
                            <div className="relative">
                                <span className="material-symbols-outlined absolute left-2.5 top-2 text-slate-400 text-lg">search</span>
                                <input 
                                    className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                                    placeholder="Referenz..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                            {filteredCases.map(f => (
                                <button 
                                    key={f.id}
                                    onClick={() => setSelectedFallId(f.id)}
                                    className={`w-full text-left p-3 transition-all border ${
                                        selectedFallId === f.id 
                                        ? 'bg-indigo-600 border-indigo-400 text-white' 
                                        : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className={`text-[9px] font-bold uppercase ${selectedFallId === f.id ? 'text-indigo-100' : 'text-indigo-600'}`}>{f.type}</div>
                                    <div className="text-sm font-bold truncate">{f.title}</div>
                                    <div className={`text-[10px] font-mono ${selectedFallId === f.id ? 'text-indigo-200' : 'text-slate-400'}`}>{f.reference}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT: Object Mapping */}
                    <div className="flex-1 flex flex-col bg-white dark:bg-[#0d1117]">
                        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-black/10">
                            <div className="text-xs font-bold text-slate-500 flex items-center gap-2">
                                <span className="uppercase tracking-widest">Quelle:</span>
                                <span className="font-mono text-slate-900 dark:text-slate-200">{sourceCase.number}</span>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={onClose} className="px-4 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors uppercase">Abbrechen</button>
                                <button 
                                    onClick={handleConfirm}
                                    disabled={!selectedFallId || isSaving}
                                    className="px-6 py-1.5 bg-indigo-600 text-white font-bold text-xs uppercase shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center gap-2"
                                >
                                    {isSaving ? <span className="size-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'Export bestätigen'}
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-6">Objekt-Mapping</h2>
                            
                            <div className="space-y-8">
                                {/* Persons Section */}
                                {(sourceCase.people || []).length > 0 && (
                                    <div>
                                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 border-b pb-2">Personen</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {sourceCase.people!.map(p => (
                                                <label 
                                                    key={p.id} 
                                                    className={`flex items-center gap-3 p-4 border cursor-pointer transition-all ${selectedEntities.has(p.id) ? 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'}`}
                                                >
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedEntities.has(p.id)}
                                                        onChange={() => handleToggleEntity(p.id)}
                                                        className="rounded text-indigo-600 border-slate-300"
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{p.lastName}, {p.firstName}</p>
                                                        <p className="text-[10px] text-slate-500 uppercase">{p.role}</p>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Items Section */}
                                {(sourceCase.items || []).length > 0 && (
                                    <div>
                                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 border-b pb-2">Gegenstände</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {sourceCase.items!.map(i => (
                                                <label 
                                                    key={i.id} 
                                                    className={`flex items-center gap-3 p-4 border cursor-pointer transition-all ${selectedEntities.has(i.id) ? 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'}`}
                                                >
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedEntities.has(i.id)}
                                                        onChange={() => handleToggleEntity(i.id)}
                                                        className="rounded text-indigo-600 border-slate-300"
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{i.name}</p>
                                                        <p className="text-[10px] text-slate-500 uppercase">{i.category}</p>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* STATUS FOOTER */}
                <div className="h-6 bg-slate-100 dark:bg-black border-t border-slate-300 dark:border-slate-800 px-3 flex items-center justify-between text-[9px] text-slate-500 uppercase font-bold shrink-0">
                    <div className="flex items-center gap-4">
                        <span>Status: Bereit</span>
                        <span>Region: NRW-ZENTRAL</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-green-500"></span>
                        <span>Gateway verbunden (AES-256)</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
