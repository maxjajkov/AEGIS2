
import React, { useState } from 'react';
import { 
  Case, 
  Tab, 
  ResearchScope, 
  GlobalSearchTab, 
  OpenCase, 
  SubViewType, 
  CaseView, 
  Person, 
  Item, 
  Location, 
  Institution, 
  Event, 
  Evidence, 
  Trace, 
  Document, 
  Seizure, 
  WantedMeasure, 
  CaseFile, 
  Dispatch,
  ApprovalRequest,
  DocumentTemplate,
  CaseFileEntry
} from './types';
import { INITIAL_CASES, INITIAL_OPEN_CASES, INITIAL_TABS } from './data';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { DashboardModule } from './components/modules/DashboardModule';
import { CaseModule } from './components/modules/CaseModule';
import { ResearchContainer } from './components/research/ResearchContainer';
import { ResearchContextModal } from './components/research/ResearchContextModal';
import { ResearchSidebar } from './components/research/ResearchSidebar';
import { ResearchRightSidebar } from './components/research/ResearchRightSidebar';
import { DirectoryModule } from './components/modules/DirectoryModule';
import { ResearchMapModule } from './components/modules/ResearchMapModule';
import { BuildingDashboard } from './components/map/BuildingDashboard';
import { TrainingModule } from './components/modules/TrainingModule';
import { ConnectionStatusModal } from './components/modals/ConnectionStatusModal';
import { generateMockDirectoryContent } from './data/mockDirectoryContent';
import { PersonalSettingsModal } from './components/modals/PersonalSettingsModal';

