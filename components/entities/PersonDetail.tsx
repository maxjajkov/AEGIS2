
import React, { useState, useEffect } from 'react';
import { Person, Item, Institution, Connection, DetailViewMode, Location, Case, SubViewType } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';
import { CatalogInput } from '../shared/CatalogInput';
import { LocationInputWithSearch } from '../shared/LocationInputWithSearch';
import { CATALOG_DATA } from '../../data/catalogs';

interface PersonDetailProps {
  person: Person;
  availablePeople: Person[];
  availableItems: Item[];
  availableInstitutions: Institution[]; 
  connections: Connection[];
  caseData: Case; 
  onUpdateCase: (updatedCase: Case) => void;
  onUpdate?: (person: Person) => void;
  onAddConnection?: (fromId: string, toId: string, type: string) => void;
  onUpdateConnection?: (connectionId: string, newType: string) => void;
  onDeleteConnection?: (connectionId: string) => void;
  onCreateLocation?: (location: Location) => void; 
  onDelete?: () => void;
  onNavigate?: (type: SubViewType, id?: string) => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
  readOnly?: boolean;
  leadCaseNumber?: string;
}

export const PersonDetail: React.FC<PersonDetailProps> = ({ 
  person, 
  availablePeople,
  availableItems,
  availableInstitutions,
  connections,
  caseData,
  onUpdateCase,
  onUpdate, 
  onAddConnection,
  onUpdateConnection,
  onDeleteConnection,
  onDelete,
  onNavigate,
  onAnalyze,
  readOnly,
  leadCaseNumber
}) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [targetType, setTargetType] = useState<'Person' | 'Sache' | 'Institution'>('Sache');
  const [selectedTargetId, setSelectedTargetId] = useState('');
  const [connectionType, setConnectionType] = useState('Eigentümer');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isRoleDragOver, setIsRoleDragOver] = useState(false);
  const [age, setAge] = useState<string>('');

  // Find linked wanted measures
  const linkedWantedMeasures = caseData.wantedMeasures?.filter(wm => wm.personId === person.id) || [];

  useEffect(() => {
      calculateAge(person.birthDate);
  }, [person.birthDate]);

  const handleChange = (field: keyof Person, value: string) => {
    if (onUpdate && !readOnly) {
      onUpdate({ ...person, [field]: value });
    }
  };

  const handleLocationUpdate = (addressString: string, locationId?: string, newLocation?: Location) => {
      if (readOnly) return;
      // 1. Prepare Base Updates
      let updatedPerson = { ...person, address: addressString };
      
      // 2. Prepare Case Updates (Merge Logic)
      let updatedCaseData = { ...caseData };
      
      // If a new location was created by the input, add it to the case
      if (newLocation) {
          updatedCaseData.locations = [...(updatedCaseData.locations || []), newLocation];
      }
      
      // 3. Update the Person in the Case List
      updatedCaseData.people = updatedCaseData.people?.map(p => p.id === person.id ? updatedPerson : p);
      
      // 4. Create Connection if needed (Atomic update)
      if (locationId) {
          const newConnection: Connection = {
              id: Date.now().toString(),
              fromId: person.id,
              toId: locationId,
              type: 'Wohnhaft'
          };
          updatedCaseData.connections = [...(updatedCaseData.connections || []), newConnection];
      }

      // 5. Send ONE update
      onUpdateCase(updatedCaseData);
  };

  const calculateAge = (dobString?: string) => {
      if (!dobString) {
          setAge('');
          return;
      }
      const birthDate = new Date(dobString);
      const today = new Date();
      if (isNaN(birthDate.getTime())) {
          setAge('');
          return;
      }
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          calculatedAge--;
      }
      setAge(calculatedAge.toString());
  };

  const handleCreateConnection = () => {
    if (onAddConnection && selectedTargetId) {
      onAddConnection(person.id, selectedTargetId, connectionType);
      setIsLinkModalOpen(false);
      setSelectedTargetId('');
    }
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie diese Person wirklich unwiderruflich löschen?')) {
          onDelete();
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
            if (data.id !== person.id && data.type !== 'event' && data.type !== 'location') {
                 onAddConnection(person.id, data.id, 'In Beziehung');
            }
          }
      } catch (err) {
          console.error("Invalid drag data", err);
      }
  };

  const handleRoleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      if (!readOnly) setIsRoleDragOver(true);
  };

  const handleRoleDragLeave = (e: React.DragEvent) => {
      setIsRoleDragOver(false);
  };

  const handleRoleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsRoleDragOver(false);
      if (readOnly) return;
      try {
          const data = JSON.parse(e.dataTransfer.getData('application/polizei-app'));
          if (data && onAddConnection && data.type === 'event') {
              onAddConnection(person.id, data.id, 'Beteiligter');
          }
      } catch (err) {
          console.error("Invalid drag data for role", err);
      }
  };

  const handlePrint = () => {
      window.print();
  };

  const handleBirthPlaceChange = (value: string) => {
      if (readOnly) return;
      const updates: Partial<Person> = { birthPlace: value, birthCountry: 'Deutschland' };
      if (onUpdate) onUpdate({ ...person, ...updates });
  };

  const allConnections = connections.filter(c => c.fromId === person.id || c.toId === person.id);
  
  const relationshipConnections = allConnections.filter(c => {
      const otherId = c.fromId === person.id ? c.toId : c.fromId;
      const isPerson = availablePeople.some(p => p.id === otherId);
      const isItem = availableItems.some(i => i.id === otherId);
      const isInst = availableInstitutions.some(i => i.id === otherId);
      return isPerson || isItem || isInst;
  });

  const roleConnections = allConnections.filter(c => !relationshipConnections.includes(c));

  const getAvailableTargets = () => {
      if (targetType === 'Person') return availablePeople.filter(p => p.id !== person.id);
      if (targetType === 'Sache') return availableItems;
      if (targetType === 'Institution') return availableInstitutions;
      return [];
  };

  const renderContent = () => {
      if (viewMode === 'document') {
          return <DocumentView entity={person} type="Person" connections={connections} availablePeople={availablePeople} availableItems={availableItems} availableInstitutions={availableInstitutions} />;
      }
      if (viewMode === 'graph') {
          return <NetworkGraph currentEntity={person} connections={connections} availablePeople={availablePeople} availableItems={availableItems} availableInstitutions={availableInstitutions} />;
      }
      return (
        <div className="space-y-6">
            {readOnly && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                    <div className="size-10 rounded-full bg-white flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                        <span className="material-symbols-outlined">lock</span>
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-blue-800 uppercase tracking-tight">Geerbte Konstante</h4>
                        <p className="text-xs text-blue-600">Diese Person wird aus dem Hauptvorgang <span className="font-mono font-bold">{leadCaseNumber}</span> gespiegelt und ist schreibgeschützt.</p>
                    </div>
                </div>
            )}

            <div className={`bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6 mb-6 ${readOnly ? 'opacity-80 grayscale-[0.2]' : ''}`}>
                <div className="flex gap-8">
                    <div className="w-48 shrink-0 flex flex-col gap-4">
                        <div className="aspect-[3/4] rounded-lg bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer group">
                            <span className="material-symbols-outlined text-4xl mb-2 group-hover:scale-110 transition-transform">add_a_photo</span>
                            <span className="text-[10px] font-bold uppercase tracking-wide">Passbild</span>
                        </div>
                        <div>
                             <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 text-center">Ordnungsnummer</label>
                             <input 
                                disabled={readOnly}
                                type="text" 
                                value={person.orderNumber || ''} 
                                onChange={(e) => handleChange('orderNumber', e.target.value)} 
                                className="w-full text-xs font-mono text-center font-medium py-1.5 px-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded focus:ring-1 focus:ring-primary/20 focus:border-primary disabled:bg-gray-50" 
                                placeholder="---"
                             />
                        </div>
                    </div>
                    <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-5">
                        {/* Fahndung Alert - If active wanted measures exist */}
                        {linkedWantedMeasures.length > 0 && (
                            <div className="col-span-2 bg-red-50 border border-red-200 rounded-lg p-3 flex items-center justify-between animate-in fade-in slide-in-from-top-1">
                                <div className="flex items-center gap-3">
                                    <div className="size-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center">
                                        <span className="material-symbols-outlined animate-pulse">priority_high</span>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-black text-red-700 uppercase leading-none">Personenfahndung aktiv</h4>
                                        <p className="text-[10px] text-red-600 mt-0.5 font-bold">
                                            {linkedWantedMeasures.length} Ausschreibung(en) im System.
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => onNavigate && onNavigate('wanted-measure', linkedWantedMeasures[0].id)}
                                    className="bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-red-700 transition-colors shadow-sm flex items-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                                    ZUR FAHNDUNG
                                </button>
                            </div>
                        )}

                        <div className="col-span-2">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname</label>
                            <input disabled={readOnly} type="text" value={person.lastName} onChange={(e) => handleChange('lastName', e.target.value)} className="w-full text-sm font-bold py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:bg-gray-100" />
                        </div>
                        
                        <div>
                             <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
                             <input disabled={readOnly} type="text" value={person.firstName} onChange={(e) => handleChange('firstName', e.target.value)} className="w-full text-sm font-bold py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:bg-gray-100" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsname</label>
                            <input disabled={readOnly} type="text" value={person.birthName || ''} onChange={(e) => handleChange('birthName', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-gray-100" />
                        </div>

                         <div className="grid grid-cols-3 gap-4 col-span-1">
                             <div className="col-span-2">
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
                                <div className="relative">
                                    <input 
                                        disabled={readOnly}
                                        type="date" 
                                        value={person.birthDate || ''} 
                                        onChange={(e) => handleChange('birthDate', e.target.value)} 
                                        className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-gray-100" 
                                    />
                                    <span tabIndex={-1} className="absolute right-3 top-2 pointer-events-none text-gray-400 material-symbols-outlined text-lg" aria-hidden="true">calendar_today</span>
                                </div>
                             </div>
                             <div className="col-span-1">
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Alter</label>
                                <input 
                                    type="text" 
                                    value={age} 
                                    readOnly 
                                    tabIndex={-1}
                                    className="w-full text-sm font-bold text-center py-2 px-3 bg-gray-100 dark:bg-gray-700 border border-transparent rounded-lg text-gray-600 dark:text-gray-300 cursor-not-allowed" 
                                />
                             </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 col-span-1">
                            <div className="col-span-1">
                                 <CatalogInput 
                                    disabled={readOnly}
                                    label="Geburtsort"
                                    value={person.birthPlace || ''}
                                    onChange={handleBirthPlaceChange}
                                    catalog={CATALOG_DATA.birthPlace}
                                    required
                                 />
                            </div>
                            <div>
                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsland</label>
                                 <input 
                                    type="text" 
                                    value={person.birthCountry || ''} 
                                    readOnly
                                    tabIndex={-1}
                                    className="w-full text-sm font-medium py-2 px-3 bg-gray-100 dark:bg-gray-700 border border-transparent rounded-lg text-gray-600 dark:text-gray-300 cursor-not-allowed"
                                 />
                            </div>
                        </div>

                        <div className="col-span-1">
                            <CatalogInput 
                                disabled={readOnly}
                                label="Staatsangehörigkeit"
                                value={person.nationality || ''}
                                onChange={(val) => handleChange('nationality', val)}
                                catalog={CATALOG_DATA.nationality}
                                required
                            />
                        </div>

                        <div className="col-span-1">
                            <CatalogInput 
                                disabled={readOnly}
                                label="Ausgeübter Beruf"
                                value={person.job || ''}
                                onChange={(val) => handleChange('job', val)}
                                catalog={CATALOG_DATA.job}
                                required
                            />
                        </div>

                         <div className="grid grid-cols-3 gap-4 col-span-2">
                            <div className="col-span-2">
                                 <LocationInputWithSearch 
                                    disabled={readOnly}
                                    label="Wohnort"
                                    value={person.address || ''}
                                    onUpdateEntity={handleLocationUpdate}
                                    caseData={caseData}
                                    onUpdateCase={onUpdateCase}
                                 />
                            </div>
                             <div className="col-span-1">
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Erreichbarkeit</label>
                                <input disabled={readOnly} type="text" value={person.contact || ''} onChange={(e) => handleChange('contact', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-gray-100" />
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      );
  };

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0 no-print">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Person: {person.firstName || person.lastName ? `${person.firstName} ${person.lastName}` : '(Neue Person)'}</h1>
                <div className="flex gap-1">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-blue-100 text-blue-700">Beteiligter</span>
                    {readOnly && <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-gray-200 text-gray-600 flex items-center gap-1"><span className="material-symbols-outlined text-[12px]">lock</span> Konstante</span>}
                </div>
              </div>
              <p className="text-gray-500 text-sm mt-1">Personen-ID: <span className="font-mono text-gray-900 dark:text-gray-300">NRW-P-{person.id}</span></p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Abbrechen</button>
              {!readOnly && (
                <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 shadow-sm transition-colors"><span className="material-symbols-outlined text-sm">save</span>ZWISCHENSPEICHERN</button>
              )}
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
            <div className="mb-6">
                 <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onPrint={handlePrint} onAnalyze={!readOnly ? onAnalyze : undefined}>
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
                <div className="flex border-b border-gray-200 dark:border-gray-800 gap-8">
                    <button className="pb-3 border-b-2 border-primary text-primary text-xs font-bold uppercase tracking-wider">Steckbrief</button>
                    <button className="pb-3 border-b-2 border-transparent text-gray-500 hover:text-primary transition-colors text-xs font-bold uppercase tracking-wider">Personalien</button>
                    <button className="pb-3 border-b-2 border-transparent text-gray-500 hover:text-primary transition-colors text-xs font-bold uppercase tracking-wider">Wohnsitz</button>
                    <button className="pb-3 border-b-2 border-transparent text-gray-500 hover:text-primary transition-colors text-xs font-bold uppercase tracking-wider">Erreichbarkeiten</button>
                    <button className="pb-3 border-b-2 border-transparent text-gray-500 hover:text-primary transition-colors text-xs font-bold uppercase tracking-wider">Persönliches</button>
                </div>
            )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar no-print">
        {renderContent()}
        {viewMode === 'mask' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className={`bg-white dark:bg-gray-900 border transition-all duration-200 rounded-xl shadow-sm overflow-hidden mb-8 relative ${isDragOver ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-[#e7ebf3] dark:border-gray-800'}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50">
                        <div className="flex items-center gap-2"><span className="material-symbols-outlined text-gray-400 text-lg">link</span><h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Beziehungen</h2></div>
                        {!readOnly && <button onClick={() => setIsLinkModalOpen(true)} className="text-[10px] font-bold text-primary hover:underline">NEUE VERKNÜPFUNG</button>}
                    </div>
                    {relationshipConnections.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            {isDragOver ? (
                                <div className="flex flex-col items-center animate-pulse text-primary"><span className="material-symbols-outlined text-4xl mb-2">add_link</span><p className="text-sm font-bold">Hier ablegen zum Verknüpfen</p></div>
                            ) : (
                                <><span className="material-symbols-outlined text-4xl text-gray-300 mb-2">link_off</span><p className="text-sm">Keine Beziehungen vorhanden.</p><p className="text-xs text-gray-400 mt-1">Ziehen Sie Objekte aus der Seitenleiste hierher.</p></>
                            )}
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead><tr className="border-b border-gray-50 dark:border-gray-800"><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Typ</th><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Name / Bezeichnung</th><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Verbindung</th><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest text-right"></th></tr></thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {relationshipConnections.map(conn => {
                                    const otherId = conn.fromId === person.id ? conn.toId : conn.fromId;
                                    const p = availablePeople.find(x => x.id === otherId);
                                    const i = availableItems.find(x => x.id === otherId);
                                    const inst = availableInstitutions.find(x => x.id === otherId);
                                    if (!p && !i && !inst) return null;
                                    let iconName = 'help'; let category = 'Unbekannt'; let displayName = 'Unbekannt'; let subInfo = '';
                                    if (p) { iconName = 'person'; category = 'Person'; displayName = `${p.firstName} ${p.lastName}`; subInfo = p.role; }
                                    else if (i) { iconName = 'work'; category = i.category; if (i.category === 'Fahrzeug') iconName = 'directions_car'; displayName = i.name; subInfo = i.type || i.serialNumber || ''; }
                                    else if (inst) { iconName = 'business'; category = 'Institution'; displayName = inst.name; subInfo = inst.type; }
                                    return (
                                        <tr key={conn.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="px-4 py-3"><div className="flex items-center gap-2 text-gray-500"><span className="material-symbols-outlined text-lg">{iconName}</span><span className="text-xs font-medium">{category}</span></div></td>
                                            <td className="px-4 py-3"><div><p className="text-xs font-bold text-gray-900 dark:text-white">{displayName}</p><p className="text-[10px] text-gray-500">{subInfo}</p></div></td>
                                            <td className="px-4 py-3"><select disabled={readOnly} value={conn.type} onChange={(e) => onUpdateConnection && onUpdateConnection(conn.id, e.target.value)} className="w-full px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 cursor-pointer focus:ring-2 focus:ring-blue-500/20 outline-none disabled:opacity-50"><option>Eigentümer</option><option>Besitzer</option><option>Nutzer</option><option>Halter</option><option>Fahrer</option><option>Tatmittel-Verwender</option><option>In Beziehung</option><option>Geschäftlich</option><option>Mitglied</option></select></td>
                                            <td className="px-4 py-3 text-right"><div className="flex justify-end gap-2"><button disabled={readOnly} onClick={() => onDeleteConnection && onDeleteConnection(conn.id)} className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30"><span className="material-symbols-outlined text-lg">delete</span></button></div></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className={`bg-white dark:bg-gray-900 border transition-all duration-200 rounded-xl shadow-sm overflow-hidden mb-8 relative ${isRoleDragOver ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/10' : 'border-[#e7ebf3] dark:border-gray-800'}`} onDragOver={handleRoleDragOver} onDragLeave={handleRoleDragLeave} onDrop={handleRoleDrop}>
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50">
                        <div className="flex items-center gap-2"><span className="material-symbols-outlined text-gray-400 text-lg">badge</span><h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Rollen im Verfahren</h2></div>
                    </div>
                    {roleConnections.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            {isRoleDragOver ? (
                                <div className="flex flex-col items-center animate-pulse text-indigo-500"><span className="material-symbols-outlined text-4xl mb-2">event_available</span><p className="text-sm font-bold">Ereignis hier ablegen</p></div>
                            ) : (
                                <><span className="material-symbols-outlined text-4xl text-gray-300 mb-2">assignment_ind</span><p className="text-sm">Keine Rollen zugewiesen.</p><p className="text-xs text-gray-400 mt-1">Ziehen Sie Ereignisse aus der Seitenleiste hierher.</p></>
                            )}
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead><tr className="border-b border-gray-50 dark:border-gray-800"><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Ereignis</th><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Datum</th><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Rolle</th><th className="px-4 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest text-right"></th></tr></thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {roleConnections.map(conn => {
                                    const eventId = conn.fromId === person.id ? conn.toId : conn.fromId;
                                    return (
                                        <tr key={conn.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="material-symbols-outlined text-indigo-500 text-lg">event_note</span>
                                                    <span className="text-xs font-bold text-gray-900 dark:text-white">Ereignis</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-500 font-mono">ID: {eventId.substr(-4)}</td>
                                            <td className="px-4 py-3">
                                                <select 
                                                    disabled={readOnly}
                                                    value={conn.type} 
                                                    onChange={(e) => onUpdateConnection && onUpdateConnection(conn.id, e.target.value)} 
                                                    className="w-full px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-100 cursor-pointer focus:ring-2 focus:ring-indigo-500/20 outline-none disabled:opacity-50"
                                                >
                                                    <option>Beteiligter</option>
                                                    <option>Beschuldigter</option>
                                                    <option>Zeuge</option>
                                                    <option>Geschädigter</option>
                                                    <option>Tatverdächtiger</option>
                                                    <option>Meldender</option>
                                                    <option>Betroffener</option>
                                                </select>
                                            </td>
                                            <td className="px-4 py-3 text-right"><div className="flex justify-end gap-2"><button disabled={readOnly} onClick={() => onDeleteConnection && onDeleteConnection(conn.id)} className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30"><span className="material-symbols-outlined text-lg">delete</span></button></div></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {isLinkModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center"><h3 className="text-sm font-bold">Verknüpfung erstellen</h3><button onClick={() => setIsLinkModalOpen(false)} className="material-symbols-outlined text-gray-400 hover:text-gray-600 text-lg">close</button></div>
                            <div className="p-4 space-y-4">
                                <div className="flex gap-2 mb-2">{(['Person', 'Sache', 'Institution'] as const).map(t => (<button key={t} onClick={() => { setTargetType(t); setSelectedTargetId(''); }} className={`flex-1 py-1.5 text-xs font-bold rounded border ${targetType === t ? 'bg-primary text-white border-primary' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>{t}</button>))}</div>
                                <div><label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ziel auswählen</label><select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" value={selectedTargetId} onChange={(e) => setSelectedTargetId(e.target.value)}><option value="">Bitte wählen...</option>{(getAvailableTargets() as any[]).map(t => { let label = ''; if ('firstName' in t) label = `${t.firstName} ${t.lastName}`; else if ('category' in t) label = `${t.name} (${t.category})`; else label = t.name; return <option key={t.id} value={t.id}>{label}</option> })}</select></div>
                                <div><label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Art der Verbindung</label><input type="text" value={connectionType} onChange={(e) => setConnectionType(e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" /></div>
                                <button className="w-full py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 mt-2" onClick={handleCreateConnection} disabled={!selectedTargetId}>VERKNÜPFUNG SPEICHERN</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}
      </div>
    </section>
  );
};
