
import React, { useState, useEffect, useRef } from 'react';
import { Person, Item, Institution, Connection, Case, Location, Event, Evidence, Trace } from '../../types';

interface NetworkGraphProps {
  currentEntity: Person | Item | Institution | Case | Location | Event | Evidence | Trace;
  connections: Connection[];
  availablePeople: Person[];
  availableItems: Item[];
  availableInstitutions: Institution[];
}

interface Node {
    id: string;
    label: string;
    type: 'person' | 'item' | 'institution' | 'location' | 'event' | 'evidence' | 'trace' | 'unknown' | 'center';
    sub?: string;
    role?: string;
    x: number;
    y: number;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ 
  currentEntity, 
  connections, 
  availablePeople, 
  availableItems, 
  availableInstitutions 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  
  // Viewport State
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  // Node Drag State
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  // Initialize Graph
  useEffect(() => {
      const centerX = 400;
      const centerY = 300;
      
      let label = '';
      let isCase = false;

      if ('delict' in currentEntity) {
          label = currentEntity.number; 
          isCase = true;
      } else if ('firstName' in currentEntity) {
          label = `${currentEntity.firstName} ${currentEntity.lastName}`;
      } else if ('name' in currentEntity) {
          label = currentEntity.name;
      } else if ('title' in currentEntity) {
          label = currentEntity.title; // Event
      } else if ('number' in currentEntity) {
          label = currentEntity.number; // Trace/Evidence
      }

      // Central Node
      const centerNode: Node = {
          id: currentEntity.id,
          label: label,
          type: 'center',
          x: centerX,
          y: centerY,
          sub: isCase ? 'VORGANG' : 'Fokus'
      };

      let relatedNodes: Node[] = [];

      if (isCase) {
          // Gather ALL children
          const c = currentEntity as Case;
          const children = [
              ...(c.people || []).map(p => ({ ...p, _type: 'person', _label: `${p.firstName} ${p.lastName}`, _sub: p.roleShort })),
              ...(c.items || []).map(i => ({ ...i, _type: 'item', _label: i.name, _sub: i.categoryShort })),
              ...(c.institutions || []).map(i => ({ ...i, _type: 'institution', _label: i.name, _sub: i.type })),
              ...(c.locations || []).map(l => ({ ...l, _type: 'location', _label: l.name, _sub: 'Ort' })),
              ...(c.events || []).map(e => ({ ...e, _type: 'event', _label: e.title || e.type, _sub: 'Anlass' })),
              ...(c.evidence || []).map(e => ({ ...e, _type: 'evidence', _label: e.number, _sub: 'Asservat' })),
              ...(c.traces || []).map(t => ({ ...t, _type: 'trace', _label: t.number, _sub: 'Spur' }))
          ];

          relatedNodes = children.map((child, index, array) => {
              const angle = (index / array.length) * 2 * Math.PI - (Math.PI / 2);
              const radius = 220;
              return {
                  id: child.id,
                  label: child._label,
                  type: child._type as any,
                  sub: child._sub,
                  role: 'im Vorgang',
                  x: centerX + radius * Math.cos(angle),
                  y: centerY + radius * Math.sin(angle)
              };
          });

      } else {
          // Standard Logic: Follow Connections
          relatedNodes = connections
            .filter(c => c.fromId === currentEntity.id || c.toId === currentEntity.id)
            .map((c, index, array) => {
                const otherId = c.fromId === currentEntity.id ? c.toId : c.fromId;
                const person = availablePeople.find(p => p.id === otherId);
                const item = availableItems.find(i => i.id === otherId);
                const inst = availableInstitutions.find(i => i.id === otherId);
                
                let nodeData: Partial<Node> = { id: otherId, role: c.type, type: 'unknown' };
                
                if (person) nodeData = { ...nodeData, label: `${person.firstName} ${person.lastName}`, type: 'person', sub: person.roleShort };
                else if (item) nodeData = { ...nodeData, label: item.name, type: 'item', sub: item.categoryShort };
                else if (inst) nodeData = { ...nodeData, label: inst.name, type: 'institution', sub: 'INS' };
                else nodeData = { ...nodeData, label: 'Unbekannt' };

                const angle = (index / array.length) * 2 * Math.PI - (Math.PI / 2);
                const radius = 200;
                
                return {
                    ...nodeData,
                    x: centerX + radius * Math.cos(angle),
                    y: centerY + radius * Math.sin(angle)
                } as Node;
            });
      }

      setNodes([centerNode, ...relatedNodes]);
      setOffset({ x: 0, y: 0 });
  }, [currentEntity, connections.length]);

  // Event Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      const nodeId = target.closest('[data-node-id]')?.getAttribute('data-node-id');

      if (nodeId) {
          setDraggedNodeId(nodeId);
      } else {
          setIsPanning(true);
      }
      setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      const dx = e.clientX - lastMousePos.x;
      const dy = e.clientY - lastMousePos.y;
      setLastMousePos({ x: e.clientX, y: e.clientY });

