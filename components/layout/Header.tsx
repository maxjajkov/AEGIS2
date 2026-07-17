
import React, { useState, useRef, useEffect } from 'react';
import { Tab, ResearchScope } from '../../types';
import { NotificationsModal } from '../modals/NotificationsModal';
import { UserModal } from '../modals/UserModal';
import { SyncStatusModal } from '../modals/SyncStatusModal';
import { AboutAegis } from '../modals/AboutAegis';

interface HeaderProps {
  tabs: Tab[];
  activeTabId: string;
  onTabClick: (id: string) => void;
  onTabClose: (id: string, e: React.MouseEvent) => void;
  // Actions passed from App
  onCreateCase?: () => void;
  onDashboardNavigate?: (view: string) => void;
  onAddElement?: (type: string, subtype?: string) => void;
  onOpenResearch?: (scope?: ResearchScope) => void;
  onOpenDirectory?: (type: string) => void;
  onOpenConnectionStatus?: () => void; 
  onOpenSettings?: () => void;
  onOpenTraining?: () => void;
}

// Definition for recursive menu items
interface MenuItem {
    label?: string;
    icon?: string;
    action?: () => void;
    separator?: boolean;
    header?: boolean; // Label for section headers
    children?: MenuItem[]; // Nested items (Flyout)
}

