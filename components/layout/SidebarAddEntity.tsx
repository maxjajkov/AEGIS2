
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { DocumentCatalogModal } from '../modals/DocumentCatalogModal';

interface SidebarAddEntityProps {
    onAddElement?: (type: string, subtype?: string) => void;
}

interface AddMenuItemProps {
    id: string;
    icon: string;
    label: string;
    colorClass?: string;
    children?: React.ReactNode;
    onClick: () => void;
    isActive: boolean;
    onMouseEnter: (id: string, rect: DOMRect) => void;
    onMouseLeave: () => void;
}

const AddMenuItem: React.FC<AddMenuItemProps> = ({ 
    icon, 
    label, 
    id,
    children, 
    onClick, 
    colorClass,
    isActive,
    onMouseEnter,
    onMouseLeave
}) => {
    const itemRef = useRef<HTMLDivElement>(null);
    const hasChildren = !!children;

    const handleMouseEnter = () => {
        if (itemRef.current) {
            const rect = itemRef.current.getBoundingClientRect();
            onMouseEnter(id, rect);
        }
    };

    return (
        <div 
          ref={itemRef}
          className="relative"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={onMouseLeave}
        >
            <div 
                className={`w-full flex items-stretch hover:bg-primary/10 transition-colors text-gray-700 dark:text-gray-200 border-b border-gray-50 dark:border-gray-800/50 group cursor-pointer ${isActive ? 'bg-primary/5' : ''}`}
                onClick={onClick}
            >
                <div className="flex-1 flex items-center gap-3 px-4 py-3.5 text-left">
                    <span className={`material-symbols-outlined ${colorClass || 'text-gray-400'} group-hover:scale-110 transition-transform`}>{icon}</span>
                    <span className="text-sm font-bold tracking-tight">{label}</span>
                </div>
                {hasChildren && (
                    <div className={`w-10 flex items-center justify-center border-l border-gray-100 dark:border-gray-800 text-gray-300 group-hover:text-primary transition-colors ${isActive ? 'text-primary bg-primary/10' : 'bg-gray-50/20'}`}>
                        <span className="material-symbols-outlined text-sm">chevron_right</span>
                    </div>
                )}
            </div>
        </div>
    );
};

const AddSubItem = ({ icon, label, onClick }: { icon: string, label: string, onClick: () => void }) => (
    <button 
        onClick={(e) => {
            e.stopPropagation();
            onClick();
        }}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-primary hover:text-white transition-all text-sm text-gray-600 dark:text-gray-300 group/sub"
    >
        <span className="material-symbols-outlined text-xl text-gray-400 group-hover/sub:text-white">{icon}</span>
        <span className="font-semibold">{label}</span>
    </button>
);

