
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Item, Person, Institution, Connection, DetailViewMode, Case, Location } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';
import { VehicleMask } from './items/VehicleMask';
import { CertificateMask } from './items/CertificateMask';
import { GeneralItemMask } from './items/GeneralItemMask';

interface ItemDetailProps {
  item: Item;
  availablePeople: Person[];
  availableItems?: Item[];
  availableInstitutions?: Institution[];
  connections: Connection[];
  caseData: Case;
  onUpdateCase: (updatedCase: Case) => void;
  onUpdate?: (item: Item) => void;
  onAddConnection?: (fromId: string, toId: string, type: string) => void;
  onUpdateConnection?: (connectionId: string, newType: string) => void;
  onDeleteConnection?: (connectionId: string) => void;
  onDelete?: () => void;
  onCreateEvidence?: (item: Item) => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
  readOnly?: boolean;
  leadCaseNumber?: string;
}

type TabType = 'base' | 'description' | 'photos' | 'traces';

const ALL_TABS: { id: TabType; label: string }[] = [
    { id: 'base', label: 'Grunddaten' },
    { id: 'description', label: 'Beschreibung' },
    { id: 'photos', label: 'Lichtbilder' },
    { id: 'traces', label: 'Spuren & KTU' },
];

export const ItemDetail: React.FC<ItemDetailProps> = ({ 
  item, 
  availablePeople,
  availableItems = [],
  availableInstitutions = [],
  connections,
  caseData,
  onUpdateCase,
  onUpdate,
  onAddConnection,
  onUpdateConnection,
  onDeleteConnection,
  onDelete,
  onCreateEvidence,
  onAnalyze,
  readOnly,
  leadCaseNumber
}) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [selectedPersonId, setSelectedPersonId] = useState(availablePeople[0]?.id || '');
  const [connectionType, setConnectionType] = useState('Eigentümer');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isEvidenceWarningOpen, setIsEvidenceWarningOpen] = useState(false);

  // Tab State
  const [activeTabs, setActiveTabs] = useState<TabType[]>(['base']);
  const [currentTab, setCurrentTab] = useState<TabType>('base');
  const [isAddTabOpen, setIsAddMenuOpen] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);

  // Dynamische Bezeichnung berechnen
  const displayLabel = useMemo(() => {
    if (item.category === 'Fahrzeug') {
        const parts = [];
        if (item.brand) parts.push(item.brand);
        if (item.model) parts.push(item.model);
        let label = parts.join(' ') || 'Fahrzeug';
        if (item.plate) label += ` (${item.plate})`;
        return label;
    }
    if (item.category === 'Urkunde') {
        let label = item.certType || 'Urkunde';
        if (item.certNumber) label += ` - ${item.certNumber}`;
        return label;
    }
    // Sonstiges: Hersteller + Bezeichnung
    const parts = [];
    if (item.manufacturer) parts.push(item.manufacturer);
    if (item.name) parts.push(item.name);
    return parts.join(' ') || 'Gegenstand';
  }, [item]);

  // Automatische Synchronisation des Namens (für Sidebar/Header)
  useEffect(() => {
    if (onUpdate && item.name !== displayLabel && item.category !== 'Sonstiges') {
        onUpdate({ ...item, name: displayLabel });
    }
  }, [displayLabel, item.category]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (addMenuRef.current && !addMenuRef.current.contains(event.target as Node)) {
        setIsAddMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (field: keyof Item, value: string) => {
    if (onUpdate && !readOnly) {
      onUpdate({ ...item, [field]: value });
    }
  };

  const handleLocationUpdate = (locString: string, locationId?: string, newLocation?: Location) => {
      if (readOnly) return;
      let updatedItem = { ...item, location: locString };
      let updatedCaseData = { ...caseData };
      if (newLocation) {
          updatedCaseData.locations = [...(updatedCaseData.locations || []), newLocation];
      }
      updatedCaseData.items = updatedCaseData.items?.map(i => i.id === item.id ? updatedItem : i);
      if (locationId) {
          const newConnection: Connection = {
              id: Date.now().toString(),
              fromId: item.id,
              toId: locationId,
              type: 'Gefunden an'
          };
          updatedCaseData.connections = [...(updatedCaseData.connections || []), newConnection];
      }
      onUpdateCase(updatedCaseData);
  };

  const handleCreateConnection = () => {
    if (onAddConnection && selectedPersonId) {
      onAddConnection(selectedPersonId, item.id, connectionType);
      setIsLinkModalOpen(false);
      setSelectedPersonId('');
    }
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie diese Sache wirklich unwiderruflich löschen?')) {
          onDelete();
      }
  };

  const handleCreateEvidenceClick = () => {
      if (onCreateEvidence) {
          setIsEvidenceWarningOpen(true);
      }
  };

  const confirmEvidenceCreation = () => {
      if (onCreateEvidence) {
          onCreateEvidence(item);
          setIsEvidenceWarningOpen(false);
      }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!readOnly) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (readOnly) return;
      try {
          const data = JSON.parse(e.dataTransfer.getData('application/polizei-app'));
          if (data && onAddConnection) {
            if (data.id !== item.id && data.type !== 'location') {
                 onAddConnection(data.id, item.id, 'Eigentümer');
            }
          }
      } catch (err) {
          console.error("Invalid drag data", err);
      }
  };

  const addTab = (tabId: TabType) => {
      setActiveTabs(prev => [...prev, tabId]);
      setCurrentTab(tabId);
      setIsAddMenuOpen(false);
  };

  const myConnections = connections.filter(c => c.fromId === item.id || c.toId === item.id);
  const availableTabsToAdd = ALL_TABS.filter(t => !activeTabs.includes(t.id));

  const renderMask = () => {
      switch(item.category) {
          case 'Fahrzeug': 
              return <VehicleMask disabled={readOnly} item={item} caseData={caseData} onChange={handleChange} onLocationUpdate={handleLocationUpdate} onUpdateCase={onUpdateCase} />;
          case 'Urkunde':
              return <CertificateMask disabled={readOnly} item={item} caseData={caseData} onChange={handleChange} onLocationUpdate={handleLocationUpdate} onUpdateCase={onUpdateCase} />;
          default:
              return <GeneralItemMask disabled={readOnly} item={item} caseData={caseData} onChange={handleChange} onLocationUpdate={handleLocationUpdate} onUpdateCase={onUpdateCase} />;
      }
  }

  const renderContent = () => {
      if (viewMode === 'document') return <DocumentView entity={item} type="Sache" connections={connections} availablePeople={availablePeople} availableItems={availableItems} availableInstitutions={availableInstitutions} />;
      if (viewMode === 'graph') return <NetworkGraph currentEntity={item} connections={connections} availablePeople={availablePeople} availableItems={availableItems} availableInstitutions={availableInstitutions} />;

      return (
        <div className="space-y-6">
            {readOnly && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                    <div className="size-10 rounded-full bg-white flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                        <span className="material-symbols-outlined">lock</span>
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-blue-800 uppercase tracking-tight">Geerbte Konstante</h4>
                        <p className="text-xs text-blue-600">Dieses Objekt wird aus dem Hauptvorgang <span className="font-mono font-bold">{leadCaseNumber}</span> gespiegelt und ist schreibgeschützt.</p>
                    </div>
                </div>
            )}

            <div className={`bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6 mb-6 min-h-[400px] ${readOnly ? 'opacity-80 grayscale-[0.2]' : ''}`}>
                
                {currentTab === 'base' && (
                    <div className="flex gap-8 animate-in fade-in duration-300">
                        {/* Linke Spalte: Bild & Metadaten */}
                        <div className="w-48 shrink-0 flex flex-col gap-4">
                            <div className="aspect-square rounded-lg bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer group">
                                <span className="material-symbols-outlined text-4xl mb-2 group-hover:scale-110 transition-transform">image</span>
                                <span className="text-[10px] font-bold uppercase tracking-wide">Vorschau</span>
                            </div>
                        </div>

                        {/* Rechte Spalte: Spezialisierte Maske */}
                        <div className="flex-1">
                            {renderMask()}
                        </div>
                    </div>
                )}

                {currentTab === 'description' && (
                    <div className="animate-in fade-in duration-300">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Detaillierte Beschreibung</label>
                        <textarea 
                            disabled={readOnly}
                            value={item.description || ''} 
                            onChange={(e) => handleChange('description', e.target.value)} 
                            rows={12} 
                            className="w-full text-sm font-medium py-3 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none disabled:bg-gray-50" 
                            placeholder="Besondere Merkmale, Beschädigungen, Zustand..." 
                        />
                    </div>
                )}

                {currentTab === 'photos' && (
                    <div className="animate-in fade-in duration-300 flex flex-col items-center justify-center py-10">
                        <div className={`w-64 h-64 rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-gray-400 transition-colors cursor-pointer group ${!readOnly ? 'hover:bg-gray-100 dark:hover:bg-gray-700' : ''}`}>
                            <span className="material-symbols-outlined text-5xl mb-3 group-hover:scale-110 transition-transform">add_a_photo</span>
                            <span className="text-xs font-bold uppercase tracking-wide">Bild hinzufügen</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-4">Unterstützte Formate: JPG, PNG (Max. 5MB)</p>
                    </div>
                )}

                {currentTab === 'traces' && (
                    <div className="animate-in fade-in duration-300">
                         <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Kriminaltechnische Spuren</h3>
                            {!readOnly && <button className="text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded font-bold hover:bg-gray-200 dark:hover:bg-gray-700">+ NEUE SPUR</button>}
                         </div>
                         <div className="text-center py-12 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-xl">
                            <span className="material-symbols-outlined text-3xl text-gray-300 mb-2">fingerprint</span>
                            <p className="text-sm text-gray-500">Keine Spuren für diesen Gegenstand erfasst.</p>
                         </div>
                    </div>
                )}

            </div>
        </div>
      );
  };

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                  Sache: {displayLabel || '(Neue Sache)'}
                </h1>
                <div className="flex gap-1">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-gray-200 text-gray-600">
                      {item.category}
                    </span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${item.status === 'Sichergestellt' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                        {item.status}
                    </span>
                    {readOnly && <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-gray-200 text-gray-600 flex items-center gap-1"><span className="material-symbols-outlined text-[12px]">lock</span> Konstante</span>}
                </div>
              </div>
              <p className="text-gray-500 text-sm mt-1">Sachen-ID: <span className="font-mono text-gray-900 dark:text-gray-300">NRW-S-{item.id}</span></p>
            </div>
            <div className="flex gap-2">
              {onCreateEvidence && item.status !== 'Sichergestellt' && !readOnly && (
                  <button onClick={handleCreateEvidenceClick} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-sm transition-colors">
                    <span className="material-symbols-outlined text-sm">inventory_2</span>
                    ALS ASSERVAT SICHERN
                  </button>
              )}
              <button className="px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Abbrechen</button>
              {!readOnly && (
                <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 shadow-sm transition-colors">
                    <span className="material-symbols-outlined text-sm">save</span>
                    ZWISCHENSPEICHERN
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
             <div className="mb-6">
                 <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onAnalyze={!readOnly ? onAnalyze : undefined}>
                    <span className="text-[10px] text-gray-400 font-medium">Zuletzt aktualisiert: Gerade eben</span>
                    {onDelete && !readOnly && (
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-200 ml-4 border-l border-gray-200 pl-4">
                            <button onClick={handleDeleteClick} className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase hover:bg-red-100 transition-colors">
                                <span className="material-symbols-outlined text-sm">delete</span> Löschen
                            </button>
                        </div>
                    )}
                 </ActionToolbar>
            </div>
             {viewMode === 'mask' && (
                <div className="flex border-b border-gray-200 dark:border-gray-800 gap-2 items-end">
                    {ALL_TABS.map(tab => {
                        if (!activeTabs.includes(tab.id)) return null;
                        return (
                            <button 
                                key={tab.id}
                                onClick={() => setCurrentTab(tab.id)}
                                className={`pb-3 px-2 border-b-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                                    currentTab === tab.id 
                                    ? 'border-primary text-primary' 
                                    : 'border-transparent text-gray-500 hover:text-primary'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                    
                    {availableTabsToAdd.length > 0 && !readOnly && (
                        <div className="relative mb-2 ml-2" ref={addMenuRef}>
                            <button 
                                onClick={() => setIsAddMenuOpen(!isAddTabOpen)}
                                className="size-6 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center text-gray-500 transition-colors"
                                title="Tab hinzufügen"
                            >
                                <span className="material-symbols-outlined text-sm">add</span>
                            </button>
                            {isAddTabOpen && (
                                <div className="absolute top-full left-0 mt-1 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-30 animate-in fade-in slide-in-from-top-1 duration-150">
                                    <div className="px-3 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase">Hinzufügen</span>
                                    </div>
                                    {availableTabsToAdd.map(tab => (
                                        <button 
                                            key={tab.id}
                                            onClick={() => addTab(tab.id)}
                                            className="w-full text-left px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-primary/5 hover:text-primary transition-colors flex items-center gap-2"
                                        >
                                            <span className="size-1.5 rounded-full bg-gray-300"></span>
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
             )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar">
        {renderContent()}
        {viewMode === 'mask' && (
            <>
                <div className={`bg-white dark:bg-gray-900 border transition-all duration-200 rounded-xl shadow-sm overflow-hidden mb-8 relative ${isDragOver ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-[#e7ebf3] dark:border-gray-800'}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50">
                        <div className="flex items-center gap-2"><span className="material-symbols-outlined text-gray-400 text-lg">link</span><h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Verknüpfungen</h2></div>
                        {!readOnly && <button onClick={() => setIsLinkModalOpen(true)} className="text-[10px] font-bold text-primary hover:underline">NEUE VERKNÜPFUNG</button>}
                    </div>
                    {myConnections.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            {isDragOver ? (
                                <div className="flex flex-col items-center animate-pulse text-primary"><span className="material-symbols-outlined text-4xl mb-2">add_link</span><p className="text-sm font-bold">Hier ablegen zum Verknüpfen</p></div>
                            ) : (
                                <><span className="material-symbols-outlined text-4xl text-gray-300 mb-2">link_off</span><p className="text-sm">Keine Verknüpfungen vorhanden.</p><p className="text-xs text-gray-400 mt-1">Ziehen Sie Objekte aus der Seitenleiste hierher.</p></>
                            )}
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead><tr className="border-b border-gray-50 dark:border-gray-800"><th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Typ</th><th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Bezeichnung</th><th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Art der Verbindung</th><th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest text-right">Aktionen</th></tr></thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {myConnections.map(conn => {
                                    const otherId = conn.fromId === item.id ? conn.toId : conn.fromId;
                                    const person = availablePeople.find(p => p.id === otherId);
                                    const institution = availableInstitutions.find(i => i.id === otherId);
                                    const otherItem = availableItems.find(i => i.id === otherId); 
                                    const isEvidenceLink = conn.type === 'Asservierung';
                                    let type = 'Unbekannt'; let displayName = 'Unbekannt'; let sub = ''; let icon = 'help';
                                    if (person) { type = 'Person'; displayName = `${person.firstName} ${person.lastName}`; sub = person.role; icon = 'person'; }
                                    else if (institution) { type = 'Institution'; displayName = institution.name; sub = institution.type; icon = 'business'; }
                                    else if (otherItem) { type = 'Sache'; displayName = otherItem.name; sub = otherItem.category; icon = 'work'; }
                                    else if (isEvidenceLink) { type = 'Asservat'; displayName = 'Asservatenkarte'; sub = 'Sichergestellt'; icon = 'inventory_2'; }
                                    if (!person && !institution && !otherItem && !isEvidenceLink) return null;
                                    return (
                                        <tr key={conn.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                            <td className="px-6 py-3"><div className="flex items-center gap-2 text-gray-500"><span className="material-symbols-outlined text-lg">{icon}</span><span className="text-xs font-medium">{type}</span></div></td>
                                            <td className="px-6 py-3"><div><p className="text-xs font-bold text-gray-900 dark:text-white">{displayName}</p><p className="text-[10px] text-gray-500">{sub}</p></div></td>
                                            <td className="px-6 py-3">
                                                {/* Fix: Merged duplicate disabled attributes into one condition */}
                                                <select 
                                                    disabled={readOnly || isEvidenceLink} 
                                                    value={conn.type} 
                                                    onChange={(e) => onUpdateConnection && onUpdateConnection(conn.id, e.target.value)} 
                                                    className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 cursor-pointer focus:ring-2 focus:ring-blue-500/20 outline-none disabled:opacity-50"
                                                >
                                                    <option>Eigentümer</option>
                                                    <option>Besitzer</option>
                                                    <option>Nutzer</option>
                                                    <option>Halter</option>
                                                    <option>Fahrer</option>
                                                    <option>Tatmittel-Verwender</option>
                                                    <option>In Beziehung</option>
                                                    {isEvidenceLink && <option>Asservierung</option>}
                                                </select>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button className="text-gray-400 hover:text-primary transition-colors"><span className="material-symbols-outlined text-lg">open_in_new</span></button>
                                                    <button disabled={readOnly} onClick={() => onDeleteConnection && onDeleteConnection(conn.id)} className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30"><span className="material-symbols-outlined text-lg">delete</span></button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
                {isLinkModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"><div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200"><div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center"><h3 className="text-sm font-bold">Verknüpfung erstellen</h3><button onClick={() => setIsLinkModalOpen(false)} className="material-symbols-outlined text-gray-400 hover:text-gray-600 text-lg">close</button></div><div className="p-4 space-y-4"><div><label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Person auswählen</label><select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" value={selectedPersonId} onChange={(e) => setSelectedPersonId(e.target.value)}>{availablePeople.length === 0 && <option value="">Keine Personen verfügbar</option>}{availablePeople.map(p => (<option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.roleShort})</option>))}</select></div><div><label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Art der Verbindung</label><select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" value={connectionType} onChange={(e) => setConnectionType(e.target.value)}><option>Eigentümer</option><option>Besitzer</option><option>Nutzer</option><option>Halter</option><option>Fahrer</option><option>Tatmittel-Verwender</option><option>In Beziehung</option></select></div><button className="w-full py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 mt-2" onClick={handleCreateConnection} disabled={availablePeople.length === 0}>VERKNÜPFUNG SPEICHERN</button></div></div></div>
                )}
            </>
        )}
        {isEvidenceWarningOpen && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"><div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 p-6 animate-in zoom-in-95 duration-200"><div className="flex flex-col items-center text-center"><div className="size-14 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-4 border border-amber-200 dark:border-amber-800"><span className="material-symbols-outlined text-amber-600 dark:text-amber-500 text-3xl">inventory_2</span></div><h2 className="text-xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tight">Objekt asservieren?</h2><div className="text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed"><p className="mb-2">Aus der Sache <strong className="text-gray-900 dark:text-white">"{item.name}"</strong> wird ein neues Asservat erstellt und mit diesem Datensatz verknüpft.</p><div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-100 dark:border-amber-800"><p className="text-xs font-bold text-amber-800 dark:text-amber-400">Statusänderung: <span className="uppercase">Sichergestellt</span></p></div></div><div className="flex gap-3 w-full"><button onClick={() => setIsEvidenceWarningOpen(false)} className="flex-1 py-3 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">Abbrechen</button><button onClick={confirmEvidenceCreation} className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-colors shadow-lg shadow-amber-500/20 text-sm flex items-center justify-center gap-2"><span className="material-symbols-outlined text-lg">check_circle</span>Ja, sichern</button></div></div></div></div>
        )}
      </div>
    </section>
  );
};
