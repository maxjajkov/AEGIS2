
import React, { useState } from 'react';
import { Institution, Person, Item, Connection, DetailViewMode, Case, Location } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';
import { LocationInputWithSearch } from '../shared/LocationInputWithSearch';

interface InstitutionDetailProps {
  institution: Institution;
  availablePeople: Person[];
  availableItems: Item[];
  availableInstitutions: Institution[]; 
  connections: Connection[];
  caseData: Case;
  onUpdateCase: (updatedCase: Case) => void;
  onUpdate?: (inst: Institution) => void;
  onAddConnection?: (fromId: string, toId: string, type: string) => void;
  onUpdateConnection?: (connectionId: string, newType: string) => void;
  onDeleteConnection?: (connectionId: string) => void;
  onDelete?: () => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

export const InstitutionDetail: React.FC<InstitutionDetailProps> = ({ 
  institution, 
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
  onAnalyze
}) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [targetType, setTargetType] = useState<'Person' | 'Sache' | 'Institution'>('Person');
  const [selectedTargetId, setSelectedTargetId] = useState('');
  const [connectionType, setConnectionType] = useState('Geschäftlich');
  const [isDragOver, setIsDragOver] = useState(false);

  const handleChange = (field: keyof Institution, value: string) => {
    if (onUpdate) {
      onUpdate({ ...institution, [field]: value });
    }
  };

  const handleLocationUpdate = (locString: string, locationId?: string, newLocation?: Location) => {
      // 1. Prepare Base Updates
      let updatedInst = { ...institution, address: locString };
      
      // 2. Prepare Case Updates (Merge Logic)
      let updatedCaseData = { ...caseData };
      
      if (newLocation) {
          updatedCaseData.locations = [...(updatedCaseData.locations || []), newLocation];
      }
      
      // 3. Update the Institution in the Case List
      updatedCaseData.institutions = updatedCaseData.institutions?.map(i => i.id === institution.id ? updatedInst : i);
      
      // 4. Create Connection if needed
      if (locationId) {
          const newConnection: Connection = {
              id: Date.now().toString(),
              fromId: institution.id,
              toId: locationId,
              type: 'Sitz der Institution'
          };
          updatedCaseData.connections = [...(updatedCaseData.connections || []), newConnection];
      }

      // 5. Send ONE update
      onUpdateCase(updatedCaseData);
  };