// Single Item Component (Supports Recursion)
const DropdownItem: React.FC<{ item: MenuItem; closeMenu: () => void }> = ({ item, closeMenu }) => {
    const [isHovered, setIsHovered] = useState(false);

    // Separator
    if (item.separator) {
        return <div className="h-px bg-gray-100 dark:bg-gray-800 my-1 mx-2"></div>;
    }

    // Section Header
    if (item.header) {
        return (
            <div className="px-4 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2 first:mt-0 select-none">
                {item.label}
            </div>
        );
    }

    const hasChildren = item.children && item.children.length > 0;

    return (
        <div 
            className="relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <button
                onClick={(e) => {
                    if (!hasChildren) {
                        e.stopPropagation();
                        if (item.action) item.action();
                        closeMenu();
                    }
                }}
                className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 text-sm transition-colors group
                    ${isHovered ? 'bg-gray-50 dark:bg-gray-800 text-primary' : 'text-gray-700 dark:text-gray-200'}
                `}
            >
                <div className="flex items-center gap-3">
                    <span className={`material-symbols-outlined text-lg ${item.icon ? (isHovered ? 'text-primary' : 'text-gray-400') : 'opacity-0'}`}>
                        {item.icon || 'circle'}
                    </span>
                    <span>{item.label}</span>
                </div>
                {hasChildren && (
                    <span className="material-symbols-outlined text-sm text-gray-400">chevron_right</span>
                )}
            </button>

            {/* Flyout Menu */}
            {hasChildren && isHovered && (
                <div 
                    className="absolute left-full top-0 pl-1 z-50 animate-in fade-in slide-in-from-left-1 duration-150"
                >
                    {/* Invisible bridge to prevent closing when moving cursor slowly */}
                    <div className="absolute -left-2 top-0 w-4 h-full bg-transparent"></div>
                    
                    <div className="min-w-[220px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl py-2 relative">
                        {item.children!.map((child, idx) => (
                            <DropdownItem key={idx} item={child} closeMenu={closeMenu} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// Main Dropdown Component
const NavDropdown = ({ 
    label, 
    items,
    isOpen,
    onToggle,
    closeMenu
}: { 
    label: string; 
    items: MenuItem[]; 
    isOpen: boolean;
    onToggle: (e: React.MouseEvent) => void;
    closeMenu: () => void;
}) => {
    return (
        <div className="relative h-full flex items-center">
            <button 
                onClick={onToggle}
                className={`text-sm font-medium hover:text-primary transition-colors flex items-center gap-1 px-3 py-1.5 rounded-md select-none
                    ${isOpen ? 'bg-gray-100 dark:bg-gray-800 text-primary' : 'text-gray-700 dark:text-gray-300'}
                `}
            >
                {label}
                <span className={`material-symbols-outlined text-sm transition-transform ${isOpen ? 'rotate-180' : ''}`}>expand_more</span>
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    {items.map((item, idx) => (
                        <DropdownItem key={idx} item={item} closeMenu={closeMenu} />
                    ))}
                </div>
            )}
        </div>
    );
};

export const Header: React.FC<HeaderProps> = ({ 
    tabs, 
    activeTabId, 
    onTabClick, 
    onTabClose, 
    onCreateCase, 
    onDashboardNavigate,
    onAddElement,
    onOpenResearch,
    onOpenDirectory,
    onOpenConnectionStatus,
    onOpenSettings,
    onOpenTraining
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  // Close menus when clicking outside
  useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
          if (activeMenu) {
             setActiveMenu(null);
          }
      };
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
  }, [activeMenu]);

  const toggleMenu = (menuId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setActiveMenu(activeMenu === menuId ? null : menuId);
  };

  const closeAllMenus = () => setActiveMenu(null);

  const handleOpenSettings = () => {
      setIsUserModalOpen(false);
      onOpenSettings?.();
  };

  // --- MENU STRUCTURE ---

  const menuVorgang: MenuItem[] = [
      { header: true, label: 'Vorgang' },
      { label: 'Neuer Vorgang', icon: 'add_circle', action: onCreateCase },
      { separator: true },
      { 
          label: 'Ansicht & Navigation', 
          icon: 'view_quilt',
          children: [
            { label: 'Meine Vorgänge', icon: 'folder_shared', action: () => onDashboardNavigate?.('my-cases') },
            { label: 'Alle Vorgänge (Behörde)', icon: 'folder_open', action: () => onDashboardNavigate?.('all-cases') },
            { separator: true },
            { label: 'Offene Vorgänge', icon: 'pending', action: () => onDashboardNavigate?.('import') },
          ]
      },
      { separator: true },
      { 
          label: 'Verwaltung', 
          icon: 'inventory',
          children: [
              { label: 'Posteingang', icon: 'inbox', action: () => onDashboardNavigate?.('inbox') },
              { label: 'Postausgang', icon: 'outbox', action: () => onDashboardNavigate?.('outbox') },
              { separator: true },
              { label: 'Meldung / Rapport', icon: 'assignment', action: () => onDashboardNavigate?.('report') },
          ]
      },
      { separator: true },
      { label: 'Drucken / Export', icon: 'print', action: () => window.print() },
  ];

  const menuBearbeiten: MenuItem[] = [
      { label: 'Rückgängig', icon: 'undo', action: () => document.execCommand('undo') },
      { label: 'Wiederholen', icon: 'redo', action: () => document.execCommand('redo') },
      { separator: true },
      { label: 'Kopieren', icon: 'content_copy', action: () => document.execCommand('copy') },
      { label: 'Einfügen', icon: 'content_paste', action: () => document.execCommand('paste') },
      { separator: true },
      { label: 'Alle auswählen', icon: 'select_all', action: () => {} },
  ];

  const menuHinzufuegen: MenuItem[] = [
      { header: true, label: 'Aktenführung' },
      { label: 'Ausgang (Abverfügung)', icon: 'outbox', action: () => onAddElement?.('dispatch') },
      { label: 'Akte (Vorgangsheft)', icon: 'history_edu', action: () => onAddElement?.('caseFile') },
      { separator: true },
      { header: true, label: 'Entitäten' },
      { 
          label: 'Subjekte (Personen)', 
          icon: 'person_add',
          children: [
              { label: 'Natürliche Person', icon: 'person', action: () => onAddElement?.('person') },
              { label: 'Juristische Person / Institution', icon: 'business', action: () => onAddElement?.('institution') },
          ]
      },
      { 
          label: 'Objekte', 
          icon: 'inventory_2',
          children: [
              { label: 'Sache / Gegenstand', icon: 'work', action: () => onAddElement?.('item', 'Sonstiges') },
              { label: 'Fahrzeug (KFZ)', icon: 'directions_car', action: () => onAddElement?.('item', 'Fahrzeug') },
              { label: 'Tatmittel', icon: 'handyman', action: () => onAddElement?.('item', 'Tatmittel') },
              { label: 'Betäubungsmittel', icon: 'medication', action: () => onAddElement?.('item', 'Diebesgut') },
          ]
      },
      { separator: true },
      { 
          label: 'Tatort & Zeit', 
          icon: 'place',
          children: [
            { label: 'Örtlichkeit', icon: 'location_on', action: () => onAddElement?.('location') },
            { label: 'Ereignis / Zeit', icon: 'event', action: () => onAddElement?.('event') },
          ]
      },
      { separator: true },
      { 
          label: 'Aktenbestandteile', 
          icon: 'folder_zip',
          children: [
            { label: 'Dokument / Bericht', icon: 'description', action: () => onAddElement?.('document') },
            { label: 'Spur', icon: 'fingerprint', action: () => onAddElement?.('trace') },
            { label: 'Asservat', icon: 'extension', action: () => onAddElement?.('evidence') },
          ]
      },
  ];

  const menuMassnahmen: MenuItem[] = [
      { header: true, label: 'Strafprozessual' },
      { 
          label: 'Freiheitsentziehend', 
          icon: 'lock',
          children: [
              { label: 'Vorläufige Festnahme', icon: 'pan_tool', action: () => {} },
              { label: 'Ingewahrsamnahme', icon: 'fence', action: () => {} },
              { label: 'Verhaftung (Haftbefehl)', icon: 'gavel', action: () => {} },
          ]
      },
      { 
          label: 'Erkennungsdienst', 
          icon: 'face',
          children: [
              { label: 'ED-Behandlung (umfassend)', icon: 'portrait', action: () => {} },
              { label: 'DNA-Entnahme', icon: 'science', action: () => {} },
              { label: 'Fingerabdrücke (Fast-ID)', icon: 'fingerprint', action: () => {} },
          ]
      },
      { separator: true },
      {
          label: 'Fahndung',
          icon: 'search',
          children: [
              { label: 'Personenfahndung', icon: 'person_search', action: () => onAddElement?.('wanted-measure') },
              { label: 'Sachfahndung', icon: 'find_in_page', action: () => {} }
          ]
      },
      { separator: true },
      { header: true, label: 'Gefahrenabwehr' },
      { label: 'Platzverweis', icon: 'directions_walk', action: () => {} },
      { label: 'Sicherstellung', icon: 'shield_lock', action: () => {} },
      { label: 'Durchsuchung', icon: 'door_open', action: () => {} },
  ];

  const menuRecherche: MenuItem[] = [
      { header: true, label: 'Auskunftssysteme' },
      { label: 'Globale Suche', icon: 'public', action: () => onOpenResearch?.('global') },
      { separator: true },
      { 
          label: 'Polizei & Justiz', 
          icon: 'local_police',
          children: [
            { label: 'INPOL', icon: 'policy', action: () => onOpenResearch?.('INPOL') },
            { label: 'SIS (Schengen)', icon: 'language', action: () => onOpenResearch?.('SIS') },
            { label: 'NWR (Waffen)', icon: 'security', action: () => onOpenResearch?.('NWR') },
          ]
      },
      { 
          label: 'Verwaltung & Bürger', 
          icon: 'account_balance',
          children: [
            { label: 'EMA (Einwohnermeldeamt)', icon: 'person_pin', action: () => onOpenResearch?.('EMA') },
            { label: 'ZEVIS (Fahrzeugregister)', icon: 'commute', action: () => onOpenResearch?.('ZEVIS') },
            { label: 'AZR (Ausländerregister)', icon: 'flag', action: () => onOpenResearch?.('AZR') },
          ]
      },
      { 
          label: 'Technik & Cyber', 
          icon: 'memory',
          children: [
            { label: 'RTK (Telekom-Kennungen)', icon: 'router', action: () => onOpenResearch?.('RTK') },
            { label: 'ASTA (Bestandsdaten)', icon: 'cloud', action: () => onOpenResearch?.('ASTA') },
          ]
      },
  ];

  const menuSystem: MenuItem[] = [
      { header: true, label: 'Status & Diagnose' },
      { label: 'Verbindungsstatus', icon: 'signal_cellular_alt', action: () => onOpenConnectionStatus?.() },
      { label: 'Systemauslastung', icon: 'memory', action: () => {} },
      { label: 'Updates & Version', icon: 'system_update', action: () => {} },
      { separator: true },
      { label: 'Schulungsumgebung', icon: 'school', action: () => onOpenTraining?.() },
      { separator: true },
      { header: true, label: 'Konfiguration' },
      { label: 'Einstellungen', icon: 'settings', action: () => onOpenSettings?.() },
      { label: 'Tastaturkürzel', icon: 'keyboard', action: () => {} },
      { separator: true },
      { label: 'Hilfe / Support', icon: 'help', action: () => {} },
      { label: 'Über AEGIS', icon: 'info', action: () => setIsAboutModalOpen(true) },
  ];

  return (
    <header className="flex flex-col border-b border-solid border-[#e7ebf3] bg-white dark:bg-gray-900 z-30 shrink-0 relative">
      <div className="flex items-center justify-between px-6 py-2">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 text-primary cursor-pointer" onClick={() => onDashboardNavigate?.('my-cases')}>
            <div className="size-8 flex items-center justify-center bg-primary/10 rounded-lg">
              <span className="material-symbols-outlined text-primary text-[28px]">shield</span>
            </div>
            <h2 className="text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-tight">AEGIS</h2>
          </div>
          
          <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 hidden md:block"></div>

          {/* MAIN MENU */}
          <nav className="flex items-center gap-1 hidden md:flex h-full">
            <NavDropdown 
                label="Vorgang" 
                items={menuVorgang} 
                isOpen={activeMenu === 'vorgang'} 
                onToggle={(e) => toggleMenu('vorgang', e)} 
                closeMenu={closeAllMenus}
            />
            <NavDropdown 
                label="Bearbeiten" 
                items={menuBearbeiten} 
                isOpen={activeMenu === 'bearbeiten'} 
                onToggle={(e) => toggleMenu('bearbeiten', e)} 
                closeMenu={closeAllMenus}
            />
            <NavDropdown 
                label="Hinzufügen" 
                items={menuHinzufuegen} 
                isOpen={activeMenu === 'hinzufuegen'} 
                onToggle={(e) => toggleMenu('hinzufuegen', e)} 
                closeMenu={closeAllMenus}
            />
            <NavDropdown 
                label="Maßnahmen" 
                items={menuMassnahmen} 
                isOpen={activeMenu === 'massnahmen'} 
                onToggle={(e) => toggleMenu('massnahmen', e)} 
                closeMenu={closeAllMenus}
            />
            <NavDropdown 
                label="Recherche" 
                items={menuRecherche} 
                isOpen={activeMenu === 'recherche'} 
                onToggle={(e) => toggleMenu('recherche', e)} 
                closeMenu={closeAllMenus}
            />
            <NavDropdown 
                label="System" 
                items={menuSystem} 
                isOpen={activeMenu === 'system'} 
                onToggle={(e) => toggleMenu('system', e)} 
                closeMenu={closeAllMenus}
            />
          </nav>

        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center min-w-40 h-9 max-w-64 relative">
            <span className="material-symbols-outlined absolute left-3 text-gray-400 text-xl">search</span>
            <input className="w-full h-full pl-10 pr-4 rounded-lg text-sm bg-gray-100 border-none focus:ring-2 focus:ring-primary/20 placeholder:text-gray-500" placeholder="Schnellsuche..." type="text" />
          </label>
          
          <div className="flex gap-2 relative">
            {/* Sync Manager Button */}
            <div className="relative">
                <button
                    onClick={() => setIsSyncModalOpen(!isSyncModalOpen)}
                    className={`flex items-center justify-center rounded-lg h-9 w-9 transition-colors ${isSyncModalOpen ? 'bg-primary text-white shadow-md' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                    title="Synchronisation"
                >
                    <span className="material-symbols-outlined">cloud_sync</span>
                </button>
                <SyncStatusModal isOpen={isSyncModalOpen} onClose={() => setIsSyncModalOpen(false)} />
            </div>

            {/* Notifications Button */}
            <button 
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className={`flex items-center justify-center rounded-lg h-9 w-9 transition-colors relative ${isNotificationOpen ? 'bg-primary text-white shadow-md' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
            >
              <span className="material-symbols-outlined">notifications</span>
              {!isNotificationOpen && <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full ring-1 ring-white"></span>}
            </button>
            <NotificationsModal isOpen={isNotificationOpen} onClose={() => setIsNotificationOpen(false)} />
          </div>

          <div className="h-8 w-px bg-gray-200 mx-2"></div>
          <div 
            className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 p-1.5 pl-3 rounded-lg transition-colors group select-none"
            onClick={() => setIsUserModalOpen(true)}
          >
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold leading-none text-gray-900 dark:text-white group-hover:text-primary transition-colors">PHK Müller</p>
              <p className="text-[10px] text-gray-500">Dienststelle 12</p>
            </div>
            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-8 ring-2 ring-transparent group-hover:ring-primary/20 transition-all" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBfcD3Vx5usyiaMr0xnXowKwe_SB33fFdMVViMyIlu-5TwS8SIgWtJwp5ueFaZ72scPVkGKwK5_kiK_VKJt0gaePOdGiW4QmWWiq0XRxJ54JH6P_jzxR63uUoAZ82lxmpMmzYCo6PoMCTg0ce_YM6L3VD7tjWxPwgj1ZgrfCs6kTtiqiAuAut7lhGqnOEZs51iZ6zjK0nghuPwCECQgX8zeoJOSstoe-50mh9_MnujtRLHGOW0Ou0PoZHX3uLKlqqytotDIzYoS-TMI")' }}></div>
          </div>
          
          <UserModal 
            isOpen={isUserModalOpen} 
            onClose={() => setIsUserModalOpen(false)} 
            onOpenSettings={handleOpenSettings}
          />

          <AboutAegis 
            isOpen={isAboutModalOpen}
            onClose={() => setIsAboutModalOpen(false)}
          />
        </div>
      </div>
      <div className="flex border-t border-[#e7ebf3] bg-gray-50 dark:bg-gray-800 px-6 gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabClick(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-xs font-bold uppercase tracking-wider transition-colors shrink-0 ${
              activeTabId === tab.id
                ? 'border-primary bg-white dark:bg-gray-900 text-primary'
                : 'border-transparent text-gray-500 hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-lg">
              {tab.type === 'home' ? 'home' : tab.type === 'research' ? 'search' : tab.type === 'directory' ? 'menu_book' : tab.type === 'training' ? 'school' : 'description'}
            </span>
            <span>{tab.title}</span>
            {tab.type !== 'home' && (
              <span 
                className="material-symbols-outlined text-sm ml-2 cursor-pointer hover:bg-gray-200 rounded-full p-0.5"
                onClick={(e) => onTabClose(tab.id, e)}
              >
                close
              </span>
            )}
          </button>
        ))}
      </div>
    </header>
  );
};