const App: React.FC = () => {
  const [tabs, setTabs] = useState<Tab[]>(INITIAL_TABS);
  const [activeTabId, setActiveTabId] = useState<string>('home');
  const [cases, setCases] = useState<Case[]>(INITIAL_CASES);
  const [openCases, setOpenCases] = useState<OpenCase[]>(INITIAL_OPEN_CASES);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>([]);
  
  const [dashboardView, setDashboardView] = useState('my-cases');
  
  const [researchContextData, setResearchContextData] = useState<any | null>(null);
  const [isResearchModalOpen, setIsResearchModalOpen] = useState(false);
  const [pendingResearchScope, setPendingResearchScope] = useState<ResearchScope | null>(null);
  const [connectionStatusOpen, setConnectionStatusOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Tablet Mode State
  const [isTabletMode, setIsTabletMode] = useState(false);

  const activeTab = tabs.find(t => t.id === activeTabId);

  const handleCaseNavigate = (type: SubViewType, id?: string) => {
    if (!activeTab || activeTab.type !== 'case') return;
    
    setTabs(prev => prev.map(t => {
      if (t.id === activeTab.id) {
        return { ...t, activeSubView: { type, id } };
      }
      return t;
    }));
  };

  const updateCaseData = (caseId: string, updater: (c: Case) => Case) => {
    setCases(prev => prev.map(c => {
      if (c.id === caseId) {
        const updated = updater(c);
        return updated;
      }
      return c;
    }));
    
    setTabs(prev => prev.map(t => {
        if (t.data && t.data.id === caseId) {
             const currentCase = cases.find(c => c.id === caseId);
             if (currentCase) return { ...t, data: updater(currentCase) };
        }
        return t;
    }));
  };

  const handleAddElement = (type: string, subtype?: string) => {
    if (!activeTab || !activeTab.data) return;
    const currentCase = activeTab.data as Case;
    const newId = Date.now().toString();
    let updater: (c: Case) => Case = (c) => c;
    let newView: CaseView = { type: 'base' };
    
    switch (type) {
        case 'case-directory':
            const mockContent = generateMockDirectoryContent(currentCase.agent);
            updater = (c) => ({ ...c, caseDirectories: [...(c.caseDirectories || []), ...mockContent] });
            newView = { type: 'case-directory', id: mockContent[0].id };
            break;
        case 'document':
            let template: DocumentTemplate | null = null;
            try {
                if (subtype) template = JSON.parse(subtype);
            } catch (e) { console.error("Template parse error", e); }

            let initialData: any = { template: 'FREE' };
            let blocks = undefined;
            let title = 'Neues Dokument';
            let docType = 'Dokument';

            if (template) {
                docType = template.name;
                title = template.name;
                
                if (template.type === 'COSTS') {
                    initialData = { 
                        template: 'COSTS',
                        items: [{ id: '1', desc: '', category: 'Reisekosten', amount: '' }] 
                    };
                } else if (template.type === 'CUSTOM') {
                    blocks = template.blocks?.map(b => ({ ...b, value: '' }));
                }
            }

            const newDoc: Document = { 
                id: newId, 
                type: docType, 
                title: title, 
                number: `${currentCase.number}-DOC-${newId.substr(-4)}`, 
                status: 'Entwurf', 
                createdAt: new Date().toISOString(), 
                references: [],
                data: initialData,
                templateId: template?.id,
                blocks: blocks
            };
            updater = (c) => ({ ...c, documents: [...(c.documents || []), newDoc] });
            newView = { type: 'document', id: newId };
            break;
        case 'person':
            const pRole = (subtype as any) || 'Beschuldigter';
            const newPerson: Person = { 
                id: newId, 
                firstName: '', 
                lastName: '', 
                role: pRole, 
                roleShort: pRole === 'Zeuge' ? 'Z' : pRole === 'Geschädigter' ? 'G' : 'B',
                roleColor: pRole === 'Zeuge' ? 'green' : pRole === 'Geschädigter' ? 'blue' : 'red',
                status: 'Neuaufnahme', 
                collectionMethod: 'offen' 
            };
            updater = (c) => ({ ...c, people: [...(c.people || []), newPerson] });
            newView = { type: 'person', id: newId };
            break;
        case 'item':
            const cat = (subtype as any) || 'Sonstiges';
            const newItem: Item = { 
                id: newId, 
                name: 'Neue Sache', 
                category: cat as any, 
                status: 'Erfasst', 
                collectionMethod: 'offen' 
            };
            updater = (c) => ({ ...c, items: [...(c.items || []), newItem] });
            newView = { type: 'item', id: newId };
            break;
        case 'location':
            const newLocation: Location = { id: newId, name: '', captureMode: 'address' };
            updater = (c) => ({ ...c, locations: [...(c.locations || []), newLocation] });
            newView = { type: 'location', id: newId };
            break;
        case 'institution':
            const newInst: Institution = { id: newId, name: '', type: '', role: 'Beteiligter' };
            updater = (c) => ({ ...c, institutions: [...(c.institutions || []), newInst] });
            newView = { type: 'institution', id: newId };
            break;
        case 'event':
             const evtType = (subtype as any) || 'Allgemeines Ereignis';
             const newEvent: Event = { 
                id: newId, 
                type: evtType as any, 
                title: '', 
                date: (currentCase.eventDateFrom || '').split('T')[0] || new Date().toISOString().split('T')[0], 
                time: (currentCase.eventDateFrom || '').split('T')[1] || '00:00', 
                description: '',
                participants: [],
                objects: []
             };
             updater = (c) => ({ ...c, events: [...(c.events || []), newEvent] });
             newView = { type: 'event', id: newId };
             break;
        case 'evidence':
            const newEv: Evidence = { id: newId, number: `ASS-${newId.substr(-4)}`, name: '', description: '', storageLocation: '', securedAt: '', securedBy: '', status: 'Asserviert' };
            updater = (c) => ({ ...c, evidence: [...(c.evidence || []), newEv] });
            newView = { type: 'evidence', id: newId };
            break;
        case 'trace':
            const newTrace: Trace = { id: newId, number: `SP-${newId.substr(-4)}`, type: 'Sonstiges', description: '', securedAt: '', securedBy: '', evidenceId: '' };
            updater = (c) => ({ ...c, traces: [...(c.traces || []), newTrace] });
            newView = { type: 'trace', id: newId };
            break;
        case 'seizure': 
            const newSeizure: Seizure = { id: newId, az: `SIC-${newId.substr(-4)}`, date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'}), location: '', legalBasis: '', reason: '', official: 'PHK Müller', status: 'Geplant' };
            updater = (c) => ({ ...c, seizures: [...(c.seizures || []), newSeizure] });
            newView = { type: 'seizure', id: newId };
            break;
        case 'wanted-measure':
            const newWantedMeasure: WantedMeasure = {
                id: newId,
                status: 'Inaktiv',
                lastName: '',
                firstName: '',
                dob: '',
                pob: '',
                nationality: 'Deutsch',
                gender: 'Männlich',
                reason: 'Ingewahrsamnahme', 
                authority: currentCase.station || 'Dienststelle 12', 
                az: currentCase.number, 
                description: '',
                riskLevel: 'Mittel',
                flags: []
            };
            updater = (c) => ({ ...c, wantedMeasures: [...(c.wantedMeasures || []), newWantedMeasure] });
            newView = { type: 'wanted-measure', id: newId };
            break;
        case 'caseFile':
            const newCaseFile: CaseFile = { 
                id: newId, 
                name: 'Vorgangsakte', 
                type: 'Ermittlungsakte',
                status: 'Entwurf', 
                createdAt: new Date().toISOString(), 
                sections: [] 
            };
            updater = (c) => ({ ...c, caseFiles: [...(c.caseFiles || []), newCaseFile] });
            newView = { type: 'caseFile', id: newId };
            break;
        case 'dispatch':
            const newDispatch: Dispatch = {
                id: newId,
                type: 'Abgabe',
                recipient: '',
                status: 'Entwurf',
                createdAt: new Date().toISOString()
            };
            updater = (c) => ({ ...c, dispatches: [...(c.dispatches || []), newDispatch] });
            newView = { type: 'dispatch', id: newId };
            break;
    }
    updateCaseData(currentCase.id, updater);
    handleCaseNavigate(newView.type as SubViewType, newView.id);
  };

  const handleAddFullEntity = (type: 'person' | 'item', data: any) => {
    if (!activeTab || !activeTab.data) return;
    const currentCase = activeTab.data as Case;
    
    if (type === 'person') {
        const newPerson = data as Person;
        updateCaseData(currentCase.id, (c) => ({ ...c, people: [...(c.people || []), newPerson] }));
        handleCaseNavigate('person', newPerson.id);
    } else {
        const newItem = data as Item;
        updateCaseData(currentCase.id, (c) => ({ ...c, items: [...(c.items || []), newItem] }));
        handleCaseNavigate('item', newItem.id);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-background-light dark:bg-background-dark text-gray-900 dark:text-gray-100 overflow-hidden font-sans">
      <Header 
        tabs={tabs} 
        activeTabId={activeTabId} 
        onTabClick={setActiveTabId} 
        onTabClose={(id, e) => {
            e.stopPropagation();
            setTabs(prev => prev.filter(t => t.id !== id));
            if (activeTabId === id) setActiveTabId('home');
        }}
        onCreateCase={() => {
            const newCase: Case = {
                id: Date.now().toString(),
                number: `2024-NRW-NEU-${Math.floor(Math.random() * 100)}`,
                delict: 'Neuer Vorgang',
                delictIcon: 'edit',
                status: 'In Bearbeitung',
                statusColor: 'yellow',
                agent: 'PHK Müller',
                priority: 'Normal',
                lastUpdate: 'Gerade eben',
                location: { street: '', zip: '', city: '' }
            };
            setCases([newCase, ...cases]);
            const newTab: Tab = { id: newCase.id, type: 'case', title: newCase.number, data: newCase, activeSubView: { type: 'base' } };
            setTabs([...tabs, newTab]);
            setActiveTabId(newCase.id);
        }}
        onDashboardNavigate={(view) => {
            setActiveTabId('home');
            setDashboardView(view);
        }}
        onAddElement={handleAddElement}
        onOpenResearch={(scope) => {
            setPendingResearchScope(scope || 'global');
            setIsResearchModalOpen(true);
        }}
        onOpenDirectory={(type) => {
             const newTab: Tab = { id: `dir-${type}`, type: 'directory', title: 'Verzeichnis', directoryType: type as any };
             setTabs([...tabs, newTab]);
             setActiveTabId(newTab.id);
        }}
        onOpenConnectionStatus={() => setConnectionStatusOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenTraining={() => {
             const newTab: Tab = { id: 'training', type: 'training', title: 'Ausbildung' };
             setTabs([...tabs, newTab]);
             setActiveTabId(newTab.id);
        }}
      />

      <div className="flex-1 overflow-hidden relative">
          {activeTab?.type === 'home' && (
              <div className="flex w-full h-full">
                  <DashboardModule 
                      cases={cases}
                      openCases={openCases}
                      approvalRequests={approvalRequests}
                      currentView={dashboardView}
                      onNavigate={setDashboardView}
                      onCreateCase={() => {
                          const newCase: Case = {
                              id: Date.now().toString(),
                              number: `2024-NRW-NEU-${Math.floor(Math.random() * 100)}`,
                              delict: 'Neuer Vorgang',
                              delictIcon: 'edit',
                              status: 'In Bearbeitung',
                              statusColor: 'yellow',
                              agent: 'PHK Müller',
                              priority: 'Normal',
                              lastUpdate: 'Gerade eben',
                              location: { street: '', zip: '', city: '' }
                          };
                          setCases([newCase, ...cases]);
                          const newTab: Tab = { id: newCase.id, type: 'case', title: newCase.number, data: newCase, activeSubView: { type: 'base' } };
                          setTabs([...tabs, newTab]);
                          setActiveTabId(newCase.id);
                      }}
                      onResearchClick={() => {
                          setPendingResearchScope('global');
                          setIsResearchModalOpen(true);
                      }}
                      onOpenMap={() => {
                          const newTab: Tab = { id: 'map', type: 'map', title: 'Lagekarte' };
                          setTabs([...tabs, newTab]);
                          setActiveTabId(newTab.id);
                      }}
                      onSelectCase={(c) => {
                          const existingTab = tabs.find(t => t.id === c.id);
                          if (existingTab) setActiveTabId(existingTab.id);
                          else {
                              const newTab: Tab = { id: c.id, type: 'case', title: c.number, data: c, activeSubView: { type: 'base' } };
                              setTabs([...tabs, newTab]);
                              setActiveTabId(newTab.id);
                          }
                      }}
                      onOpenDirectory={(type) => {
                            const newTab: Tab = { id: `dir-${type}`, type: 'directory', title: 'Verzeichnis', directoryType: type };
                            setTabs([...tabs, newTab]);
                            setActiveTabId(newTab.id);
                      }}
                      onImportOpenCase={(openCase, data) => {
                           const newCase: Case = {
                               id: Date.now().toString(),
                               number: `2024-NRW-IMP-${Math.floor(Math.random() * 100)}`,
                               delict: openCase.delict,
                               delictIcon: 'input',
                               status: 'In Bearbeitung',
                               statusColor: 'yellow',
                               agent: 'PHK Müller',
                               priority: openCase.priority,
                               lastUpdate: 'Gerade eben',
                               location: { street: openCase.locationString, zip: '', city: '' },
                               description: openCase.description,
                               people: data.people,
                               items: data.items,
                               locations: data.locations,
                               events: data.events
                           };
                           setCases([newCase, ...cases]);
                           setOpenCases(openCases.filter(oc => oc.id !== openCase.id));
                           const newTab: Tab = { id: newCase.id, type: 'case', title: newCase.number, data: newCase, activeSubView: { type: 'base' } };
                           setTabs([...tabs, newTab]);
                           setActiveTabId(newTab.id);
                           setDashboardView('my-cases');
                      }}
                      onMergeOpenCase={(targetId, openCase, data) => {
                            updateCaseData(targetId, (c) => ({
                                ...c,
                                people: [...(c.people || []), ...(data.people || [])],
                                items: [...(c.items || []), ...(data.items || [])],
                                locations: [...(c.locations || []), ...(data.locations || [])],
                                events: [...(c.events || []), ...(data.events || [])]
                            }));
                            setOpenCases(openCases.filter(oc => oc.id !== openCase.id));
                            setDashboardView('my-cases');
                            const existingTab = tabs.find(t => t.id === targetId);
                            if (existingTab) setActiveTabId(targetId);
                            else {
                                const c = cases.find(x => x.id === targetId);
                                if (c) {
                                    const newTab: Tab = { id: c.id, type: 'case', title: c.number, data: c, activeSubView: { type: 'base' } };
                                    setTabs([...tabs, newTab]);
                                    setActiveTabId(newTab.id);
                                }
                            }
                      }}
                      isTabletMode={isTabletMode}
                  />
              </div>
          )}

          {activeTab?.type === 'case' && activeTab.data && (
              <div className="flex w-full h-full">
                  <CaseModule 
                      caseData={activeTab.data as Case} 
                      activeSubView={activeTab.activeSubView} 
                      onNavigate={(type, id) => {
                          setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, activeSubView: { type, id } } : t));
                      }} 
                      onAddElement={handleAddElement} 
                      onAddFullEntity={handleAddFullEntity}
                      onUpdateCase={(updated) => updateCaseData(updated.id, () => updated)} 
                      onOpenPortal={(data) => {
                          const newTab: Tab = { 
                              id: `res-wanted-${Date.now()}`, 
                              type: 'research', 
                              title: 'Fahndungsportal', 
                              researchScope: 'WANTED_PORTAL',
                              transferData: data 
                          };
                          setTabs([...tabs, newTab]);
                          setActiveTabId(newTab.id);
                      }}
                      isTabletMode={isTabletMode}
                  />
              </div>
          )}

          {activeTab?.type === 'research' && (
               <div className="flex w-full h-full">
                  <ResearchSidebar 
                      currentScope={activeTab.researchScope || 'global'}
                      onNavigate={(scope) => {
                           setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, researchScope: scope } : t));
                      }}
                  />
                  <ResearchContainer 
                      scope={activeTab.researchScope || 'global'} 
                      globalSearchTab={activeTab.globalSearchTab || 'smart'}
                      onGlobalTabChange={(tab) => setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, globalSearchTab: tab } : t))}
                      contextData={researchContextData}
                      initialSearchCriteria={activeTab.initialSearchCriteria}
                      onUpdateContext={() => setIsResearchModalOpen(true)}
                      onNavigate={(scope) => {
                           setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, researchScope: scope } : t));
                      }}
                      onOpenWantedPortal={() => {
                          const newTab: Tab = { id: `res-wanted-${Date.now()}`, type: 'research', title: 'Fahndungsportal', researchScope: 'WANTED_PORTAL' };
                          setTabs([...tabs, newTab]);
                          setActiveTabId(newTab.id);
                      }}
                      transferData={activeTab.transferData} 
                  />
                  {!isTabletMode && <ResearchRightSidebar contextData={researchContextData} />}
              </div>
          )}
          
          {activeTab?.type === 'building' && activeTab.buildingData && (
              <BuildingDashboard building={activeTab.buildingData} />
          )}

          {activeTab?.type === 'map' && (
              <ResearchMapModule 
                cases={cases} 
                onSelectCase={(c) => {
                    const existingTab = tabs.find(t => t.id === c.id);
                    if (existingTab) setActiveTabId(existingTab.id);
                    else {
                        const newTab: Tab = { id: c.id, type: 'case', title: c.number, data: c, activeSubView: { type: 'base' } };
                        setTabs([...tabs, newTab]);
                        setActiveTabId(newTab.id);
                    }
                }}
                onOpenBuilding={(b) => {
                     const newTab: Tab = { id: `b-${b.id}`, type: 'building', title: b.label, buildingData: b };
                     setTabs([...tabs, newTab]);
                     setActiveTabId(newTab.id);
                }}
              />
          )}

          {activeTab?.type === 'directory' && (
              <div className="flex w-full h-full">
                  <DirectoryModule type={activeTab.directoryType || 'towing'} />
              </div>
          )}

          {activeTab?.type === 'training' && (
              <TrainingModule />
          )}

      </div>
      
      <Footer />
      
      <ResearchContextModal 
        isOpen={isResearchModalOpen} 
        onClose={() => setIsResearchModalOpen(false)} 
        onSubmit={(data) => {
            setResearchContextData(data);
            setIsResearchModalOpen(false);
            const newTab: Tab = { 
                id: `res-${Date.now()}`, 
                type: 'research', 
                title: 'Recherche', 
                researchScope: pendingResearchScope || 'global' 
            };
            setTabs([...tabs, newTab]);
            setActiveTabId(newTab.id);
            setPendingResearchScope(null);
        }}
        prefillData={activeTab?.type === 'case' && activeTab.data ? {
            anlass: 'Vorgangsbearbeitung',
            aktenzeichen: (activeTab.data as Case).number,
            grund: (activeTab.data as Case).delict,
            verantwortlicher: (activeTab.data as Case).agent,
            method: 'offen',
            timestamp: ''
        } : undefined}
      />

      <ConnectionStatusModal isOpen={connectionStatusOpen} onClose={() => setConnectionStatusOpen(false)} />
      
      <PersonalSettingsModal 
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        isTabletMode={isTabletMode}
        onTabletModeChange={setIsTabletMode}
      />
    </div>
  );
};

export default App;
