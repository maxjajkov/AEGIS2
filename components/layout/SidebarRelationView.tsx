
import React, { useMemo, useState } from 'react';
import { Case, CaseView, SubViewType, Person, Item, Location, Institution, Connection } from '../../types';
import { getPersonSidebarIcon, getItemSidebarIcon, getDocumentSidebarIcon, getEventSidebarIcon, getWantedSidebarIcon } from '../../sidebarData';

interface SidebarRelationViewProps {
    caseData: Case;
    activeView?: CaseView;
    onNavigate: (type: SubViewType, id?: string) => void;
    onUpdateCase: (updatedCase: Case) => void;
    filterText: string;
    sidebarWidth: number; // Added to control responsive layout
}

interface TreeNode {
    id: string;
    type: string;
    label: string;
    subLabel: string;
    icon: string;
    colorClass: string;
    data: any;
    role?: string; // Connection Role (e.g. Halter, Eigentümer)
    children: TreeNode[];
    isChild: boolean; // True if this node appears as a child of another node
}

export const SidebarRelationView: React.FC<SidebarRelationViewProps> = ({ 
    caseData, activeView, onNavigate, onUpdateCase, filterText, sidebarWidth 
}) => {
    const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

    // Threshold for showing detailed relation info
    const showRelations = sidebarWidth > 380;

    // --- 1. Helper to create standard Node Objects ---
    const createNode = (entity: any, type: string, role?: string): TreeNode => {
        let label = 'Unbekannt';
        let subLabel = '';
        let icon = 'circle';
        let colorClass = 'text-gray-400';

        if (type === 'person') {
            label = `${entity.lastName}, ${entity.firstName}`;
            subLabel = entity.role;
            const meta = getPersonSidebarIcon(entity.role);
            icon = meta.icon;
            colorClass = meta.color;
        } else if (type === 'item') {
            label = entity.name;
            subLabel = entity.category;
            const meta = getItemSidebarIcon(entity.category);
            icon = meta.icon;
            colorClass = meta.color;
        } else if (type === 'location') {
            label = entity.name || entity.street;
            subLabel = 'Ort';
            icon = 'location_on';
            colorClass = 'text-teal-500';
        } else if (type === 'institution') {
            label = entity.name;
            subLabel = entity.type;
            icon = 'business';
            colorClass = 'text-purple-500';
        }

        return {
            id: entity.id,
            type,
            label,
            subLabel,
            icon,
            colorClass,
            data: entity,
            role: role,
            children: [],
            isChild: false
        };
    };

    // --- 2. Build the Tree ---
    const treeNodes = useMemo(() => {
        const allNodes: Record<string, TreeNode> = {};
        
        // Populate all entities
        caseData.people?.forEach(p => allNodes[p.id] = createNode(p, 'person'));
        caseData.items?.forEach(i => allNodes[i.id] = createNode(i, 'item'));
        caseData.locations?.forEach(l => allNodes[l.id] = createNode(l, 'location'));
        caseData.institutions?.forEach(i => allNodes[i.id] = createNode(i, 'institution'));

        // Establish Relationships
        caseData.connections?.forEach(conn => {
            const nodeA = allNodes[conn.fromId];
            const nodeB = allNodes[conn.toId];

            if (nodeA && nodeB) {
                // Determine Hierarchy: Person > Institution > Location > Item
                // Simple Logic: If A is Person and B is Item -> A is Parent
                
                let parent = nodeA;
                let child = nodeB;
                let relationRole = conn.type;

                // Override if types suggest reverse (e.g. Item is "from", Person is "to")
                const rank = (t: string) => {
                    if (t === 'person') return 4;
                    if (t === 'institution') return 3;
                    if (t === 'location') return 2;
                    return 1; // Item, etc.
                };

                if (rank(nodeB.type) > rank(nodeA.type)) {
                    parent = nodeB;
                    child = nodeA;
                }

                // Add child clone to parent
                // Clone needed because a node might be child to multiple parents in different roles
                // (Though strict tree filters root, we need copies for visualization)
                
                // Create a shallow copy for the child in this specific relationship context
                const childNode: TreeNode = {
                    ...child,
                    role: relationRole, // Set the role specific to this connection
                    isChild: true
                };

                // Add to parent
                parent.children.push(childNode);
                
                // Mark original child as being a child somewhere, to hide from root
                child.isChild = true;
            }
        });

        // Filter Root Nodes (not isChild) + Search Filter
        let roots = Object.values(allNodes).filter(n => !n.isChild);

        if (filterText) {
            const lowerFilter = filterText.toLowerCase();
            roots = roots.filter(n => {
                const selfMatch = n.label.toLowerCase().includes(lowerFilter) || n.subLabel.toLowerCase().includes(lowerFilter);
                const childMatch = n.children.some(c => c.label.toLowerCase().includes(lowerFilter));
                return selfMatch || childMatch;
            });
        }

        return roots;
    }, [caseData, filterText]);

    // --- 3. Drag & Drop Handlers ---

    const handleDragStart = (e: React.DragEvent, node: TreeNode) => {
        e.dataTransfer.setData('application/polizei-app-relation', JSON.stringify({ id: node.id, type: node.type }));
        e.dataTransfer.effectAllowed = 'link'; // Linking semantic
    };

    const handleDragOver = (e: React.DragEvent, nodeId: string) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOverNodeId(nodeId);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOverNodeId(null);
    };

    const handleDrop = (e: React.DragEvent, targetNodeId: string) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOverNodeId(null);

        try {
            const dataStr = e.dataTransfer.getData('application/polizei-app-relation');
            if (!dataStr) return;
            
            const source = JSON.parse(dataStr);
            if (source.id === targetNodeId) return; // Self-drop

            // Create Connection
            const newConn: Connection = {
                id: Date.now().toString(),
                fromId: targetNodeId, // Target becomes "Parent" (From)
                toId: source.id,      // Source becomes "Child" (To)
                type: 'Verknüpfung'   // Generic Default
            };

            const updatedCase = {
                ...caseData,
                connections: [...(caseData.connections || []), newConn]
            };

            onUpdateCase(updatedCase);

        } catch (err) {
            console.error("Drop failed", err);
        }
    };

    // --- 4. Render Nodes ---

    // FIX: Using React.FC to properly handle standard props like 'key' when called from JSX
    const NodeItem: React.FC<{ node: TreeNode, level?: number }> = ({ node, level = 0 }) => {
        const isActive = activeView?.id === node.id;
        const isDragTarget = dragOverNodeId === node.id;
        
        // Define navigation type based on node type
        let navType: SubViewType = 'base';
        if (node.type === 'person') navType = 'person';
        if (node.type === 'item') navType = 'item';
        if (node.type === 'location') navType = 'location';
        if (node.type === 'institution') navType = 'institution';

        return (
            <div className="select-none">
                <div 
                    onClick={() => onNavigate(navType, node.id)}
                    draggable
                    onDragStart={(e) => handleDragStart(e, node)}
                    onDragOver={(e) => handleDragOver(e, node.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, node.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all border relative group ${
                        isActive 
                        ? 'bg-primary/10 border-primary/20' 
                        : isDragTarget 
                            ? 'bg-blue-100 border-blue-400 dark:bg-blue-900/40' 
                            : 'bg-white dark:bg-gray-900 border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                    style={{ marginLeft: `${level * 16}px` }}
                >
                    {/* Visual Connector Line for Children */}
                    {level > 0 && (
                        <div className="absolute left-0 w-3 h-px bg-gray-300 -ml-4"></div>
                    )}
                    
                    <span className={`material-symbols-outlined text-lg ${node.colorClass}`}>{node.icon}</span>
                    
                    <div className="flex-1 min-w-0">
                        <div className={`text-xs font-bold truncate ${isActive ? 'text-primary' : 'text-gray-700 dark:text-gray-200'}`}>{node.label}</div>
                        {node.subLabel && <div className="text-[9px] text-gray-400 truncate">{node.subLabel}</div>}
                    </div>

                    {/* Relationship Badge (Only visible if wide enough) */}
                    {showRelations && node.role && (
                        <span className="text-[9px] font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700 ml-2 whitespace-nowrap">
                            {node.role}
                        </span>
                    )}

                    {node.children.length > 0 && (
                         <span className="text-[9px] font-bold text-gray-300 bg-gray-100 dark:bg-gray-800 px-1.5 rounded ml-1">{node.children.length}</span>
                    )}
                </div>

                {/* Render Children */}
                {node.children.length > 0 && (
                    <div className="relative border-l border-gray-200 dark:border-gray-800 ml-5 my-1 pl-1">
                        {node.children.map((child, idx) => (
                            <NodeItem key={`${node.id}-${child.id}-${idx}`} node={child} level={0} />
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="p-4 space-y-1">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 pl-2 flex justify-between items-center">
                <span>Beziehungsstruktur</span>
                {showRelations && <span className="text-[9px] font-normal normal-case bg-blue-50 text-blue-600 px-1.5 rounded">Rollen eingeblendet</span>}
            </div>
            {treeNodes.length === 0 ? (
                <div className="text-center text-gray-400 py-10 text-xs italic">
                    Keine Objekte vorhanden.
                </div>
            ) : (
                treeNodes.map(node => (
                    <NodeItem key={node.id} node={node} />
                ))
            )}
        </div>
    );
};