export const SidebarAddEntity: React.FC<SidebarAddEntityProps> = ({ onAddElement }) => {
    const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
    const [isCatalogOpen, setIsCatalogOpen] = useState(false);
    const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);
    const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);
    const closeTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
        };
    }, []);

    const handleAddClick = (type: string, subtype?: string) => {
        if (type === 'document' && !subtype) {
            setIsAddMenuOpen(false);
            setIsCatalogOpen(true);
            return;
        }

        setIsAddMenuOpen(false);
        setActiveSubMenu(null);
        if (onAddElement) {
            onAddElement(type, subtype);
        }
    };

    const handleMenuEnter = (id: string, rect: DOMRect) => {
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
        setHoveredRect(rect);
        setActiveSubMenu(id);
    };

    const handleMenuLeave = () => {
        closeTimeoutRef.current = window.setTimeout(() => {
            setActiveSubMenu(null);
        }, 300);
    };

    const handleFlyoutEnter = () => {
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
    };

    const handleFlyoutLeave = () => {
        closeTimeoutRef.current = window.setTimeout(() => {
            setActiveSubMenu(null);
        }, 300);
    };

    return (
        <>
            <button 
                onClick={() => setIsAddMenuOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 dark:bg-primary text-white text-xs font-black rounded-lg hover:opacity-90 transition-all shadow-lg active:scale-[0.98]"
            >
                <span className="material-symbols-outlined text-lg">add_circle</span>
                ELEMENT HINZUFÜGEN
            </button>

            {isAddMenuOpen && (
                <div 
                    className="absolute inset-0 z-[50] bg-white dark:bg-gray-900 flex flex-col animate-in slide-in-from-bottom-2 duration-200"
                >
                    <div className="px-4 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 shrink-0">
                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-gray-400">add_box</span>
                            <span className="text-xs font-black uppercase text-gray-700 dark:text-gray-200 tracking-widest">Neues Element</span>
                        </div>
                        <button 
                            onClick={() => setIsAddMenuOpen(false)}
                            className="text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col bg-white dark:bg-gray-900 pb-20">
                        <div className="py-2">
                             <AddMenuItem 
                                id="menu-directory"
                                icon="folder" 
                                label="Verzeichnis" 
                                colorClass="text-amber-500"
                                onClick={() => handleAddClick('case-directory')}
                                isActive={false}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />

                             <AddMenuItem 
                                id="menu-casefile"
                                icon="history_edu" 
                                label="Akte (Vorgangsheft)" 
                                colorClass="text-slate-800"
                                onClick={() => handleAddClick('caseFile')}
                                isActive={false}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />
                            
                            <AddMenuItem 
                                id="menu-dispatch"
                                icon="outbox" 
                                label="Ausgang (Abverfügung)" 
                                colorClass="text-indigo-600"
                                onClick={() => handleAddClick('dispatch')}
                                isActive={false}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />

                            <AddMenuItem 
                                id="menu-doc"
                                icon="description" 
                                label="Dokument" 
                                colorClass="text-blue-500"
                                onClick={() => handleAddClick('document')} 
                                isActive={false}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />

                            <AddMenuItem 
                                id="menu-person"
                                icon="person_add" 
                                label="Person" 
                                colorClass="text-red-500" 
                                onClick={() => handleAddClick('person')} 
                                isActive={activeSubMenu === 'menu-person'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />
                            
                            <AddMenuItem 
                                id="menu-loc"
                                icon="location_on" 
                                label="Örtlichkeit" 
                                colorClass="text-teal-500" 
                                onClick={() => handleAddClick('location')} 
                                isActive={activeSubMenu === 'menu-loc'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />

                            <AddMenuItem 
                                id="menu-item"
                                icon="work" 
                                label="Sache / Objekt" 
                                colorClass="text-orange-500"
                                onClick={() => handleAddClick('item', 'Sonstiges')}
                                isActive={activeSubMenu === 'menu-item'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            >
                                <AddSubItem icon="directions_car" label="Fahrzeug" onClick={() => handleAddClick('item', 'Fahrzeug')} />
                                <AddSubItem icon="badge" label="Urkunde / Ausweis" onClick={() => handleAddClick('item', 'Urkunde')} />
                                <AddSubItem icon="inventory_2" label="Sonstiger Gegenstand" onClick={() => handleAddClick('item', 'Sonstiges')} />
                            </AddMenuItem>

                            <AddMenuItem 
                                id="menu-event"
                                icon="event_note" 
                                label="Ereignis" 
                                colorClass="text-indigo-500"
                                onClick={() => handleAddClick('event', 'Allgemeines Ereignis')}
                                isActive={activeSubMenu === 'menu-event'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            >
                                <AddSubItem icon="gavel" label="Straftat" onClick={() => handleAddClick('event', 'Straftat')} />
                                <AddSubItem icon="receipt_long" label="Ordnungswidrigkeit" onClick={() => handleAddClick('event', 'Ordnungswidrigkeit')} />
                                <AddSubItem icon="car_crash" label="Verkehrsunfall" onClick={() => handleAddClick('event', 'Verkehrsunfall')} />
                                <AddSubItem icon="event" label="Allgemeines Ereignis" onClick={() => handleAddClick('event', 'Allgemeines Ereignis')} />
                            </AddMenuItem>

                            <AddMenuItem 
                                id="menu-measure"
                                icon="shield" 
                                label="Maßnahmen" 
                                colorClass="text-cyan-600"
                                onClick={() => handleAddClick('event', 'Maßnahme')}
                                isActive={activeSubMenu === 'menu-measure'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            >
                                <AddSubItem icon="folder_zip" label="Sicherstellung" onClick={() => handleAddClick('seizure')} />
                                <AddSubItem icon="person_search" label="Personenfahndung" onClick={() => handleAddClick('wanted-measure')} />
                                <AddSubItem icon="local_police" label="Sonstige Maßnahme" onClick={() => handleAddClick('event', 'Maßnahme')} />
                            </AddMenuItem>

                            <AddMenuItem 
                                id="menu-inst"
                                icon="business" 
                                label="Institution" 
                                colorClass="text-purple-500" 
                                onClick={() => handleAddClick('institution')} 
                                isActive={activeSubMenu === 'menu-inst'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />
                            <AddMenuItem 
                                id="menu-ev"
                                icon="inventory_2" 
                                label="Asservat" 
                                colorClass="text-amber-600" 
                                onClick={() => handleAddClick('evidence')} 
                                isActive={activeSubMenu === 'menu-ev'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />
                            <AddMenuItem 
                                id="menu-trace"
                                icon="fingerprint" 
                                label="Spur" 
                                colorClass="text-emerald-600" 
                                onClick={() => handleAddClick('trace')} 
                                isActive={activeSubMenu === 'menu-trace'}
                                onMouseEnter={handleMenuEnter}
                                onMouseLeave={handleMenuLeave}
                            />
                        </div>
                    </div>
                </div>
            )}

            {activeSubMenu && hoveredRect && (activeSubMenu === 'menu-item' || activeSubMenu === 'menu-event' || activeSubMenu === 'menu-measure') && createPortal(
                <div 
                    className="fixed z-[9999]"
                    style={{ 
                        top: hoveredRect.top - 8,
                        left: hoveredRect.right - 5,
                        paddingLeft: '15px',
                        paddingTop: '8px',
                        paddingBottom: '8px'
                    }}
                    onMouseEnter={handleFlyoutEnter}
                    onMouseLeave={handleFlyoutLeave}
                >
                    <div className="bg-white dark:bg-gray-900 shadow-[0_4px_20px_rgba(0,0,0,0.25)] border border-gray-200 dark:border-gray-800 rounded-xl flex flex-col py-2 animate-in fade-in slide-in-from-left-2 duration-150 min-w-[240px]">
                        
                        {activeSubMenu === 'menu-item' && (
                            <>
                                <div className="px-4 py-2 mb-1 border-b border-gray-50 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Sachenart</span>
                                </div>
                                <AddSubItem icon="directions_car" label="Fahrzeug" onClick={() => handleAddClick('item', 'Fahrzeug')} />
                                <AddSubItem icon="badge" label="Urkunde / Ausweis" onClick={() => handleAddClick('item', 'Urkunde')} />
                                <AddSubItem icon="inventory_2" label="Sonstiger Gegenstand" onClick={() => handleAddClick('item', 'Sonstiges')} />
                            </>
                        )}

                        {activeSubMenu === 'menu-event' && (
                            <>
                                <div className="px-4 py-2 mb-1 border-b border-gray-50 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Ereignistyp</span>
                                    </div>
                                <AddSubItem icon="gavel" label="Straftat" onClick={() => handleAddClick('event', 'Straftat')} />
                                <AddSubItem icon="receipt_long" label="Ordnungswidrigkeit" onClick={() => handleAddClick('event', 'Ordnungswidrigkeit')} />
                                <AddSubItem icon="car_crash" label="Verkehrsunfall" onClick={() => handleAddClick('event', 'Verkehrsunfall')} />
                                <AddSubItem icon="event" label="Allgemeines Ereignis" onClick={() => handleAddClick('event', 'Allgemeines Ereignis')} />
                            </>
                        )}
                         {activeSubMenu === 'menu-measure' && (
                            <>
                                <div className="px-4 py-2 mb-1 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Maßnahmentyp</span>
                                </div>
                                <AddSubItem icon="folder_zip" label="Sicherstellung" onClick={() => handleAddClick('seizure')} />
                                <AddSubItem icon="person_search" label="Personenfahndung" onClick={() => handleAddClick('wanted-measure')} />
                                <AddSubItem icon="local_police" label="Sonstige Maßnahme" onClick={() => handleAddClick('event', 'Maßnahme')} />
                            </>
                        )}
                    </div>
                </div>,
                document.body
            )}

            <DocumentCatalogModal 
                isOpen={isCatalogOpen} 
                onClose={() => setIsCatalogOpen(false)} 
                onSelect={(template) => {
                    setIsCatalogOpen(false);
                    if (onAddElement) {
                        onAddElement('document', JSON.stringify(template));
                    }
                }}
            />
        </>
    );
};
