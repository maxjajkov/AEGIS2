
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Case, CaseView, SubViewType, Location, Person, Item } from '../../types';
import { SidebarAddEntity } from './SidebarAddEntity';
import { getPersonSidebarIcon, getItemSidebarIcon, getDocumentSidebarIcon, getEventSidebarIcon, getWantedSidebarIcon } from '../../sidebarData';
import { SidebarHeader } from './SidebarHeader';
import { SidebarRelationView } from './SidebarRelationView';
import { INITIAL_CASES } from '../../data';

interface SidebarProps {
  caseData: Case; 
  activeView?: CaseView;
  onNavigate?: (view: CaseView) => void;
  onAddElement?: (type: string, subtype?: string) => void;
  onUpdateCase?: (updatedCase: Case) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ caseData, activeView, onNavigate, onAddElement, onUpdateCase }) => {
  const [viewMode, setViewMode] = useState<'OBJECTS' | 'RELATIONS'>('OBJECTS');
  const [filterText, setFilterText] = useState('');
  
  const [sidebarWidth, setSidebarWidth] = useState(288); 
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    dispatches: true,
    documents: true,
    people: true,
    items: true,
    locations: true,
    institutions: true,
    events: true,
    evidence: true,
    traces: true,
    measures: true,
    wantedMeasures: true, 
    caseFiles: true, 
    directories: true,
  });
  
  const startResizing = (e: React.MouseEvent) => {
      setIsResizing(true);
      e.preventDefault();
  };

  useEffect(() => {
      const stopResizing = () => setIsResizing(false);
      
      const resize = (e: MouseEvent) => {
          if (isResizing) {
              const newWidth = e.clientX;
              if (newWidth > 260 && newWidth < 800) {
                  setSidebarWidth(newWidth);
              }
          }
      };

      if (isResizing) {
          window.addEventListener('mousemove', resize);
          window.addEventListener('mouseup', stopResizing);
      }

      return () => {
          window.removeEventListener('mousemove', resize);
          window.removeEventListener('mouseup', stopResizing);
      };
  }, [isResizing]);
  
  const inheritedData = useMemo(() => {
    if (!caseData.leadLink || !caseData.inheritedEntityIds) return { people: [], items: [] };
    const lead = INITIAL_CASES.find(c => c.id === caseData.leadLink?.id);
    if (!lead) return { people: [], items: [] };

    return {
      people: (lead.people || []).filter(p => caseData.inheritedEntityIds?.includes(p.id)).map(p => ({ ...p, isInherited: true, leadNumber: lead.number })),
      items: (lead.items || []).filter(i => caseData.inheritedEntityIds?.includes(i.id)).map(i => ({ ...i, isInherited: true, leadNumber: lead.number }))
    };
  }, [caseData.leadLink, caseData.inheritedEntityIds]);

  const combinedPeople = useMemo(() => {
    return [...(caseData.people || []), ...inheritedData.people];
  }, [caseData.people, inheritedData.people]);

  const combinedItems = useMemo(() => {
    return [...(caseData.items || []), ...inheritedData.items];
  }, [caseData.items, inheritedData.items]);

  if (!caseData) return null;

  const toggleSection = (section: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleAll = (open: boolean) => {
    setExpandedSections({
        dispatches: open,
        documents: open,
        people: open,
        items: open,
        locations: open,
        institutions: open,
        events: open,
        evidence: open,
        traces: open,
        measures: open,
        wantedMeasures: open, 
        caseFiles: open,
        directories: open,
    });
  };

  const handleNavigate = (type: SubViewType, id?: string) => {
    if (onNavigate) {
      onNavigate({ type, id });
    }
  };

  const handleDragStart = (e: React.DragEvent, type: string, id: string, label: string) => {
      e.dataTransfer.setData('application/polizei-app', JSON.stringify({ type, id }));
      e.dataTransfer.setData('application/polizei-app-relation', JSON.stringify({ id, type }));
      e.dataTransfer.effectAllowed = 'copyLink';

      const dragGhost = document.createElement('div');
      dragGhost.style.position = 'absolute';
      dragGhost.style.top = '-1000px';
      dragGhost.className = "flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg shadow-2xl font-bold text-xs border border-white/20";
      dragGhost.innerHTML = `<span class="material-symbols-outlined text-sm">${type === 'caseFile' ? 'book' : 'inventory_2'}</span> <span>${label}</span>`;
      document.body.appendChild(dragGhost);
      e.dataTransfer.setDragImage(dragGhost, 0, 0);
      setTimeout(() => document.body.removeChild(dragGhost), 0);
  };

  const getLocationIcon = (loc: Location) => {
      if (loc.captureMode === 'coordinate') return 'explore';
      if (loc.captureMode === 'network') return 'add_road';
      if (loc.captureMode === 'internet') return 'language';
      return 'location_on';
  };

  const isBaseActive = activeView?.type === 'base';

  const matchFilter = (text: string) => !filterText || text.toLowerCase().includes(filterText.toLowerCase());

  return (
    <aside 
        ref={sidebarRef}
        className="bg-white dark:bg-gray-900 border-r border-[#e7ebf3] flex flex-col shrink-0 z-20 relative group/sidebar"
        style={{ width: sidebarWidth }}
    >
      
      <div className="shrink-0 flex flex-col">
        <SidebarHeader 
            onNavigate={(v) => handleNavigate(v.type as SubViewType, v.id)}
            isBaseActive={isBaseActive}
            viewMode={viewMode}
            onToggleViewMode={() => setViewMode(prev => prev === 'OBJECTS' ? 'RELATIONS' : 'OBJECTS')}
            filterText={filterText}
            onFilterChange={setFilterText}
        />

        {caseData.leadLink && caseData.subordinateContext && (
            <div className="mx-4 mb-2 p-2 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900/50 animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                    <span className="material-symbols-outlined text-sm">label</span>
                    <span className="text-[10px] font-black uppercase tracking-widest truncate">{caseData.subordinateContext}</span>
                </div>
            </div>
        )}
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto flex-1 custom-scrollbar">
        
        {viewMode === 'RELATIONS' ? (
             <SidebarRelationView 
                caseData={caseData} 
                activeView={activeView}
                onNavigate={handleNavigate}
                onUpdateCase={onUpdateCase || (() => {})} 
                filterText={filterText}
                sidebarWidth={sidebarWidth} 
             />
        ) : (
             <div className="p-4 pt-0">
                <h3 className="px-3 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1 mt-4">Akteninhalt</h3>
          
                  {/* Case Directories (Verzeichnisse) */}
                  {caseData.caseDirectories && caseData.caseDirectories.length > 0 && matchFilter("Verzeichnisse") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'case-directory-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('case-directory-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-amber-500">folder_open</span>
                                  <p className="text-sm font-semibold">Verzeichnisse</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.caseDirectories.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('directories', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.directories ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.directories && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.caseDirectories.filter(d => d.type === 'FOLDER').filter(d => matchFilter(d.title)).map(d => (
                                      <div 
                                          key={d.id}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === d.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('case-directory', d.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-amber-500">folder</span>
                                          <p className="text-xs truncate font-medium">{d.title}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Dispatches (Ein- und Ausgänge) */}
                  {caseData.dispatches && caseData.dispatches.length > 0 && matchFilter("Ein- und Ausgänge") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'dispatch-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('dispatch-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-indigo-600">move_to_inbox</span>
                                  <p className="text-sm font-semibold">Ein- und Ausgänge</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.dispatches.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('dispatches', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.dispatches ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.dispatches && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.dispatches.filter(d => matchFilter(d.recipient)).map(d => (
                                      <div 
                                          key={d.id}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === d.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('dispatch', d.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-indigo-500">outbox</span>
                                          <p className="text-xs truncate font-medium">{d.recipient}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Case Files (Akten) */}
                  {caseData.caseFiles && caseData.caseFiles.length > 0 && matchFilter("Vorgangsakten") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'caseFile-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('caseFile-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-slate-700">history_edu</span>
                                  <p className="text-sm font-semibold">Vorgangsakten</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.caseFiles.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('caseFiles', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.caseFiles ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.caseFiles && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.caseFiles.filter(cf => matchFilter(cf.name)).map(cf => (
                                      <div 
                                          key={cf.id}
                                          draggable
                                          onDragStart={(e) => handleDragStart(e, 'caseFile', cf.id, cf.name)}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === cf.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('caseFile', cf.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-slate-500">book</span>
                                          <p className="text-xs truncate font-medium">{cf.name}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Documents */}
                  {caseData.documents && caseData.documents.length > 0 && matchFilter("Dokumente") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'document-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('document-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-blue-500">description</span>
                                  <p className="text-sm font-semibold">Dokumente</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.documents.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('documents', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.documents ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.documents && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.documents.filter(doc => matchFilter(doc.type) || matchFilter(doc.number)).map(doc => {
                                      const meta = getDocumentSidebarIcon(doc.type);
                                      return (
                                        <div 
                                            key={doc.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, 'document', doc.id, doc.type)}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === doc.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                            onClick={() => handleNavigate('document', doc.id)}
                                        >
                                            <span className={`material-symbols-outlined text-base ${meta.color}`}>{meta.icon}</span>
                                            <p className="text-xs truncate font-medium">{doc.type}</p>
                                        </div>
                                      );
                                  })}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Measures */}
                  {caseData.seizures && caseData.seizures.length > 0 && matchFilter("Maßnahmen") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'seizure-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('seizure-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-cyan-600">policy</span>
                                  <p className="text-sm font-semibold">Maßnahmen</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.seizures.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('measures', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.measures ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.measures && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.seizures.filter(s => matchFilter(s.az) || matchFilter(s.description || '')).map(s => (
                                      <div 
                                          key={s.id}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === s.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('seizure', s.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-cyan-600">folder_zip</span>
                                          <p className="text-xs truncate font-medium">Sicherstellung {s.date}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Wanted Measures (Personenfahndung) */}
                  {caseData.wantedMeasures && caseData.wantedMeasures.length > 0 && matchFilter("Personenfahndung") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'wanted-measure-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('wanted-measure-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-red-600">person_search</span>
                                  <p className="text-sm font-semibold">Personenfahndung</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.wantedMeasures.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('wantedMeasures', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.wantedMeasures ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.wantedMeasures && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.wantedMeasures.filter(wm => matchFilter(wm.lastName) || matchFilter(wm.firstName)).map(wm => {
                                      const meta = getWantedSidebarIcon(wm.riskLevel);
                                      return (
                                          <div 
                                              key={wm.id}
                                              className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === wm.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                              onClick={() => handleNavigate('wanted-measure', wm.id)}
                                          >
                                              <span className={`material-symbols-outlined text-base ${meta.color}`}>{meta.icon}</span>
                                              <p className="text-xs truncate font-medium">{wm.lastName}, {wm.firstName}</p>
                                          </div>
                                      );
                                  })}
                              </div>
                          )}
                      </div>
                  )}

                  {/* People */}
                  {combinedPeople.length > 0 && matchFilter("Personen") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'person-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('person-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-red-500">group</span>
                                  <p className="text-sm font-semibold">Personen</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{combinedPeople.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('people', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.people ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.people && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {combinedPeople.filter(p => matchFilter(p.lastName) || matchFilter(p.firstName) || matchFilter(p.role)).map(person => {
                                      const meta = getPersonSidebarIcon(person.role);
                                      const isInherited = (person as any).isInherited;
                                      return (
                                        <div 
                                            key={person.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, 'person', person.id, `${person.lastName}, ${person.firstName}`)}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 relative ${activeView?.id === person.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                            onClick={() => handleNavigate('person', person.id)}
                                        >
                                            <span className={`material-symbols-outlined text-base ${isInherited ? 'text-gray-300' : meta.color}`}>{meta.icon}</span>
                                            <p className={`text-xs truncate ${isInherited ? 'italic opacity-70' : 'font-medium'}`}>
                                                {(person.firstName || person.lastName) ? `${person.firstName} ${person.lastName}` : '(Unbenannte Person)'}
                                            </p>
                                            {isInherited && (
                                                <span className="material-symbols-outlined text-[10px] text-gray-400 absolute right-1" title={`Konstante aus Hauptvorgang ${(person as any).leadNumber}`}>lock</span>
                                            )}
                                        </div>
                                      );
                                  })}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Items */}
                  {combinedItems.length > 0 && matchFilter("Sachen") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'item-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('item-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-orange-500">work</span>
                                  <p className="text-sm font-semibold">Sachen</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{combinedItems.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('items', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.items ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.items && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {combinedItems.filter(i => matchFilter(i.name) || matchFilter(i.category)).map(item => {
                                      const meta = getItemSidebarIcon(item.category);
                                      const isInherited = (item as any).isInherited;
                                      return (
                                        <div 
                                            key={item.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, 'item', item.id, item.name)}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 relative ${activeView?.id === item.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                            onClick={() => handleNavigate('item', item.id)}
                                        >
                                            <span className={`material-symbols-outlined text-base ${isInherited ? 'text-gray-300' : meta.color}`}>{meta.icon}</span>
                                            <p className={`text-xs truncate ${isInherited ? 'italic opacity-70' : 'font-medium'}`}>
                                                {item.name || '(Unbenannte Sache)'}
                                            </p>
                                            {isInherited && (
                                                <span className="material-symbols-outlined text-[10px] text-gray-400 absolute right-1" title={`Konstante aus Hauptvorgang ${(item as any).leadNumber}`}>lock</span>
                                            )}
                                        </div>
                                      );
                                  })}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Locations */}
                  {caseData.locations && caseData.locations.length > 0 && matchFilter("Örtlichkeiten") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'location-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('location-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-teal-500">location_on</span>
                                  <p className="text-sm font-semibold">Örtlichkeiten</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.locations.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('locations', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.locations ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.locations && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.locations.filter(l => matchFilter(l.name)).map(loc => (
                                      <div 
                                          key={loc.id}
                                          draggable
                                          onDragStart={(e) => handleDragStart(e, 'location', loc.id, loc.name)}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === loc.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('location', loc.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-teal-500">{getLocationIcon(loc)}</span>
                                          <p className="text-xs truncate font-medium">{loc.name || '(Unbenannter Ort)'}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Institutions */}
                  {caseData.institutions && caseData.institutions.length > 0 && matchFilter("Institutionen") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'institution-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('institution-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-purple-500">business</span>
                                  <p className="text-sm font-semibold">Institutionen</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.institutions.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('institutions', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.institutions ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.institutions && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.institutions.filter(i => matchFilter(i.name)).map(inst => (
                                      <div 
                                          key={inst.id}
                                          draggable
                                          onDragStart={(e) => handleDragStart(e, 'institution', inst.id, inst.name)}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === inst.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('institution', inst.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-purple-500">business</span>
                                          <p className="text-xs truncate font-medium">{inst.name || '(Unbenannte Institution)'}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Events */}
                  {caseData.events && caseData.events.length > 0 && matchFilter("Ereignisse") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'event-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('event-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-indigo-500">event_note</span>
                                  <p className="text-sm font-semibold">Ereignisse</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.events.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('events', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.events ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.events && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.events.filter(e => matchFilter(e.title) || matchFilter(e.type)).map(event => {
                                      const meta = getEventSidebarIcon(event.type);
                                      return (
                                        <div 
                                            key={event.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, 'event', event.id, event.title || event.type)}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === event.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                            onClick={() => handleNavigate('event', event.id)}
                                        >
                                            <span className={`material-symbols-outlined text-base ${meta.color}`}>{meta.icon}</span>
                                            <p className="text-xs truncate font-medium">{event.title || event.type}</p>
                                        </div>
                                      );
                                  })}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Evidence */}
                  {caseData.evidence && caseData.evidence.length > 0 && matchFilter("Asservate") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'evidence-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('evidence-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-amber-600">inventory_2</span>
                                  <p className="text-sm font-semibold">Asservate</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.evidence.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('evidence', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.evidence ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.evidence && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.evidence.filter(e => matchFilter(e.name) || matchFilter(e.number)).map(ev => (
                                      <div 
                                          key={ev.id}
                                          draggable
                                          onDragStart={(e) => handleDragStart(e, 'evidence', ev.id, ev.name || ev.number)}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === ev.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('evidence', ev.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-amber-600">inventory_2</span>
                                          <p className="text-xs truncate font-medium">{ev.name || ev.number}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}

                  {/* Traces */}
                  {caseData.traces && caseData.traces.length > 0 && matchFilter("Spuren") && (
                      <div className="flex flex-col gap-1 mt-1">
                          <div 
                              className={`flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group select-none ${activeView?.type === 'trace-list' ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => handleNavigate('trace-list')}
                          >
                              <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-xl text-emerald-600">fingerprint</span>
                                  <p className="text-sm font-semibold">Spuren</p>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 rounded text-gray-600 dark:text-gray-300 font-bold">{caseData.traces.length}</span>
                                  <span 
                                      onClick={(e) => toggleSection('traces', e)}
                                      className={`material-symbols-outlined text-base text-gray-400 hover:text-gray-600 p-0.5 rounded hover:bg-gray-200 transition-transform ${expandedSections.traces ? 'rotate-180' : ''}`}
                                  >
                                      expand_more
                                  </span>
                              </div>
                          </div>
                          {expandedSections.traces && (
                              <div className="flex flex-col gap-1 ml-6 border-l-2 border-gray-100 dark:border-gray-800 transition-all">
                                  {caseData.traces.filter(t => matchFilter(t.number) || matchFilter(t.type)).map(trace => (
                                      <div 
                                          key={trace.id}
                                          draggable
                                          onDragStart={(e) => handleDragStart(e, 'trace', trace.id, trace.number)}
                                          className={`flex items-center gap-2 px-3 py-1.5 rounded-r-lg cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${activeView?.id === trace.id ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-[2px]' : 'text-gray-600 dark:text-gray-400'}`}
                                          onClick={() => handleNavigate('trace', trace.id)}
                                      >
                                          <span className="material-symbols-outlined text-base text-emerald-600">fingerprint</span>
                                          <p className="text-xs truncate font-medium">{trace.number}</p>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}
              </div>
        )}
      </div>
      
      <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 shrink-0">
        <div className="flex items-center justify-center gap-4 mb-3">
          <button 
              onClick={() => toggleAll(true)}
              className="text-[10px] font-bold text-gray-500 hover:text-primary uppercase tracking-tighter transition-colors"
          >
              Alle öffnen
          </button>
          <div className="w-px h-3 bg-gray-300 dark:bg-gray-700"></div>
          <button 
              onClick={() => toggleAll(false)}
              className="text-[10px] font-bold text-gray-500 hover:text-primary uppercase tracking-tighter transition-colors"
          >
              Alle schließen
          </button>
        </div>
        <SidebarAddEntity onAddElement={onAddElement} />
      </div>

      <div 
          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/50 group-hover/sidebar:bg-gray-200 dark:group-hover/sidebar:bg-gray-800 transition-colors z-30"
          onMouseDown={startResizing}
      ></div>
    </aside>
  );
};