      if (draggedNodeId) {
          setNodes(prev => prev.map(n => {
              if (n.id === draggedNodeId) {
                  return { ...n, x: n.x + dx / scale, y: n.y + dy / scale };
              }
              return n;
          }));
      } else if (isPanning) {
          setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      }
  };

  const handleMouseUp = () => {
      setDraggedNodeId(null);
      setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
      e.preventDefault(); 
      const zoomSensitivity = 0.001;
      const newScale = Math.min(Math.max(0.2, scale - e.deltaY * zoomSensitivity), 3);
      setScale(newScale);
  };

  const getIcon = (type: string) => {
      if (type === 'person') return 'person';
      if (type === 'item') return 'work';
      if (type === 'institution') return 'business';
      if (type === 'location') return 'location_on';
      if (type === 'event') return 'event_note';
      if (type === 'evidence') return 'inventory_2';
      if (type === 'trace') return 'fingerprint';
      if (type === 'center') {
          if ('delict' in currentEntity) return 'folder_open';
          if ('firstName' in currentEntity) return 'person';
          if ('category' in currentEntity) return 'work';
          if ('captureMode' in currentEntity) return 'location_on';
          return 'circle';
      }
      return 'help';
  };

  const getColor = (type: string) => {
      if (type === 'center') return '#135bec';
      if (type === 'person') return '#3b82f6';
      if (type === 'item') return '#eab308';
      if (type === 'institution') return '#a855f7';
      if (type === 'location') return '#ef4444';
      if (type === 'event') return '#6366f1';
      if (type === 'evidence') return '#f97316';
      if (type === 'trace') return '#14b8a6';
      return '#9ca3af';
  };

  const centerNode = nodes.find(n => n.type === 'center') || { id: '0', x: 0, y: 0 };

  return (
    <div 
        ref={containerRef}
        className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5] dark:bg-gray-900 overflow-hidden relative h-full min-h-[600px] cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
    >
       {/* UI Controls */}
       <div className="absolute top-4 left-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 z-10 pointer-events-none">
           <h3 className="text-xs font-bold uppercase mb-2">Legende</h3>
           <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-blue-500"></div><span className="text-xs">Person</span></div>
           <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-yellow-500"></div><span className="text-xs">Sache</span></div>
           <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-purple-500"></div><span className="text-xs">Institution</span></div>
           <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-red-500"></div><span className="text-xs">Ort</span></div>
           <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-indigo-500"></div><span className="text-xs">Anlass</span></div>
           <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-orange-500"></div><span className="text-xs">Asservat</span></div>
           <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-teal-500"></div><span className="text-xs">Spur</span></div>
       </div>

       <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
           <button onClick={() => { setOffset({x:0, y:0}); setScale(1); }} className="bg-white dark:bg-gray-800 p-2 rounded shadow border border-gray-200 dark:border-gray-700 hover:bg-gray-50 text-gray-500">
               <span className="material-symbols-outlined">center_focus_strong</span>
           </button>
       </div>

       <svg width="100%" height="100%" className="block w-full h-full">
           <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="32" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#cbd5e1" />
                </marker>
           </defs>

           <g transform={`translate(${offset.x}, ${offset.y}) scale(${scale})`}>
                {nodes.filter(n => n.type !== 'center').map(node => (
                    <g key={`link-${node.id}`}>
                        <line x1={centerNode.x} y1={centerNode.y} x2={node.x} y2={node.y} stroke="#cbd5e1" strokeWidth="2" markerEnd="url(#arrowhead)" />
                        <g transform={`translate(${(centerNode.x + node.x)/2}, ${(centerNode.y + node.y)/2})`}>
                            <rect x="-30" y="-10" width="60" height="20" rx="4" fill="white" stroke="#e2e8f0" strokeWidth="1" />
                            <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="bold" fontFamily="sans-serif">{node.role}</text>
                        </g>
                    </g>
                ))}
                {nodes.map(node => {
                    const isCenter = node.type === 'center';
                    return (
                        <g key={`node-${node.id}`} data-node-id={node.id} className="cursor-pointer hover:opacity-90" transform={`translate(${node.x}, ${node.y})`}>
                            <circle r={isCenter ? 35 : 25} fill="white" stroke={getColor(node.type)} strokeWidth={isCenter ? 4 : 3} className="drop-shadow-sm transition-all duration-200" />
                            <foreignObject x={isCenter ? -12 : -10} y={isCenter ? -12 : -12} width={isCenter ? 24 : 20} height={24}>
                                    <div className="flex items-center justify-center w-full h-full" style={{ color: getColor(node.type) }}>
                                        <span className={`material-symbols-outlined ${isCenter ? 'text-2xl' : 'text-xl'}`}>{getIcon(node.type)}</span>
                                    </div>
                            </foreignObject>
                            <text y={isCenter ? 55 : 45} textAnchor="middle" fontSize={isCenter ? "14" : "12"} fontWeight="bold" fill="#1e293b" className="dark:fill-white font-sans pointer-events-none select-none">{node.label}</text>
                            {node.sub && <text y={isCenter ? 70 : 58} textAnchor="middle" fontSize="10" fill="#64748b" className="dark:fill-gray-400 font-sans pointer-events-none select-none">{node.sub}</text>}
                        </g>
                    );
                })}
           </g>
       </svg>
    </div>
  );
};
