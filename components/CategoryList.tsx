
import React, { useState, useEffect } from 'react';
import { SubViewType, Person, Item, Institution, Event, Evidence, Trace, Location, DetailViewMode, Case, CaseFile, Dispatch, WantedMeasure } from '../types';
import { ActionToolbar } from './shared/ActionToolbar';
import { DocumentView } from './documents/DocumentView';
import { NetworkGraph } from './shared/NetworkGraph';

interface CategoryListProps {
  type: SubViewType;
  data: any[];
  caseData?: Case;
  onNavigate: (type: SubViewType, id: string) => void;
  onDelete?: (ids: string[]) => void;
}

export const CategoryList: React.FC<CategoryListProps> = ({ type, data, caseData, onNavigate, onDelete }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
      setSelectedIds(new Set());
  }, [type, data]);

  const getTitle = () => {
    switch(type) {
      case 'person-list': return 'Personen';
      case 'item-list': return 'Sachen';
      case 'location-list': return 'Örtlichkeiten';
      case 'institution-list': return 'Institutionen';
      case 'event-list': return 'Anlässe / Maßnahmen';
      case 'evidence-list': return 'Asservate';
      case 'trace-list': return 'Spuren';
      case 'caseFile-list': return 'Vorgangsakten';
      case 'dispatch-list': return 'Ein- und Ausgänge';
      case 'wanted-measure-list': return 'Personenfahndungen';
      default: return 'Liste';
    }
  };

  const handlePrint = () => {
      window.print();
  };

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
          if (confirm(`${selectedIds.size} Einträge wirklich löschen?`)) {
              onDelete(Array.from(selectedIds));
              setSelectedIds(new Set());
          }
      }
  };

  const renderGenericTable = (
      columns: { header: string, width?: string, render: (item: any) => React.ReactNode }[]
  ) => {
      return (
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
              {columns.map((col, idx) => (
                  <th key={idx} className={`px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest ${col.width || ''}`}>
                      {col.header}
                  </th>
              ))}
              <th className="px-6 py-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {data.map(item => {
                const isSelected = selectedIds.has(item.id);
                // Special handling for caseFile and dispatch type navigation
                const targetType = type === 'caseFile-list' ? 'caseFile' : type === 'dispatch-list' ? 'dispatch' : type === 'wanted-measure-list' ? 'wanted-measure' : type.replace('-list', '') as SubViewType;
                
                return (
                    <tr 
                        key={item.id} 
                        onClick={() => onNavigate(targetType, item.id)} 
                        className={`cursor-pointer transition-colors ${isSelected ? 'bg-primary/5' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
                    >
                        <td className="px-6 py-3" onClick={(e) => { e.stopPropagation(); }}>
                            <input 
                                type="checkbox" 
                                className="rounded border-gray-300 text-primary focus:ring-primary"
                                checked={isSelected}
                                onChange={() => toggleSelection(item.id)}
                            />
                        </td>
                        {columns.map((col, idx) => (
                            <td key={idx} className="px-6 py-3 text-gray-700 dark:text-gray-300">
                                {col.render(item)}
                            </td>
                        ))}
                        <td className="px-6 py-3 text-right">
                            <span className="material-symbols-outlined text-gray-300 hover:text-primary transition-colors text-lg">chevron_right</span>
                        </td>
                    </tr>
                );
            })}
          </tbody>
        </table>
      );
  };

  const renderTable = () => {
    if (!data || data.length === 0) {
      return (
        <div className="p-12 text-center text-gray-500">
          <span className="material-symbols-outlined text-4xl mb-2 text-gray-300">inbox</span>
          <p>Keine Einträge vorhanden.</p>
        </div>
      );
    }

    if (type === 'person-list') {
      return renderGenericTable([
          { header: 'Name', render: (p: Person) => <span className="font-bold">{p.firstName} {p.lastName}</span> },
          { header: 'Rolle', render: (p: Person) => (
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    p.roleColor === 'red' ? 'bg-red-100 text-red-800' :
                    p.roleColor === 'green' ? 'bg-green-100 text-green-800' :
                    'bg-blue-100 text-blue-800'
                }`}>
                    {p.role}
                </span>
          )},
          { header: 'Geburtsdatum', render: (p: Person) => p.birthDate || '-' },
          { header: 'Wohnort', render: (p: Person) => p.address || '-' }
      ]);
    }

    if (type === 'item-list') {
      return renderGenericTable([
          { header: 'Bezeichnung', render: (i: Item) => <span className="font-bold">{i.name}</span> },
          { header: 'Kategorie', render: (i: Item) => i.category },
          { header: 'Nummer / Merkmal', render: (i: Item) => <span className="font-mono text-xs">{i.serialNumber || i.type || '-'}</span> },
          { header: 'Status', render: (i: Item) => i.status }
      ]);
    }

    if (type === 'location-list') {
        return renderGenericTable([
            { header: 'Bezeichnung', render: (l: Location) => (
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-gray-400">
                        {l.captureMode === 'coordinate' ? 'explore' : l.captureMode === 'network' ? 'add_road' : l.captureMode === 'internet' ? 'language' : 'home'}
                    </span>
                    <span className="font-bold">{l.name}</span>
                </div>
            ) },
            { header: 'Erfassungsart', render: (l: Location) => (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    l.captureMode === 'internet' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
                }`}>
                    {l.captureMode === 'network' ? 'Straßennetz' : l.captureMode === 'coordinate' ? 'Koordinate' : l.captureMode === 'internet' ? 'Internet' : 'Adresse'}
                </span>
            )},
            { header: 'Details', render: (l: Location) => {
                if (l.captureMode === 'address') return `${l.street || ''} ${l.houseNumber || ''}, ${l.city || ''}`;
                if (l.captureMode === 'network') return `${l.roadType || ''} ${l.roadNumber || ''}, km ${l.kilometer || ''}`;
                if (l.captureMode === 'internet') return l.url || l.ipAddress || '-';
                return `${l.xCoord || ''} / ${l.yCoord || ''}`;
            }},
            { header: 'Typ', render: (l: Location) => l.locationType || '-' }
        ]);
    }

    if (type === 'institution-list') {
        return renderGenericTable([
            { header: 'Name', render: (i: Institution) => <span className="font-bold">{i.name}</span> },
            { header: 'Art', render: (i: Institution) => i.type },
            { header: 'Rolle', render: (i: Institution) => i.role },
            { header: 'Kontakt', render: (i: Institution) => i.email || i.phone || '-' }
        ]);
    }

    if (type === 'event-list') {
        return renderGenericTable([
            { header: 'Titel', render: (e: Event) => <span className="font-bold">{e.title || e.type}</span> },
            { header: 'Typ', render: (e: Event) => e.type },
            { header: 'Datum / Zeit', render: (e: Event) => `${e.date} ${e.time}` },
            { header: 'Ort', render: (e: Event) => e.location || '-' }
        ]);
    }

    if (type === 'evidence-list') {
        return renderGenericTable([
            { header: 'Nummer', render: (e: Evidence) => <span className="font-mono font-bold">{e.number}</span> },
            { header: 'Bezeichnung', render: (e: Evidence) => e.name },
            { header: 'Lagerort', render: (e: Evidence) => e.storageLocation },
            { header: 'Status', render: (e: Evidence) => e.status }
        ]);
    }

    if (type === 'trace-list') {
        return renderGenericTable([
            { header: 'Nummer', render: (t: Trace) => <span className="font-mono font-bold">{t.number}</span> },
            { header: 'Art', render: (t: Trace) => t.type },
            { header: 'Gesichert am', render: (t: Trace) => t.securedAt },
            { header: 'Ergebnis', render: (t: Trace) => t.result || 'Ausstehend' }
        ]);
    }

    if (type === 'caseFile-list') {
        return renderGenericTable([
            { header: 'Bezeichnung', render: (f: CaseFile) => (
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-gray-500">book</span>
                    <span className="font-bold">{f.name}</span>
                </div>
            )},
            { header: 'Typ', render: (f: CaseFile) => f.type },
            { header: 'Status', render: (f: CaseFile) => (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${f.status === 'Finalisiert' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {f.status}
                </span>
            )},
            { header: 'Inhalt', render: (f: CaseFile) => `${f.sections.length} Abschnitte` }
        ]);
    }

    if (type === 'dispatch-list') {
        return renderGenericTable([
            { header: 'Typ', render: (d: Dispatch) => d.type },
            { header: 'Empfänger', render: (d: Dispatch) => <span className="font-bold">{d.recipient}</span> },
            { header: 'Status', render: (d: Dispatch) => (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    d.status === 'Versendet' ? 'bg-green-100 text-green-700' :
                    d.status === 'Signiert' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                }`}>
                    {d.status}
                </span>
            )},
            { header: 'Erstellt am', render: (d: Dispatch) => new Date(d.createdAt).toLocaleDateString() }
        ]);
    }

    if (type === 'wanted-measure-list') {
        return renderGenericTable([
            { header: 'Name', render: (w: WantedMeasure) => <span className="font-bold">{w.lastName}, {w.firstName}</span> },
            { header: 'Grund', render: (w: WantedMeasure) => w.reason },
            { header: 'Status', render: (w: WantedMeasure) => (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    w.status === 'Aktiv' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                }`}>
                    {w.status}
                </span>
            )},
            { header: 'Risiko', render: (w: WantedMeasure) => w.riskLevel }
        ]);
    }

    return null;
  };

  const renderContent = () => {
      if (viewMode === 'document') {
          return <DocumentView 
                    type={type} 
                    listData={data} 
                    entity={caseData as any} 
                  />;
      }
      if (viewMode === 'graph' && caseData) {
          return <NetworkGraph 
                    currentEntity={caseData} 
                    connections={caseData.connections || []}
                    availablePeople={caseData.people || []}
                    availableItems={caseData.items || []}
                    availableInstitutions={caseData.institutions || []}
                 />;
      }
      return (
        <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
            {renderTable()}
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
                  {getTitle()}
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-gray-200 text-gray-600">
                    {data.length} Einträge
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
            <div className="mb-6">
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onPrint={handlePrint}>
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
      {viewMode === 'mask' && (
        <div className="hidden print:block">
             <DocumentView type={type} listData={data} entity={caseData as any} />
        </div>
      )}
      {viewMode === 'graph' && caseData && (
        <div className="hidden print:block h-screen w-screen">
             <NetworkGraph currentEntity={caseData} connections={caseData.connections || []} availablePeople={caseData.people || []} availableItems={caseData.items || []} availableInstitutions={caseData.institutions || []} />
        </div>
      )}
    </section>
  );
};
