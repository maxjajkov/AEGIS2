
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

type NavItem = 'my-cases' | 'all-cases' | 'import' | 'measures' | 'corrections' | 'report' | 'directories' | 'templates' | 'outbox' | 'saved-searches' | 'search-tasks' | 'research-history';

interface OverviewSidebarProps {
  onCreateCase: () => void;
  onResearchClick: () => void;
  onOpenMap: () => void;
  currentView: NavItem;
  onNavigate: (view: NavItem) => void;
}

const NavFlyoutItem = ({ 
    icon, 
    label, 
    isActive, 
    children 
}: { 
    icon: string; 
    label: string; 
    isActive?: boolean; 
    children?: React.ReactNode; 
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState<{ top: number, left: number } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<number | null>(null);

    const handleMouseEnter = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            // Positioniere das Flyout rechts neben dem Element
            setPosition({ top: rect.top, left: rect.right });
        }
        setIsOpen(true);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = window.setTimeout(() => {
            setIsOpen(false);
        }, 300); // Verzögerung für bessere UX
    };

    return (
        <>
            <div 
                ref={containerRef}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer group transition-colors select-none ${
                    isActive || isOpen
                    ? 'bg-primary/5 text-primary'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                <div className="flex items-center gap-3">
                    <span className={`material-symbols-outlined text-xl ${isActive ? 'fill' : ''} ${isActive || isOpen ? 'text-primary' : 'text-gray-400'}`}>
                        {icon}
                    </span>
                    <p className="text-sm font-semibold tracking-tight">{label}</p>
                </div>
                <span className={`material-symbols-outlined text-gray-400 text-lg transition-transform ${isOpen ? 'rotate-90 text-primary' : ''}`}>chevron_right</span>
            </div>

            {isOpen && position && createPortal(
                <div 
                    className="fixed z-[9999]"
                    style={{ top: position.top, left: position.left, paddingLeft: '8px' }}
                    onMouseEnter={() => {
                        if (timeoutRef.current) clearTimeout(timeoutRef.current);
                        setIsOpen(true);
                    }}
                    onMouseLeave={() => setIsOpen(false)}
                >
                     <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-2 animate-in fade-in slide-in-from-left-2 duration-150 w-64">
                         <div className="px-3 py-2 mb-1 border-b border-gray-50 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 rounded-t-lg -mx-2 -mt-2">
                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{label}</span>
                        </div>
                        {children}
                    </div>
                </div>,
                document.body
            )}
        </>
    );
};

export const OverviewSidebar: React.FC<OverviewSidebarProps> = ({ onCreateCase, onResearchClick, onOpenMap, currentView, onNavigate }) => {

  const NavItemButton = ({ id, icon, label, count, alert }: { id: NavItem, icon: string, label: string, count?: number, alert?: boolean }) => {
    const isActive = currentView === id;
    
    return (
      <div
        onClick={() => onNavigate(id)}
        className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer group transition-colors select-none ${
          isActive
            ? 'bg-primary/5 text-primary'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className={`material-symbols-outlined text-xl ${isActive ? 'fill' : ''} ${alert ? 'text-red-500' : (isActive ? 'text-primary' : 'text-gray-400')}`}>
            {icon}
          </span>
          <p className="text-sm font-semibold tracking-tight">{label}</p>
        </div>
        {count !== undefined && (
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold min-w-[20px] text-center ${
            alert 
              ? 'bg-red-100 text-red-600'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
          }`}>
            {count}
          </span>
        )}
      </div>
    );
  };

  const SubMenuItem = ({ onClick, label, icon, active }: { onClick: () => void, label: string, icon: string, active: boolean }) => (
      <button 
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${active ? 'bg-primary/10 text-primary font-bold' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'}`}
      >
          <span className={`material-symbols-outlined text-lg ${active ? 'text-primary' : 'text-gray-400'}`}>{icon}</span>
          <span className="text-sm font-medium">{label}</span>
      </button>
  );

  return (
    <aside className="w-72 bg-white dark:bg-gray-900 border-r border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0 z-20 relative">
      
      <div className="p-4 flex flex-col gap-4 overflow-y-auto flex-1 custom-scrollbar">
        
        {/* Main Action Buttons */}
        <div className="space-y-2">
            <button 
                onClick={onCreateCase}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 dark:bg-primary text-white text-xs font-black rounded-lg hover:opacity-90 transition-all shadow-lg active:scale-[0.98]"
            >
                <span className="material-symbols-outlined text-lg">add_circle</span>
                NEUER VORGANG
            </button>

            <button 
                onClick={onOpenMap}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-all shadow-md active:scale-[0.98]"
            >
                <span className="material-symbols-outlined text-lg">travel_explore</span>
                RECHERCHEKARTE
            </button>
            
            <button 
                onClick={onResearchClick}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all active:scale-[0.98]"
            >
                <span className="material-symbols-outlined text-lg">search</span>
                NEUE RECHERCHE
            </button>
        </div>

        {/* Navigation Section */}
        <div>
            <h3 className="px-3 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 mt-2">Vorgangsnavigation</h3>
            <div className="flex flex-col gap-0.5">
                <NavItemButton id="my-cases" icon="folder_shared" label="Meine Vorgänge" count={12} />
                <NavItemButton id="all-cases" icon="folder_open" label="Alle Vorgänge" />
                <NavItemButton id="import" icon="move_to_inbox" label="Import / Eingang" count={5} />
                <NavItemButton id="measures" icon="task" label="Offene Maßnahmen" count={3} />
                <NavItemButton id="corrections" icon="rate_review" label="Korrekturvorlagen" count={1} alert={true} />
            </div>
        </div>

        {/* Tools Section */}
        <div>
            <h3 className="px-3 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 mt-4">Dienstbetrieb & Tools</h3>
            <div className="flex flex-col gap-0.5">
                <NavItemButton id="report" icon="assignment" label="Rapport" />
                
                {/* Neuer Flyout Punkt für Recherchewerkzeuge */}
                <NavFlyoutItem 
                    icon="manage_search" 
                    label="Recherchewerkzeuge" 
                    isActive={['saved-searches', 'search-tasks', 'research-history'].includes(currentView)}
                >
                    <SubMenuItem onClick={() => onNavigate('saved-searches')} label="Gespeicherte Suchen" icon="bookmark" active={currentView === 'saved-searches'} />
                    <SubMenuItem onClick={() => onNavigate('search-tasks')} label="Suchaufträge (Monitoring)" icon="task" active={currentView === 'search-tasks'} />
                    <SubMenuItem onClick={() => onNavigate('research-history')} label="Suchverlauf" icon="history" active={currentView === 'research-history'} />
                </NavFlyoutItem>

                <NavItemButton id="directories" icon="list_alt" label="Verzeichnisse" />
                <NavItemButton id="templates" icon="text_snippet" label="Vorlagen" />
                <div className="my-1 h-px bg-gray-100 dark:bg-gray-800 mx-3"></div>
                <NavItemButton id="outbox" icon="outbox" label="Postausgang" count={2} />
            </div>
        </div>

      </div>

      {/* User Context / Status Footer */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 shrink-0">
          <div className="flex items-center gap-3 px-2">
              <div className="size-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 shadow-sm border border-green-200 dark:border-green-800">
                  <span className="material-symbols-outlined text-sm">verified_user</span>
              </div>
              <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">Dienstbereit</p>
                  <p className="text-[10px] text-gray-500 font-medium">Schicht: Frühdienst</p>
              </div>
          </div>
      </div>
    </aside>
  );
};