  const handleCreateConnection = () => {
    if (onAddConnection && selectedTargetId) {
      onAddConnection(institution.id, selectedTargetId, connectionType);
      setIsLinkModalOpen(false);
      setSelectedTargetId('');
    }
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie diese Institution wirklich unwiderruflich löschen?')) {
          onDelete();
      }
  };

  const myConnections = connections.filter(c => c.fromId === institution.id || c.toId === institution.id);

   const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      try {
          const data = JSON.parse(e.dataTransfer.getData('application/polizei-app'));
          if (data && onAddConnection) {
            if (data.id !== institution.id && data.type !== 'location') {
                 onAddConnection(institution.id, data.id, 'In Beziehung');
            }
          }
      } catch (err) {
          console.error("Invalid drag data", err);
      }
  };

  const getAvailableTargets = () => {
      if (targetType === 'Person') return availablePeople;
      if (targetType === 'Sache') return availableItems;
      if (targetType === 'Institution') return availableInstitutions.filter(i => i.id !== institution.id);
      return [];
  };

  const renderContent = () => {
      if (viewMode === 'document') return <DocumentView 
            entity={institution} 
            type="Institution"
            connections={connections}
            availablePeople={availablePeople}
            availableItems={availableItems}
            availableInstitutions={availableInstitutions}
        />;
      if (viewMode === 'graph') return <NetworkGraph currentEntity={institution} connections={connections} availablePeople={availablePeople} availableItems={availableItems} availableInstitutions={availableInstitutions} />;

      return (
        <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6 mb-6">
            <div className="flex gap-8">
                <div className="w-48 shrink-0">
                    <div className="aspect-square rounded-lg bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-gray-400">
                        <span className="material-symbols-outlined text-4xl mb-2">business</span>
                    </div>
                </div>
                <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-5">
                    <div className="col-span-2">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Name</label>
                        <input type="text" value={institution.name} onChange={(e) => handleChange('name', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" />
                    </div>
                    <div>
                         <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Art</label>
                         <select value={institution.type} onChange={(e) => handleChange('type', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
                            <option value="">Bitte wählen...</option>
                            <option value="Behörde">Behörde</option>
                            <option value="Firma">Firma</option>
                            <option value="Verein">Verein</option>
                            <option value="Sonstiges">Sonstiges</option>
                         </select>
                    </div>
                    <div>
                         <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Rolle</label>
                         <input type="text" value={institution.role} onChange={(e) => handleChange('role', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" />
                    </div>
                    <div className="col-span-2">
                        <LocationInputWithSearch 
                            label="Anschrift"
                            value={institution.address || ''}
                            onUpdateEntity={handleLocationUpdate}
                            caseData={caseData}
                            onUpdateCase={onUpdateCase}
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ansprechpartner</label>
                        <input type="text" value={institution.contactPerson || ''} onChange={(e) => handleChange('contactPerson', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Telefon / Email</label>
                        <input type="text" value={institution.email || ''} onChange={(e) => handleChange('email', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" />
                    </div>
                </div>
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
                  Institution: {institution.name || '(Neue Institution)'}
                </h1>
                <div className="flex gap-1">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-purple-100 text-purple-700">
                      {institution.type || 'Typ'}
                    </span>
                </div>
              </div>
              <p className="text-gray-500 text-sm mt-1">ID: <span className="font-mono text-gray-900 dark:text-gray-300">NRW-I-{institution.id}</span></p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 shadow-sm transition-colors">
                <span className="material-symbols-outlined text-sm">save</span>
                SPEICHERN
              </button>
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
            <div className="mb-6">
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onAnalyze={onAnalyze}>
                    {onDelete && (
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-200 ml-4 border-l border-gray-200 pl-4">
                            <button 
                                onClick={handleDeleteClick}
                                className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase hover:bg-red-100 transition-colors"
                            >
                                <span className="material-symbols-outlined text-sm">delete</span> Löschen
                            </button>
                        </div>
                    )}
                </ActionToolbar>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar">
        {renderContent()}

        {viewMode === 'mask' && (
            <>
                <div 
                    className={`bg-white dark:bg-gray-900 border transition-all duration-200 rounded-xl shadow-sm overflow-hidden mb-8 relative ${isDragOver ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-[#e7ebf3] dark:border-gray-800'}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50">
                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-gray-400 text-lg">link</span>
                            <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Verknüpfungen</h2>
                        </div>
                        <button 
                        onClick={() => setIsLinkModalOpen(true)}
                        className="text-[10px] font-bold text-primary hover:underline"
                        >
                        NEUE VERKNÜPFUNG
                        </button>
                    </div>
                    
                    {myConnections.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <span className="material-symbols-outlined text-4xl text-gray-300 mb-2">link_off</span>
                            <p className="text-sm">Keine Verknüpfungen erfasst.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-50 dark:border-gray-800">
                                    <th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Typ</th>
                                    <th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Gegenstand</th>
                                    <th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest">Beziehung</th>
                                    <th className="px-6 py-3 font-bold text-[10px] text-gray-400 uppercase tracking-widest text-right">Aktionen</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {myConnections.map(conn => {
                                    const otherId = conn.fromId === institution.id ? conn.toId : conn.fromId;
                                    const person = availablePeople.find(p => p.id === otherId);
                                    const item = availableItems.find(i => i.id === otherId);
                                    const inst = availableInstitutions.find(i => i.id === otherId);
                                    let type = 'Unbekannt'; let name = 'Unbekannt'; let icon = 'help';
                                    if (person) { type='Person'; name=`${person.firstName} ${person.lastName}`; icon='person'; }
                                    else if (item) { type='Sache'; name=item.name; icon='work'; }
                                    else if (inst) { type='Institution'; name=inst.name; icon='business'; }
                                    return (
                                        <tr key={conn.id}>
                                            <td className="px-6 py-3 flex items-center gap-2 text-gray-500"><span className="material-symbols-outlined text-lg">{icon}</span>{type}</td>
                                            <td className="px-6 py-3 font-bold text-gray-900 dark:text-white">{name}</td>
                                            <td className="px-6 py-3">
                                                <select 
                                                    value={conn.type} 
                                                    onChange={(e) => onUpdateConnection && onUpdateConnection(conn.id, e.target.value)}
                                                    className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 cursor-pointer focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                >
                                                    <option>Geschäftlich</option>
                                                    <option>Mitglied</option>
                                                    <option>Eigentümer</option>
                                                    <option>In Beziehung</option>
                                                </select>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <button onClick={() => onDeleteConnection && onDeleteConnection(conn.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                                    <span className="material-symbols-outlined text-lg">delete</span>
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
                {isLinkModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                            <h3 className="text-sm font-bold">Verknüpfung erstellen</h3>
                            <button onClick={() => setIsLinkModalOpen(false)} className="material-symbols-outlined text-gray-400 hover:text-gray-600 text-lg">close</button>
                            </div>
                            <div className="p-4 space-y-4">
                            <div className="flex gap-2 mb-2">
                                {(['Person', 'Sache', 'Institution'] as const).map(t => (
                                    <button key={t} onClick={() => { setTargetType(t); setSelectedTargetId(''); }} className={`flex-1 py-1.5 text-xs font-bold rounded border ${targetType === t ? 'bg-primary text-white border-primary' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>{t}</button>
                                ))}
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ziel auswählen</label>
                                <select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" value={selectedTargetId} onChange={(e) => setSelectedTargetId(e.target.value)}>
                                    <option value="">Bitte wählen...</option>
                                    {(getAvailableTargets() as any[]).map(t => {
                                        let label = '';
                                        if ('firstName' in t) label = `${t.firstName} ${t.lastName}`;
                                        else if ('category' in t) label = `${t.name} (${t.category})`;
                                        else label = t.name;
                                        return <option key={t.id} value={t.id}>{label}</option>
                                    })}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Art der Verbindung</label>
                                <input type="text" value={connectionType} onChange={(e) => setConnectionType(e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" />
                            </div>
                            <button className="w-full py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 mt-2" onClick={handleCreateConnection} disabled={!selectedTargetId}>VERKNÜPFUNG SPEICHERN</button>
                            </div>
                        </div>
                    </div>
                )}
            </>
        )}
      </div>
    </section>
  );
};
