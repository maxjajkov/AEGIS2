import React, { useState } from 'react';
import { Seizure, Evidence, DetailViewMode, Connection, Person, Item, Institution, Case, Location } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';
import { LocationInputWithSearch } from '../shared/LocationInputWithSearch';

interface SeizureDetailProps {
  seizure: Seizure;
  availableEvidence: Evidence[];
  availablePeople: Person[]; 
  connections: Connection[];
  caseData: Case;
  onUpdateCase: (updatedCase: Case) => void;
  onUpdate?: (seizure: Seizure) => void;
  onAddConnection?: (fromId: string, toId: string, type: string) => void;
  onDelete?: () => void;
}

export const SeizureDetail: React.FC<SeizureDetailProps> = ({ 
    seizure, 
    availableEvidence,
    availablePeople,
    connections,
    caseData,
    onUpdateCase,
    onUpdate, 
    onAddConnection,
    onDelete 
}) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isDragOver, setIsDragOver] = useState(false);

  const handleChange = (field: keyof Seizure, value: any) => {
    if (onUpdate) {
      onUpdate({ ...seizure, [field]: value });
    }
  };

  const handleLocationUpdate = (locString: string, locationId?: string, newLocation?: Location) => {
      // 1. Prepare Base Updates
      let updatedSeizure = { ...seizure, location: locString };
      
      // 2. Prepare Case Updates (Merge Logic)
      let updatedCaseData = { ...caseData };
      
      if (newLocation) {
          updatedCaseData.locations = [...(updatedCaseData.locations || []), newLocation];
      }
      
      // 3. Update the Seizure in the Case List
      updatedCaseData.seizures = updatedCaseData.seizures?.map(s => s.id === seizure.id ? updatedSeizure : s);
      
      // 4. Create Connection if needed
      if (locationId) {
          const newConnection: Connection = {
              id: Date.now().toString(),
              fromId: seizure.id,
              toId: locationId,
              type: 'Ort der Maßnahme'
          };
          updatedCaseData.connections = [...(updatedCaseData.connections || []), newConnection];
      }

      // 5. Send ONE update
      onUpdateCase(updatedCaseData);
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie diese Sicherstellung wirklich unwiderruflich löschen?')) {
          onDelete();
      }
  };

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
          const dataStr = e.dataTransfer.getData('application/polizei-app');
          if (!dataStr) return;
          const data = JSON.parse(dataStr);
          
          if (data && data.type === 'evidence' && onAddConnection) {
              onAddConnection(seizure.id, data.id, 'Sichergestellt in');
          }
      } catch (err) {
          console.error("Invalid drag data", err);
      }
  };

  const linkedEvidence = availableEvidence.filter(ev => 
      connections.some(c => 
          (c.fromId === seizure.id && c.toId === ev.id) || 
          (c.fromId === ev.id && c.toId === seizure.id)
      )
  );

  const renderContent = () => {
      if (viewMode === 'document') return <DocumentView entity={seizure} type="Sicherstellung" listData={linkedEvidence} />;
      if (viewMode === 'graph') return <NetworkGraph currentEntity={seizure as any} connections={connections} availablePeople={availablePeople} availableItems={[]} availableInstitutions={[]} />;

      return (
          <div className="space-y-6">
              <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6">
                  <h3 className="text-xs font-bold text-cyan-700 dark:text-cyan-400 uppercase tracking-widest mb-4 border-b border-cyan-100 dark:border-cyan-900/30 pb-2">Protokolldaten</h3>
                  <div className="grid grid-cols-2 gap-6">
                      
                      {/* Betroffener */}
                      <div className="col-span-2">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Betroffener / Gewahrsamsinhaber</label>
                          <select 
                            value={seizure.ownerId || ''} 
                            onChange={(e) => handleChange('ownerId', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg"
                          >
                              <option value="">Bitte wählen...</option>
                              {availablePeople.map(p => (
                                  <option key={p.id} value={p.id}>{p.lastName}, {p.firstName} ({p.role})</option>
                              ))}
                          </select>
                      </div>

                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Rechtsgrundlage</label>
                          <select 
                            value={seizure.legalBasis} 
                            onChange={(e) => handleChange('legalBasis', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                          >
                              <option value="">Bitte wählen...</option>
                              <option value="§ 94 StPO (Sicherstellung/Beschlagnahme)">§ 94 StPO (Sicherstellung/Beschlagnahme)</option>
                              <option value="§ 98 StPO (Gefahr im Verzug)">§ 98 StPO (Gefahr im Verzug)</option>
                              <option value="§ 111b StPO (Beschlagnahme zur Einziehung)">§ 111b StPO (Einziehung)</option>
                              <option value="§ 43 PolG NRW (Sicherstellung)">§ 43 PolG NRW (Gefahrenabwehr)</option>
                          </select>
                      </div>
                      
                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Grund der Maßnahme</label>
                          <select 
                            value={seizure.reason} 
                            onChange={(e) => handleChange('reason', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                          >
                              <option value="">Bitte wählen...</option>
                              <option value="Beweismittel">Beweismittel</option>
                              <option value="Einziehung">Einziehung</option>
                              <option value="Eigentumssicherung">Eigentumssicherung</option>
                              <option value="Gefahrenabwehr">Gefahrenabwehr</option>
                          </select>
                      </div>

                      {/* Richterliche Entscheidung */}
                      <div className="col-span-2">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Richterliche Bestätigung (§ 98 Abs. 2 StPO)</label>
                          <select 
                            value={seizure.judicialStatus || 'Nicht erforderlich'} 
                            onChange={(e) => handleChange('judicialStatus', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                          >
                              <option value="Nicht erforderlich">Nicht erforderlich (Einverständnis / PolG)</option>
                              <option value="Ausstehend">Ausstehend (Antrag gestellt)</option>
                              <option value="Bestätigt">Bestätigt (Beschluss liegt vor)</option>
                              <option value="Abgelehnt">Abgelehnt (Herausgabe erforderlich)</option>
                          </select>
                      </div>

                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Datum</label>
                          <input 
                            type="date" 
                            value={seizure.date} 
                            onChange={(e) => handleChange('date', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                          />
                      </div>
                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Uhrzeit</label>
                          <input 
                            type="time" 
                            value={seizure.time} 
                            onChange={(e) => handleChange('time', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                          />
                      </div>

                      <div className="col-span-2">
                          <LocationInputWithSearch 
                            label="Ort der Maßnahme"
                            value={seizure.location}
                            onUpdateEntity={handleLocationUpdate}
                            caseData={caseData}
                            onUpdateCase={onUpdateCase}
                          />
                      </div>

                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Durchsuchender Beamter</label>
                          <input 
                            type="text" 
                            value={seizure.official} 
                            onChange={(e) => handleChange('official', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                          />
                      </div>
                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Hinzugezogener Zeuge</label>
                          <input 
                            type="text" 
                            value={seizure.witness || ''} 
                            onChange={(e) => handleChange('witness', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                            placeholder="Optional"
                          />
                      </div>

                      <div className="col-span-2">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Bemerkungen / Verlauf</label>
                          <textarea 
                            rows={3}
                            value={seizure.description || ''} 
                            onChange={(e) => handleChange('description', e.target.value)} 
                            className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg" 
                            placeholder="Verlauf der Maßnahme, Widerspruch, Besonderheiten..."
                          />
                      </div>
                  </div>
              </div>

              <div 
                className={`bg-white dark:bg-gray-900 border transition-all duration-200 rounded-xl shadow-sm overflow-hidden relative ${isDragOver ? 'border-cyan-500 ring-2 ring-cyan-500/20 bg-cyan-50/10' : 'border-[#e7ebf3] dark:border-gray-800'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                  <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50">
                      <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-400 text-lg">inventory_2</span>
                          <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Verzeichnis der sichergestellten Gegenstände</h3>
                      </div>
                  </div>

                  {linkedEvidence.length === 0 ? (
                        <div className="p-10 text-center text-gray-500">
                            {isDragOver ? (
                                <div className="flex flex-col items-center animate-pulse text-cyan-600">
                                    <span className="material-symbols-outlined text-4xl mb-2">move_to_inbox</span>
                                    <p className="text-sm font-bold">Asservat hier ablegen</p>
                                </div>
                            ) : (
                                <>
                                    <span className="material-symbols-outlined text-4xl text-gray-300 mb-2">inbox</span>
                                    <p className="text-sm font-medium">Keine Asservate zugeordnet.</p>
                                    <p className="text-xs text-gray-400 mt-1">Ziehen Sie Asservate aus der Seitenleiste hierher, um sie auf das Protokoll zu setzen.</p>
                                </>
                            )}
                        </div>
                  ) : (
                      <table className="w-full text-left text-sm">
                          <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                              <tr>
                                  <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest w-20">Nr.</th>
                                  <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Gegenstand</th>
                                  <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Beschreibung</th>
                                  <th className="px-6 py-3 w-10"></th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                              {linkedEvidence.map((ev, idx) => (
                                  <tr key={ev.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                      <td className="px-6 py-3 font-mono text-xs font-bold text-gray-500">{idx + 1}</td>
                                      <td className="px-6 py-3 font-bold text-gray-900 dark:text-white">
                                          {ev.name} <span className="font-mono text-xs font-normal text-gray-400 ml-1">({ev.number})</span>
                                      </td>
                                      <td className="px-6 py-3 text-gray-600 dark:text-gray-400 text-xs">{ev.description}</td>
                                      <td className="px-6 py-3 text-right">
                                          <span className="material-symbols-outlined text-green-500 text-lg">check_circle</span>
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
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
                  Sicherstellung: {seizure.az}
                </h1>
                 <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                     seizure.status === 'Durchgeführt' ? 'bg-cyan-100 text-cyan-700' :
                     seizure.status === 'Abgebrochen' ? 'bg-red-100 text-red-700' :
                     'bg-gray-200 text-gray-700'
                 }`}>
                     {seizure.status}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">Ort: <span className="text-gray-900 dark:text-gray-300 font-medium">{seizure.location}</span></p>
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
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode}>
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

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar no-print">
          {renderContent()}
      </div>
    </section>
  );
};
