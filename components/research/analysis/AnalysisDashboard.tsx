
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Case, OpenCase, Person, Item, Location } from '../../../types';

interface AnalysisDashboardProps {
    cases: Case[];
    openCases: OpenCase[];
    onExit?: () => void;
}

// --- Types for the Knowledge Graph ---

type NodeType = 'CASE' | 'PERSON' | 'OBJECT' | 'LOCATION' | 'EVENT';

interface GraphNode {
    id: string;
    label: string;
    subLabel?: string;
    type: NodeType;
    riskScore: number; // 0-100
    x: number;
    y: number;
    data: any;
    connections: string[]; // IDs of connected nodes
}

interface GraphLink {
    source: string;
    target: string;
    label: string;
    strength: number; // 1-3 (visual thickness)
}

// --- Helper Functions ---

const getNodeColor = (type: NodeType) => {
    switch (type) {
        case 'CASE': return '#2563eb'; // Blue-600
        case 'PERSON': return '#059669'; // Emerald-600
        case 'OBJECT': return '#d97706'; // Amber-600
        case 'LOCATION': return '#dc2626'; // Red-600
        case 'EVENT': return '#7c3aed'; // Violet-600
        default: return '#4b5563';
    }
};

const getNodeIcon = (type: NodeType) => {
    switch (type) {
        case 'CASE': return 'folder_shared';
        case 'PERSON': return 'person';
        case 'OBJECT': return 'token';
        case 'LOCATION': return 'hub';
        case 'EVENT': return 'event';
        default: return 'circle';
    }
};

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ cases, openCases, onExit }) => {
    // --- State ---
    const [viewMode, setViewMode] = useState<'GRAPH' | 'GEO' | 'TIMELINE'>('GRAPH');
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [transform, setTransform] = useState({ x: 0, y: 0, k: 0.8 }); // Zoom/Pan
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const canvasRef = useRef<HTMLDivElement>(null);

    // --- Data Processing (The "Brain") ---
    
    const { nodes, links } = useMemo(() => {
        const n: GraphNode[] = [];
        const l: GraphLink[] = [];
        const addedIds = new Set<string>();

        // 1. Process Cases (Central Nodes)
        cases.forEach((c, idx) => {
            const caseNodeId = `c-${c.id}`;
            n.push({
                id: caseNodeId,
                label: c.number,
                subLabel: c.delict,
                type: 'CASE',
                riskScore: c.priority === 'Sofort' ? 90 : c.priority === 'Hoch' ? 70 : 30,
                x: 800 + (idx * 150), // Initial scatter
                y: 600 + (Math.sin(idx) * 150),
                data: c,
                connections: []
            });
            addedIds.add(caseNodeId);

            // 2. Process People
            c.people?.forEach((p, pIdx) => {
                const pId = `p-${p.id}`;
                if (!addedIds.has(pId)) {
                    n.push({
                        id: pId,
                        label: `${p.lastName}, ${p.firstName}`,
                        subLabel: p.role,
                        type: 'PERSON',
                        riskScore: p.role === 'Beschuldigter' ? 85 : 10,
                        x: 800 + (idx * 150) + (Math.cos(pIdx) * 120),
                        y: 600 + (Math.sin(idx) * 150) + (Math.sin(pIdx) * 120),
                        data: p,
                        connections: []
                    });
                    addedIds.add(pId);
                }
                // Link Person to Case
                l.push({ source: caseNodeId, target: pId, label: p.role, strength: 2 });
            });

            // 3. Process Items (High Value only to keep graph clean)
            c.items?.forEach((i, iIdx) => {
                if (i.category === 'Fahrzeug' || i.category === 'Tatmittel') {
                    const iId = `i-${i.id}`;
                    if (!addedIds.has(iId)) {
                        n.push({
                            id: iId,
                            label: i.name,
                            subLabel: i.type || i.category,
                            type: 'OBJECT',
                            riskScore: 50,
                            x: 800 + (idx * 150) + (Math.cos(iIdx + 2) * 180),
                            y: 600 + (Math.sin(idx) * 150) + (Math.sin(iIdx + 2) * 180),
                            data: i,
                            connections: []
                        });
                        addedIds.add(iId);
                    }
                    l.push({ source: caseNodeId, target: iId, label: 'Asservat', strength: 1 });
                }
            });
            
            // 4. Process Connections (Cross-Case Links)
            c.connections?.forEach(conn => {
                // Simplified: We assume connections in `c.connections` refer to IDs that might exist in our node list
                // Real implementation would need robust ID resolution
            });
        });

        // Filter by Search
        const filteredNodes = searchQuery ? n.filter(node => 
            node.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
            node.subLabel?.toLowerCase().includes(searchQuery.toLowerCase())
        ) : n;

        // If filtering, only show links between visible nodes
        const nodeIds = new Set(filteredNodes.map(node => node.id));
        const filteredLinks = l.filter(link => nodeIds.has(link.source) && nodeIds.has(link.target));

        return { nodes: filteredNodes, links: filteredLinks };
    }, [cases, searchQuery]);

    // --- Interaction Handlers ---

    const handleWheel = (e: React.WheelEvent) => {
        const scaleChange = -e.deltaY * 0.001;
        setTransform(prev => ({
            ...prev,
            k: Math.min(Math.max(0.2, prev.k + scaleChange), 4)
        }));
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        setTransform(prev => ({
            ...prev,
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y
        }));
    };

    const handleMouseUp = () => setIsDragging(false);

    // Selected Node Data
    const selectedNode = nodes.find(n => n.id === selectedNodeId);

    return (
        <div className="flex flex-col h-full w-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans overflow-hidden relative">
            
            {/* --- TOP BAR: LIGHT PROFESSIONAL HEADER --- */}
            <div className="h-16 border-b border-gray-200 dark:border-gray-800 flex items-center px-6 gap-6 bg-white dark:bg-gray-800 shrink-0 z-20 shadow-sm w-full">
                <div className="flex items-center gap-3">
                    <div className="size-10 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-600/20 flex items-center justify-center text-white">
                        <span className="material-symbols-outlined text-2xl">hub</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-black text-gray-900 dark:text-white leading-none tracking-tight">AEGIS<span className="text-indigo-600">ANALYTICS</span></h1>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Intelligence Platform</p>
                    </div>
                </div>
                
                <div className="h-8 w-px bg-gray-200 dark:bg-gray-700"></div>

                {/* Search Bar */}
                <div className="flex-1 relative max-w-2xl">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400">search</span>
                    <input 
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-900 border-none rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white placeholder-gray-500"
                        placeholder="Durchsuche Entitäten, Aktenzeichen und Beziehungen..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-2">
                     <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors shadow-sm">
                         <span className="material-symbols-outlined text-sm">filter_list</span> Filter
                     </button>
                     <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors shadow-sm">
                         <span className="material-symbols-outlined text-sm">save</span> Ansicht speichern
                     </button>
                     <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-2"></div>
                     <button 
                        onClick={onExit}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-bold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                     >
                         <span className="material-symbols-outlined text-sm">close</span> Schließen
                     </button>
                </div>
            </div>

            {/* --- MAIN WORKSPACE --- */}
            <div className="flex-1 flex overflow-hidden relative w-full">
                
                {/* LEFT SIDEBAR: ENTITY LIST (LIGHT) */}
                <div className="w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col shrink-0 z-10">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                        <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Aktive Objekte</span>
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full font-bold">{nodes.length}</span>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                        {nodes.map(node => (
                            <div 
                                key={node.id}
                                onClick={() => setSelectedNodeId(node.id)}
                                className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer border transition-all ${
                                    selectedNodeId === node.id 
                                    ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 shadow-sm' 
                                    : 'bg-white dark:bg-gray-800 border-transparent hover:bg-gray-50 dark:hover:bg-gray-700'
                                }`}
                            >
                                <div 
                                    className="size-8 rounded-lg flex items-center justify-center border shadow-sm" 
                                    style={{ 
                                        backgroundColor: selectedNodeId === node.id ? 'white' : '#f9fafb',
                                        color: getNodeColor(node.type),
                                        borderColor: selectedNodeId === node.id ? getNodeColor(node.type) : '#e5e7eb'
                                    }}
                                >
                                    <span className="material-symbols-outlined text-lg">{getNodeIcon(node.type)}</span>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-gray-900 dark:text-white truncate">{node.label}</div>
                                    <div className="text-[10px] text-gray-500 truncate">{node.subLabel}</div>
                                </div>
                                {node.riskScore > 70 && <span className="size-2 rounded-full bg-red-500 animate-pulse"></span>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* CENTER: CANVAS (LIGHT GRID) */}
                <div 
                    ref={canvasRef}
                    className="flex-1 relative overflow-hidden bg-gray-50 dark:bg-gray-950 cursor-grab active:cursor-grabbing w-full"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onWheel={handleWheel}
                    style={{ 
                        backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', 
                        backgroundSize: '30px 30px',
                        backgroundPosition: `${transform.x}px ${transform.y}px`
                    }}
                >
                    <svg className="w-full h-full pointer-events-none">
                        <defs>
                            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
                                <polygon points="0 0, 10 3.5, 0 7" fill="#9ca3af" />
                            </marker>
                        </defs>
                        <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
                            {/* Links */}
                            {links.map((link, i) => {
                                const source = nodes.find(n => n.id === link.source);
                                const target = nodes.find(n => n.id === link.target);
                                if (!source || !target) return null;
                                return (
                                    <g key={i}>
                                        <line 
                                            x1={source.x} y1={source.y}
                                            x2={target.x} y2={target.y}
                                            stroke="#cbd5e1"
                                            strokeWidth={link.strength}
                                        />
                                        <circle cx={(source.x + target.x)/2} cy={(source.y + target.y)/2} r="3" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
                                    </g>
                                );
                            })}
                            
                            {/* Nodes */}
                            {nodes.map(node => (
                                <g 
                                    key={node.id} 
                                    transform={`translate(${node.x}, ${node.y})`}
                                    className="pointer-events-auto cursor-pointer transition-opacity duration-300"
                                    onClick={(e) => { e.stopPropagation(); setSelectedNodeId(node.id); }}
                                    opacity={selectedNodeId && selectedNodeId !== node.id && !links.some(l => (l.source === node.id && l.target === selectedNodeId) || (l.target === node.id && l.source === selectedNodeId)) ? 0.3 : 1}
                                >
                                    {/* Selection Ring */}
                                    {selectedNodeId === node.id && (
                                        <circle r="32" fill="none" stroke={getNodeColor(node.type)} strokeWidth="2" strokeOpacity="0.5" className="animate-pulse" />
                                    )}
                                    
                                    {/* Node Body */}
                                    <circle r="24" fill="white" stroke={getNodeColor(node.type)} strokeWidth="3" className="shadow-md" />
                                    
                                    {/* Icon */}
                                    <foreignObject x="-12" y="-12" width="24" height="24" className="pointer-events-none">
                                        <div className="flex items-center justify-center w-full h-full" style={{ color: getNodeColor(node.type) }}>
                                            <span className="material-symbols-outlined text-xl">{getNodeIcon(node.type)}</span>
                                        </div>
                                    </foreignObject>

                                    {/* Label Background */}
                                    <rect x="-60" y="32" width="120" height="16" rx="4" fill="white" stroke="#e5e7eb" strokeWidth="1" className="shadow-sm" />
                                    
                                    {/* Label Text */}
                                    <text y="43" textAnchor="middle" fill="#374151" fontSize="9" fontWeight="bold" fontFamily="sans-serif" className="select-none pointer-events-none">{node.label}</text>
                                </g>
                            ))}
                        </g>
                    </svg>

                    {/* HUD: Zoom Controls */}
                    <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-30">
                        <div className="bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg flex flex-col">
                            <button onClick={() => setTransform({x:0, y:0, k: 0.8})} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><span className="material-symbols-outlined">center_focus_strong</span></button>
                            <div className="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>
                            <button onClick={() => setTransform(t => ({...t, k: t.k * 1.2}))} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><span className="material-symbols-outlined">add</span></button>
                            <button onClick={() => setTransform(t => ({...t, k: t.k * 0.8}))} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><span className="material-symbols-outlined">remove</span></button>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDEBAR: INSPECTOR (LIGHT) */}
                <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col shrink-0 z-10 shadow-xl">
                    <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
                        <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Inspektor</h2>
                        <div className="flex items-center gap-2">
                             <div className={`size-2.5 rounded-full ${selectedNode ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                             <span className="text-sm font-bold text-gray-900 dark:text-white truncate">{selectedNode ? selectedNode.label : 'Keine Auswahl'}</span>
                        </div>
                    </div>

                    {selectedNode ? (
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
                            
                            {/* Key Properties */}
                            <div className="space-y-3 bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                                <div className="flex justify-between items-center text-xs pb-2 border-b border-gray-200 dark:border-gray-700">
                                    <span className="text-gray-500 font-medium">Objekttyp</span>
                                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedNode.type}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs pb-2 border-b border-gray-200 dark:border-gray-700">
                                    <span className="text-gray-500 font-medium">System-ID</span>
                                    <span className="font-mono text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">{selectedNode.id}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-500 font-medium">Risikowert</span>
                                    <span className={`font-black ${selectedNode.riskScore > 70 ? 'text-red-600' : 'text-green-600'}`}>{selectedNode.riskScore}/100</span>
                                </div>
                            </div>

                            {/* AI Insights Card */}
                            <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800 border border-indigo-100 dark:border-indigo-800 p-4 rounded-xl relative overflow-hidden shadow-sm">
                                <div className="flex items-center gap-2 mb-2 text-indigo-700 dark:text-indigo-300">
                                    <span className="material-symbols-outlined text-lg">auto_awesome</span>
                                    <h3 className="text-[10px] font-bold uppercase tracking-widest">KI-Analyse</h3>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-medium">
                                    Objekt weist <span className="text-indigo-600 dark:text-indigo-400 font-bold">hohe Konnektivität</span> zu bekannten Intensivtätern auf.
                                    Muster deutet auf organisierte Struktur hin.
                                </p>
                            </div>

                            {/* Connected Entities */}
                            <div>
                                <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 pl-1">Verknüpfungen ({links.filter(l => l.source === selectedNode.id || l.target === selectedNode.id).length})</h3>
                                <div className="space-y-2">
                                    {links
                                        .filter(l => l.source === selectedNode.id || l.target === selectedNode.id)
                                        .map((l, i) => {
                                            const otherId = l.source === selectedNode.id ? l.target : l.source;
                                            const otherNode = nodes.find(n => n.id === otherId);
                                            if (!otherNode) return null;
                                            return (
                                                <div key={i} className="flex items-center justify-between p-2.5 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-indigo-300 transition-colors cursor-pointer group shadow-sm" onClick={() => setSelectedNodeId(otherId)}>
                                                    <div className="flex items-center gap-2">
                                                        <span className="material-symbols-outlined text-gray-400 text-sm">{getNodeIcon(otherNode.type)}</span>
                                                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300 truncate w-32 group-hover:text-indigo-600">{otherNode.label}</span>
                                                    </div>
                                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700 px-1.5 py-0.5 rounded">{l.label}</span>
                                                </div>
                                            );
                                        })
                                    }
                                </div>
                            </div>

                            <div className="pt-6 mt-auto">
                                <button className="w-full py-3 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-gray-900 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                                    AKTE ÖFFNEN
                                </button>
                            </div>

                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                            <div className="size-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                                <span className="material-symbols-outlined text-3xl text-gray-300 dark:text-gray-500">data_object</span>
                            </div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Wählen Sie ein Objekt im Graphen aus, um Details anzuzeigen.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
