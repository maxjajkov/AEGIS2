
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ResearchScope } from '../../types';

interface ResearchSidebarProps {
  currentScope: ResearchScope;
  onNavigate: (scope: ResearchScope) => void;
}

export const ResearchSidebar: React.FC<ResearchSidebarProps> = ({ currentScope, onNavigate }) => {
  const [activeItem, setActiveItem] = useState<string>('GLOBAL');

  // Sync active item if scope changes externally (optional, but good for consistency)
  useEffect(() => {
      // Sync logic can be refined based on scope mapping
      if (currentScope === 'global' && !['GLOBAL', 'AZR', 'NWR', 'SIS', 'RTK', 'ASTA', 'AWAS', 'GEOPOLIS_V', 'SAVED', 'TASKS', 'HISTORY'].includes(activeItem)) setActiveItem('GLOBAL');
      if (currentScope === 'case' && activeItem !== 'CASE') setActiveItem('CASE');
      if (currentScope === 'ZEVIS' && activeItem !== 'ZEVIS') setActiveItem('ZEVIS');
      if (currentScope === 'INPOL' && activeItem !== 'INPOL') setActiveItem('INPOL');
      if (currentScope === 'EMA' && activeItem !== 'EMA') setActiveItem('EMA');
      if (currentScope === 'RTK' && activeItem !== 'RTK') setActiveItem('RTK');
      if (currentScope === 'ASTA' && activeItem !== 'ASTA') setActiveItem('ASTA');
      if (currentScope === 'AWAS' && activeItem !== 'AWAS') setActiveItem('AWAS');
      if (currentScope === 'GEOPOLIS_V' && activeItem !== 'GEOPOLIS_V') setActiveItem('GEOPOLIS_V');
      if (currentScope === 'SAVED' && activeItem !== 'SAVED') setActiveItem('SAVED');
      if (currentScope === 'TASKS' && activeItem !== 'TASKS') setActiveItem('TASKS');
      if (currentScope === 'HISTORY' && activeItem !== 'HISTORY') setActiveItem('HISTORY');
  }, [currentScope]);

  const NavGroup = ({ title, children }: { title: string, children?: React.ReactNode }) => (
      <div className="mb-6">
          <h3 className="px-3 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">{title}</h3>
          <div className="flex flex-col gap-0.5">
              {children}
          </div>
      </div>
  );

  const NavItem = ({ id, icon, label, sub, badge, targetScope }: { id: string, icon: string, label: string, sub?: string, badge?: string, targetScope?: ResearchScope }) => {
    const isActive = activeItem === id;
    
    const handleClick = () => {
        setActiveItem(id);
        if (targetScope) {
            onNavigate(targetScope);
        } else {
            // Default behavior for tools: Switch to global if not already, or keep current context
            if (['AZR', 'NWR', 'SIS', 'RTK', 'ASTA', 'AWAS', 'GEOPOLIS_V', 'GEOPOLIS_K', 'PKS', 'PVS', 'SAVED', 'TASKS', 'HISTORY'].includes(id)) {
                onNavigate('global');
            }
        }
    };

    return (
      <button
        onClick={handleClick}
        className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group ${
          isActive
            ? 'bg-primary/5 text-primary'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
      >
        <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${isActive ? 'bg-white dark:bg-gray-900 shadow-sm text-primary' : 'text-gray-400 group-hover:bg-white dark:group-hover:bg-gray-700'}`}>
            <span className="material-symbols-outlined text-lg">{icon}</span>
        </div>
        <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center">
                <span className={`text-sm font-semibold tracking-tight ${isActive ? 'text-primary' : ''}`}>{label}</span>
                {badge && <span className="bg-primary text-white text-[9px] font-bold px-1.5 rounded-full">{badge}</span>}
            </div>
            {sub && <p className="text-[10px] text-gray-400 truncate">{sub}</p>}
        </div>
      </button>
    );
  };

  const FlyoutNavItem = ({ id, icon, label, sub, items }: { id: string, icon: string, label: string, sub?: string, items: { id: string, icon: string, label: string, sub?: string, targetScope?: ResearchScope }[] }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [position, setPosition] = useState<{ top: number, left: number } | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const timeoutRef = useRef<number | null>(null);

    // Check if any child is active or the group itself
    const isChildActive = items.some(item => activeItem === item.id);
    const isActive = activeItem === id || isChildActive;

    const handleMouseEnter = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            // Align nicely
            setPosition({ top: rect.top, left: rect.right });
        }
        setIsHovered(true);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = window.setTimeout(() => {
            setIsHovered(false);
        }, 200); // Slight delay
    };

    const handleChildClick = (item: any) => {
        setActiveItem(item.id);
        if (item.targetScope) {
            onNavigate(item.targetScope);
        } else {
             // Default fallback for these tools
             onNavigate('global');
        }
        setIsHovered(false);
    };

    return (
        <>
            <button
                ref={buttonRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group relative ${
                    isActive
                        ? 'bg-primary/5 text-primary'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
            >
                <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${isActive ? 'bg-white dark:bg-gray-900 shadow-sm text-primary' : 'text-gray-400 group-hover:bg-white dark:group-hover:bg-gray-700'}`}>
                    <span className="material-symbols-outlined text-lg">{icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                        <span className={`text-sm font-semibold tracking-tight ${isActive ? 'text-primary' : ''}`}>{label}</span>
                        <span className="material-symbols-outlined text-gray-400 text-sm">chevron_right</span>
                    </div>
                    {sub && <p className="text-[10px] text-gray-400 truncate">{sub}</p>}
                </div>
            </button>

            {isHovered && position && createPortal(
                <div
                    className="fixed z-[9999]"
                    style={{ top: position.top, left: position.left, paddingLeft: '8px' }}
                    onMouseEnter={() => {
                        if (timeoutRef.current) clearTimeout(timeoutRef.current);
                        setIsHovered(true);
                    }}
                    onMouseLeave={handleMouseLeave}
                >
                    <div className="bg-white dark:bg-gray-900 shadow-xl border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col py-2 min-w-[240px] animate-in fade-in slide-in-from-left-2 duration-150">
                        <div className="px-4 py-2 mb-1 border-b border-gray-50 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{label}</span>
                        </div>
                        {items.map((item) => {
                            const isItemActive = activeItem === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleChildClick(item)}
                                    className={`w-full text-left flex items-center gap-3 px-4 py-2.5 transition-colors group/item ${
                                        isItemActive ? 'bg-primary/5 text-primary' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                                    }`}
                                >
                                    <span className={`material-symbols-outlined text-lg ${isItemActive ? 'text-primary' : 'text-gray-400 group-hover/item:text-primary'}`}>{item.icon}</span>
                                    <div>
                                        <span className="text-sm font-semibold block leading-tight">{item.label}</span>
                                        {item.sub && <span className="text-[10px] text-gray-400 block leading-tight mt-0.5">{item.sub}</span>}
                                    </div>
                                    {isItemActive && <span className="material-symbols-outlined text-sm ml-auto">check</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>,
                document.body
            )}
        </>
    );
  };

  return (
    <aside className="w-72 bg-white dark:bg-gray-900 border-r border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0 z-20 relative">
      
      <div className="p-4 flex flex-col overflow-y-auto flex-1 custom-scrollbar">
        
        <NavGroup title="Suchbereich">
            <NavItem id="GLOBAL" label="Globale Suche" sub="Polizeibestände (Bund/Länder)" icon="public" targetScope="global" />
            <NavItem id="CASE" label="Vorgangssuche" sub="Aktenbestand & Archiv" icon="folder_managed" targetScope="case" />
        </NavGroup>

        <NavGroup title="Suchsysteme">
            <NavItem id="INPOL" label="INPOL" sub="Polizeiliches Informationssystem" icon="local_police" targetScope="INPOL" />
            <NavItem id="ZEVIS" label="ZEVIS" sub="Verkehrszentralregister" icon="commute" targetScope="ZEVIS" />
            <NavItem id="EMA" label="EMA" sub="Einwohnermeldeamt" icon="person_pin" targetScope="EMA" />
            <FlyoutNavItem 
                id="OTHER_SYSTEMS" 
                label="Weitere Systeme" 
                icon="apps" 
                sub="AZR, SIS, RTK, ASTA..."
                items={[
                    { id: 'AZR', label: 'AZR', sub: 'Ausländerzentralregister', icon: 'public' },
                    { id: 'SIS', label: 'SIS', sub: 'Schengen Information System', icon: 'language' },
                    { id: 'NWR', label: 'NWR', sub: 'Nationales Waffenregister', icon: 'security' },
                    { id: 'RTK', label: 'RTK', sub: 'Register Telekomm.-Kennungen', icon: 'router', targetScope: 'RTK' },
                    { id: 'ASTA', label: 'ASTA', sub: 'Auskunftssystem Telemedien', icon: 'cloud_download', targetScope: 'ASTA' },
                ]}
            />
        </NavGroup>

        <NavGroup title="Auswertung">
            <NavItem id="AWAS" label="AEGIS-AWAS" sub="Auswerte- und Analyse System" icon="analytics" targetScope="AWAS" />
            <NavItem id="GEOPOLIS_V" label="GEOPOLIS V" sub="Lagevisualisierung" icon="map" targetScope="GEOPOLIS_V" />
            <NavItem id="GEOPOLIS_K" label="GEOPOLIS K" sub="Kriminalitätslagebild" icon="hub" />
            <NavItem id="PKS" label="PKS" sub="Polizeiliche Kriminalstatistik" icon="bar_chart" />
        </NavGroup>

        <NavGroup title="Werkzeuge">
            <NavItem id="SAVED" label="Gespeicherte Suchen" icon="bookmark" targetScope="SAVED" />
            <NavItem id="TASKS" label="Suchaufträge" icon="task" badge="1" targetScope="TASKS" />
            <NavItem id="HISTORY" label="Suchverlauf" icon="history" targetScope="HISTORY" />
            <NavItem id="DETAIL" label="Detailrecherche" icon="manage_search" />
        </NavGroup>

      </div>

      {/* User Context / Status Footer */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 shrink-0">
          <div className="flex items-center gap-3 px-2">
              <div className="size-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-sm border border-blue-200 dark:border-blue-800">
                  <span className="material-symbols-outlined text-sm">search</span>
              </div>
              <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">Protokoll aktiv</p>
                  <p className="text-[10px] text-gray-500 font-medium">Recherche-ID: #8922</p>
              </div>
          </div>
      </div>
    </aside>
  );
};
