
import React, { useState, useEffect, useMemo } from 'react';
import { Case, CaseFile, CaseFileSection } from '../../types';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { CaseFilePreview } from './CaseFilePreview';
import { CaseFileCoverModal } from './CaseFileCoverModal';
import { CaseFileNoteModal } from './CaseFileNoteModal';

interface CaseFileDetailProps {
    caseData: Case;
    fileId: string;
    onUpdateCase: (updatedCase: Case) => void;
}

// Helper to generate a unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

export const CaseFileDetail: React.FC<CaseFileDetailProps> = ({ caseData, fileId, onUpdateCase }) => {
    const [fileData, setFileData] = useState<CaseFile | null>(null);
    const [zoom, setZoom] = useState(0.65);
    const [filterQuery, setFilterQuery] = useState('');
    
    // Modal States
    const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [editingSectionId, setEditingSectionId] = useState<string | null>(null);

    useEffect(() => {
        const file = caseData.caseFiles?.find(f => f.id === fileId);
        if (file) {
            setFileData(file);
        }
    }, [caseData, fileId]);

    // --- PREPARE SOURCE LIST & FILTER (Hooks must be called here, at the top level) ---
    
    // Extract IDs already in the file to filter them out of the source list
    const usedReferenceIds = useMemo(() => {
        if (!fileData) return new Set<string>();
        return new Set(fileData.sections.map(s => s.referenceId).filter(Boolean) as string[]);
    }, [fileData?.sections]);

    const sourceList = useMemo(() => {
        const allItems = [
            ...(caseData.documents || []).map(d => ({ id: d.id, type: 'document', category: 'Dokument', title: d.type, subtitle: d.number })),
            ...(caseData.people || []).map(p => ({ id: p.id, type: 'person', category: 'Person', title: `${p.lastName}, ${p.firstName}`, subtitle: p.role })),
            ...(caseData.items || []).map(i => ({ id: i.id, type: 'item', category: 'Sache', title: i.name, subtitle: i.category })),
            ...(caseData.events || []).map(e => ({ id: e.id, type: 'event', category: 'Ereignis', title: e.title || e.type, subtitle: e.date })),
            ...(caseData.seizures || []).map(s => ({ id: s.id, type: 'seizure', category: 'Maßnahme', title: 'Sicherstellung', subtitle: s.az })),
        ];

        // Filter out items already used in the Case File
        return allItems.filter(item => !usedReferenceIds.has(item.id));
    }, [caseData, usedReferenceIds]);

    const filteredSourceList = useMemo(() => {
        return sourceList.filter(item => 
            item.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
            item.category.toLowerCase().includes(filterQuery.toLowerCase()) ||
            item.subtitle?.toLowerCase().includes(filterQuery.toLowerCase())
        );
    }, [sourceList, filterQuery]);

    // --- CONDITIONAL RENDER (Only after all hooks are called) ---
    if (!fileData) return <div className="p-8 text-center">Akte wird geladen...</div>;

    // --- HANDLERS ---
    const handleSave = (updatedFile: CaseFile) => {
        setFileData(updatedFile);
        const updatedCaseFiles = caseData.caseFiles?.map(f => f.id === updatedFile.id ? updatedFile : f) || [];
        onUpdateCase({ ...caseData, caseFiles: updatedCaseFiles });
    };

    const handleDragEnd = (result: DropResult) => {
        const { source, destination } = result;

        if (!destination) return;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        const currentSections = [...fileData.sections];

        // CASE 1: Reordering within the Target Table
        if (source.droppableId === 'target-table' && destination.droppableId === 'target-table') {
            const [moved] = currentSections.splice(source.index, 1);
            currentSections.splice(destination.index, 0, moved);
            
            const reindexed = currentSections.map((s, i) => ({ ...s, order: i }));
            handleSave({ ...fileData, sections: reindexed });
            return;
        }

        // CASE 2: Dragging from Source Table to Target Table (Copy/Add)
        if (source.droppableId === 'source-table' && destination.droppableId === 'target-table') {
            const [type, entityId] = result.draggableId.split('|');
            
            let title = "Unbekanntes Objekt";
            
            if (type === 'document') {
                const doc = caseData.documents?.find(d => d.id === entityId);
                if (doc) title = `${doc.type} (${doc.number})`;
            } else if (type === 'person') {
                const p = caseData.people?.find(p => p.id === entityId);
                if (p) title = `${p.lastName}, ${p.firstName}`;
            } else if (type === 'item') {
                const i = caseData.items?.find(i => i.id === entityId);
                if (i) title = `${i.name} (${i.category})`;
            } else if (type === 'event') {
                const e = caseData.events?.find(e => e.id === entityId);
                if (e) title = e.title || e.type;
            } else if (type === 'seizure') {
                const s = caseData.seizures?.find(s => s.id === entityId);
                if (s) title = `Sicherstellung (${s.az})`;
            }

            const newSection: CaseFileSection = {
                id: generateId(),
                title: title,
                type: 'ENTITY', 
                referenceId: entityId,
                referenceType: type as any,
                content: '',
                isVisible: true,
                order: destination.index
            };

            currentSections.splice(destination.index, 0, newSection);
            const reindexed = currentSections.map((s, i) => ({ ...s, order: i }));
            handleSave({ ...fileData, sections: reindexed });
        }
    };

    const removeSection = (sectionId: string) => {
        const updated = fileData.sections.filter(s => s.id !== sectionId);
        handleSave({ ...fileData, sections: updated });
    };

    const handleEditCover = (sectionId: string) => {
        setEditingSectionId(sectionId);
        setIsCoverModalOpen(true);
    };

    const handleEditNote = (sectionId: string) => {
        setEditingSectionId(sectionId);
        setIsNoteModalOpen(true);
    };

    const saveCoverData = (title: string, subtitle: string, description: string) => {
        if (!editingSectionId) return;
        const content = JSON.stringify({ title, subtitle, description });
        
        const updatedSections = fileData.sections.map(s => 
            s.id === editingSectionId ? { ...s, title, content } : s
        );
        handleSave({ ...fileData, sections: updatedSections });
    };

    const saveNoteData = (title: string, body: string) => {
        const content = JSON.stringify({ title, body });
        
        if (editingSectionId) {
            // Edit existing
            const updatedSections = fileData.sections.map(s => 
                s.id === editingSectionId ? { ...s, title, content } : s
            );
            handleSave({ ...fileData, sections: updatedSections });
        } else {
            // Create new
            const newSec: CaseFileSection = { 
                id: generateId(), 
                title: title, 
                type: 'TEXT', 
                content: content, 
                isVisible: true, 
                order: fileData.sections.length 
            };
            handleSave({...fileData, sections: [...fileData.sections, newSec]});
        }
    };

    // --- RENDERERS ---
    const renderIcon = (type: string) => {
        switch(type) {
            case 'document': return 'description';
            case 'person': return 'person';
            case 'item': return 'work';
            case 'event': return 'event';
            case 'seizure': return 'folder_zip';
            case 'COVER': return 'book';
            case 'TOC': return 'list';
            case 'TEXT': return 'sticky_note_2';
            default: return 'insert_drive_file';
        }
    };

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <div className="flex h-full w-full bg-white dark:bg-gray-900 overflow-hidden font-sans text-sm">
                
                {/* COLUMN 1: SOURCE (20%) - "INVENTORY" LOOK */}
                <div className="w-[320px] shrink-0 border-r border-gray-200 dark:border-gray-800 flex flex-col bg-white dark:bg-gray-900 z-10 shadow-[4px_0_15px_rgba(0,0,0,0.03)]">
                    <div className="px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                        <h3 className="font-black text-gray-400 uppercase tracking-widest text-xs flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-sm">inventory_2</span>
                            Verfügbare Objekte
                        </h3>
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="Filtern..." 
                                className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-lg py-2 pl-9 pr-3 text-xs font-medium focus:ring-2 focus:ring-primary/20"
                                value={filterQuery}
                                onChange={(e) => setFilterQuery(e.target.value)}
                            />
                            <span className="material-symbols-outlined absolute left-2.5 top-1.5 text-gray-400 text-base">filter_list</span>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
                        <Droppable droppableId="source-table" isDropDisabled={true}>
                            {(provided) => (
                                <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
                                    {filteredSourceList.map((item, index) => (
                                        <Draggable key={item.id} draggableId={`${item.type}|${item.id}`} index={index}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className={`flex items-center gap-3 p-3 bg-white dark:bg-gray-800 border rounded-lg hover:border-blue-400 dark:hover:border-blue-600 cursor-grab active:cursor-grabbing group shadow-sm transition-all ${
                                                        snapshot.isDragging 
                                                        ? 'border-blue-500 ring-2 ring-blue-500/20 z-50 rotate-2' 
                                                        : 'border-gray-200 dark:border-gray-700'
                                                    }`}
                                                >
                                                    <div className="size-8 rounded-md bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-400 group-hover:text-blue-500 transition-colors border border-gray-100 dark:border-gray-600">
                                                        <span className="material-symbols-outlined text-lg">{renderIcon(item.type)}</span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-bold text-gray-800 dark:text-gray-200 truncate text-xs">{item.title}</div>
                                                        <div className="flex items-center gap-2 text-[10px] text-gray-400">
                                                            <span className="uppercase tracking-wider font-bold">{item.category}</span>
                                                            {item.subtitle && <span className="truncate opacity-70">• {item.subtitle}</span>}
                                                        </div>
                                                    </div>
                                                    <span className="material-symbols-outlined text-gray-300 opacity-0 group-hover:opacity-100 text-lg">drag_indicator</span>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                    {filteredSourceList.length === 0 && (
                                        <div className="text-center py-12 px-6 text-gray-400 text-xs italic">
                                            <span className="material-symbols-outlined text-3xl mb-2 opacity-20">check_circle</span>
                                            <p>Alle verfügbaren Objekte wurden in die Akte übernommen.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Droppable>
                    </div>
                </div>

                {/* COLUMN 2: TARGET (25%) - "WORKBENCH" LOOK */}
                <div className="w-[320px] shrink-0 border-r border-gray-200 dark:border-gray-800 flex flex-col bg-gray-50/80 dark:bg-black/20">
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-between items-center shadow-sm z-10">
                        <h3 className="font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest text-xs flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">history_edu</span>
                            Aktenstruktur
                        </h3>
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">{fileData.sections.length}</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
                         <Droppable droppableId="target-table">
                            {(provided, snapshot) => (
                                <div 
                                    ref={provided.innerRef} 
                                    {...provided.droppableProps} 
                                    className={`min-h-full space-y-2 rounded-xl transition-colors ${
                                        snapshot.isDraggingOver 
                                        ? 'bg-blue-50/50 dark:bg-blue-900/10 border-2 border-dashed border-blue-300 p-2' 
                                        : ''
                                    }`}
                                >
                                    {fileData.sections.map((section, index) => (
                                        <Draggable key={section.id} draggableId={section.id} index={index}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    className={`flex items-center gap-3 p-2.5 bg-white dark:bg-gray-800 border rounded-lg shadow-sm group relative ${
                                                        snapshot.isDragging 
                                                        ? 'shadow-xl border-blue-500 z-50 ring-1 ring-blue-500' 
                                                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700'
                                                    }`}
                                                >
                                                    <div {...provided.dragHandleProps} className="text-gray-300 hover:text-gray-500 cursor-grab flex items-center h-full pl-1">
                                                        <span className="material-symbols-outlined text-lg">drag_indicator</span>
                                                    </div>
                                                    
                                                    {/* Page Number Badge */}
                                                    <div className="text-[9px] font-mono font-bold text-gray-400 w-4 text-center">{index + 1}</div>

                                                    <div className={`size-8 rounded flex items-center justify-center shrink-0 border ${
                                                        section.type === 'COVER' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                                                        section.type === 'TOC' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                                        section.type === 'TEXT' ? 'bg-green-50 border-green-100 text-green-600' :
                                                        'bg-gray-50 border-gray-100 text-gray-500'
                                                    }`}>
                                                        <span className="material-symbols-outlined text-base">
                                                            {renderIcon(section.type === 'ENTITY' ? section.referenceType || '' : section.type)}
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-bold text-gray-800 dark:text-gray-200 truncate text-xs">
                                                            {section.type === 'COVER' || section.type === 'TEXT' ? (
                                                                // Try to show real title if edited
                                                                (() => {
                                                                    try { return JSON.parse(section.content || '{}').title || section.title } 
                                                                    catch { return section.title }
                                                                })()
                                                            ) : section.title}
                                                        </div>
                                                        <div className="text-[9px] text-gray-400 uppercase tracking-wider">
                                                            {section.type === 'ENTITY' ? 'Objekt' : section.type === 'COVER' ? 'Deckblatt' : section.type === 'TEXT' ? 'Vermerk' : 'Verzeichnis'}
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {(section.type === 'COVER' || section.type === 'TEXT') && (
                                                            <button 
                                                                onClick={() => section.type === 'COVER' ? handleEditCover(section.id) : handleEditNote(section.id)} 
                                                                className="text-gray-400 hover:text-blue-600 p-1 hover:bg-blue-50 rounded" 
                                                                title="Bearbeiten"
                                                            >
                                                                <span className="material-symbols-outlined text-base">edit</span>
                                                            </button>
                                                        )}
                                                        <button onClick={() => removeSection(section.id)} className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded" title="Entfernen">
                                                            <span className="material-symbols-outlined text-base">close</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                    
                                    {fileData.sections.length === 0 && !snapshot.isDraggingOver && (
                                        <div className="h-48 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                                            <span className="material-symbols-outlined text-3xl mb-2 opacity-50">move_to_inbox</span>
                                            <p className="text-xs font-medium text-center px-8">Ziehen Sie Objekte aus der linken Liste hierher, um die Akte zusammenzustellen.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                         </Droppable>
                    </div>
                    {/* Add Special Section Buttons */}
                    <div className="p-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 grid grid-cols-2 gap-2 shadow-[0_-4px_15px_rgba(0,0,0,0.05)] z-10">
                        <button 
                            onClick={() => {
                                const newSec: CaseFileSection = { 
                                    id: generateId(), 
                                    title: 'Ermittlungsakte', 
                                    type: 'COVER', 
                                    content: JSON.stringify({ title: 'Ermittlungsakte', subtitle: '', description: '' }), 
                                    isVisible: true, 
                                    order: fileData.sections.length 
                                };
                                handleSave({...fileData, sections: [...fileData.sections, newSec]});
                            }}
                            className="py-2 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center justify-center gap-1 border border-indigo-100 dark:border-indigo-800 transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">book</span> Deckblatt
                        </button>
                        <button 
                            onClick={() => {
                                const newSec: CaseFileSection = { 
                                    id: generateId(), 
                                    title: 'Inhaltsverzeichnis', 
                                    type: 'TOC', 
                                    content: '', 
                                    isVisible: true, 
                                    order: fileData.sections.length 
                                };
                                handleSave({...fileData, sections: [...fileData.sections, newSec]});
                            }}
                            className="py-2 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-lg text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center justify-center gap-1 border border-amber-100 dark:border-amber-800 transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">list</span> Inhalt
                        </button>
                        <button 
                            onClick={() => { setEditingSectionId(null); setIsNoteModalOpen(true); }}
                            className="col-span-2 py-2 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-lg text-xs font-bold text-green-700 dark:text-green-300 flex items-center justify-center gap-1 border border-green-100 dark:border-green-800 transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">sticky_note_2</span> + Vermerk hinzufügen
                        </button>
                    </div>
                </div>

                {/* COLUMN 3: PREVIEW (50%+) */}
                <div className="flex-1 flex flex-col bg-gray-200 dark:bg-black overflow-hidden relative shadow-[inset_4px_0_15px_rgba(0,0,0,0.05)]">
                    {/* Toolbar */}
                    <div className="absolute top-4 right-8 z-10 flex gap-2">
                         <div className="flex bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                             <button onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 border-r border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300">
                                 <span className="material-symbols-outlined text-sm">remove</span>
                             </button>
                             <div className="px-3 py-2 text-xs font-bold text-gray-600 dark:text-gray-300 min-w-[3rem] text-center bg-gray-50 dark:bg-gray-900">
                                 {Math.round(zoom * 100)}%
                             </div>
                             <button onClick={() => setZoom(z => Math.min(1.5, z + 0.1))} className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 border-l border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300">
                                 <span className="material-symbols-outlined text-sm">add</span>
                             </button>
                         </div>
                         <button className="bg-white dark:bg-gray-800 text-gray-700 dark:text-white px-4 py-2 rounded-lg shadow-lg text-xs font-bold flex items-center gap-2 hover:bg-gray-50 transition-colors border border-gray-200 dark:border-gray-700" onClick={() => window.print()}>
                             <span className="material-symbols-outlined text-sm">print</span> Drucken
                         </button>
                    </div>

                    <CaseFilePreview 
                        caseData={caseData} 
                        sections={fileData.sections} 
                        zoom={zoom} 
                    />
                </div>

            </div>
            
            {/* Modal for Cover Editing */}
            <CaseFileCoverModal 
                isOpen={isCoverModalOpen}
                onClose={() => { setIsCoverModalOpen(false); setEditingSectionId(null); }}
                onSave={saveCoverData}
                section={fileData.sections.find(s => s.id === editingSectionId) || null}
            />

            {/* Modal for Note Editing */}
            <CaseFileNoteModal
                isOpen={isNoteModalOpen}
                onClose={() => { setIsNoteModalOpen(false); setEditingSectionId(null); }}
                onSave={saveNoteData}
                section={fileData.sections.find(s => s.id === editingSectionId) || null}
            />
        </DragDropContext>
    );
};
