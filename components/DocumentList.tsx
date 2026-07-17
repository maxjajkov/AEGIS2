
import React, { useState } from 'react';
import { Document, SubViewType, DetailViewMode, Case } from '../types';
import { ActionToolbar } from './shared/ActionToolbar';
import { DocumentView } from './documents/DocumentView';
import { NetworkGraph } from './shared/NetworkGraph';

interface DocumentListProps {
  data: Document[];
  caseData: Case;
  onNavigate: (type: SubViewType, id: string) => void;
  onDelete?: (ids: string[]) => void;
}

export const DocumentList: React.FC<DocumentListProps> = ({ data, caseData, onNavigate, onDelete }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelection = (id: string) => {
      const newSet = new Set(selectedIds);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
      if (selectedIds.size === data.length) {
          setSelectedIds(new Set());
      } else {
          setSelectedIds(new Set(data.map(item => item.id)));
      }
  };

  const handleDeleteSelected = () => {
      if (onDelete && selectedIds.size > 0) {
          if (confirm(`${selectedIds.size} Dokumente wirklich löschen?`)) {
              onDelete(Array.from(selectedIds));
              setSelectedIds(new Set());
          }
      }
  };

  const getIcon = (type: string) => {
      switch(type) {
          case 'Strafanzeige': return 'gavel';
          case 'Verkehrsunfallanzeige': return 'car_crash';
          case 'OWiAnzeige': return 'local_police';
          default: return 'article';
      }
  };

  const renderTable = () => (
      <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
          {data.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                  <span className="material-symbols-outlined text-4xl mb-2 text-gray-300">folder_off</span>
                  <p>Keine Dokumente angelegt.</p>
              </div>
          ) : (
              <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-10">
                      <tr>
                          <th className="px-6 py-3 w-10">
                              <input 
                                  type="checkbox" 
                                  className="rounded border-gray-300 text-primary focus:ring-primary"
                                  checked={data.length > 0 && selectedIds.size === data.length}
                                  onChange={toggleSelectAll}
                              />
                          </th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Titel / Typ</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Nummer</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Erstellt am</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-3 w-10"></th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                      {data.map(doc => {
                          const isSelected = selectedIds.has(doc.id);
                          return (
                              <tr 
                                  key={doc.id} 
                                  onClick={() => onNavigate('document', doc.id)}
                                  className={`cursor-pointer transition-colors ${isSelected ? 'bg-primary/5' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
                              >
                                  <td className="px-6 py-3" onClick={(e) => e.stopPropagation()}>
                                      <input 
                                          type="checkbox" 
                                          className="rounded border-gray-300 text-primary focus:ring-primary"
                                          checked={isSelected}
                                          onChange={() => toggleSelection(doc.id)}
                                      />
                                  </td>
                                  <td className="px-6 py-3">
                                      <div className="flex items-center gap-2">
                                          <span className="material-symbols-outlined text-gray-400">{getIcon(doc.type)}</span>
                                          <div>
                                              <span className="font-bold block text-gray-900 dark:text-white">{doc.title || doc.type}</span>
                                              {doc.title && doc.title !== doc.type && <span className="text-[10px] text-gray-500">{doc.type}</span>}
                                          </div>
                                      </div>
                                  </td>
                                  <td className="px-6 py-3 font-mono text-xs">{doc.number}</td>
                                  <td className="px-6 py-3 text-gray-500">{new Date(doc.createdAt).toLocaleDateString()}</td>
                                  <td className="px-6 py-3">
                                      {doc.status === 'Signiert' ? (
                                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-green-100 text-green-700 flex items-center gap-1 w-fit">
                                              <span className="material-symbols-outlined text-[10px]">verified_user</span>
                                              Signiert
                                          </span>
                                      ) : (
                                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                              doc.status === 'Entwurf' ? 'bg-gray-100 text-gray-600' :
                                              doc.status === 'Fertiggestellt' ? 'bg-blue-100 text-blue-700' :
                                              'bg-gray-100 text-gray-600'
                                          }`}>
                                              {doc.status}
                                          </span>
                                      )}
                                  </td>
                                  <td className="px-6 py-3 text-right">
                                      <span className="material-symbols-outlined text-gray-300 hover:text-primary transition-colors text-lg">chevron_right</span>
                                  </td>
                              </tr>
                          );
                      })}
                  </tbody>
              </table>
          )}
      </div>
  );

  const renderContent = () => {
      if (viewMode === 'document') {
          return <DocumentView 
                    type="document-list" 
                    listData={data} 
                    entity={caseData as any} 
                  />;
      }
      if (viewMode === 'graph') {
          return <NetworkGraph 
                    currentEntity={caseData} 
                    connections={caseData.connections || []}
                    availablePeople={caseData.people || []}
                    availableItems={caseData.items || []}
                    availableInstitutions={caseData.institutions || []}
                 />;
      }
      return renderTable();
  };

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0 no-print">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Dokumente</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-gray-200 text-gray-600">
                    {data.length} Einträge
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
            <div className="mb-6">
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode}>
                    {selectedIds.size > 0 && (
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-200">
                            <span className="text-xs font-bold text-gray-500">{selectedIds.size} ausgewählt</span>
                            <button 
                                onClick={handleDeleteSelected}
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
      <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar no-print">
        {renderContent()}
      </div>
      
      {/* Print Fallbacks */}
      {viewMode === 'mask' && (
        <div className="hidden print:block">
             <DocumentView type="document-list" listData={data} entity={caseData as any} />
        </div>
      )}
      {viewMode === 'graph' && (
        <div className="hidden print:block h-screen w-screen">
             <NetworkGraph currentEntity={caseData} connections={caseData.connections || []} availablePeople={caseData.people || []} availableItems={caseData.items || []} availableInstitutions={caseData.institutions || []} />
        </div>
      )}
    </section>
  );
};
