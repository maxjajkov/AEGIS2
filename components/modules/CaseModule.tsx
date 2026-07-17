
import React, { useState } from 'react';
import { Case, CaseView, SubViewType, Location, Item, Evidence, Connection, Dispatch, WantedMeasure, Person, AnalysisIssue } from '../../types';
import { Sidebar } from '../layout/Sidebar';
import { RightSidebar } from '../layout/RightSidebar';
import { CaseDetail } from '../case/CaseDetail';
import { PersonDetail } from '../entities/PersonDetail';
import { ItemDetail } from '../entities/ItemDetail';
import { LocationDetail } from '../entities/LocationDetail';
import { InstitutionDetail } from '../entities/InstitutionDetail'; 
import { EventDetail } from '../entities/EventDetail';
import { EvidenceDetail } from '../entities/EvidenceDetail';
import { TraceDetail } from '../entities/TraceDetail';
import { SeizureDetail } from '../entities/SeizureDetail'; 
import { CategoryList } from '../CategoryList';
import { DocumentList } from '../DocumentList';
import { GenericDocumentDetail } from '../entities/GenericDocumentDetail';
import { CaseFileDetail } from '../case/CaseFileDetail';
import { DispatchDetail } from '../entities/DispatchDetail';
import { WantedMeasureDetail } from '../entities/WantedMeasureDetail';
import { CaseDirectory } from '../case/CaseDirectory';
import { INITIAL_CASES } from '../../data';

interface CaseModuleProps {
  caseData: Case;
  activeSubView?: CaseView;
  onNavigate: (type: SubViewType, id?: string) => void;
  onAddElement: (type: string, subtype?: string) => void;
  onAddFullEntity?: (type: 'person' | 'item', data: any) => void;
  onUpdateCase: (updatedCase: Case) => void;
  isReviewMode?: boolean;
  onOpenPortal?: (data: WantedMeasure) => void;
  isTabletMode?: boolean;
}

export const CaseModule: React.FC<CaseModuleProps> = ({
  caseData,
  activeSubView,
  onNavigate,
  onAddElement,
  onAddFullEntity,
  onUpdateCase,
  isReviewMode,
  onOpenPortal,
  isTabletMode = false
}) => {
  const [analysisMode, setAnalysisMode] = useState<'SPELLING' | 'PLAUSIBILITY' | null>(null);
  const [analysisData, setAnalysisData] = useState<any | null>(null);

  const triggerAnalysis = (type: 'SPELLING' | 'PLAUSIBILITY', data: any) => {
      setAnalysisData(data);
      setAnalysisMode(type);
  };

  const handleApplySuggestion = (issue: AnalysisIssue) => {
      if (!analysisData || !issue.field || !issue.suggestion) return;
      const targetId = analysisData.id;
      let updatedCase = { ...caseData };
      let found = false;

      if (updatedCase.id === targetId) {
           (updatedCase as any)[issue.field] = issue.suggestion;
           found = true;
      }

      if (!found && updatedCase.people) {
          updatedCase.people = updatedCase.people.map(p => {
              if (p.id === targetId) {
                  found = true;
                  return { ...p, [issue.field!]: issue.suggestion };
              }
              return p;
          });
      }

      if (!found && updatedCase.items) {
          updatedCase.items = updatedCase.items.map(i => {
              if (i.id === targetId) {
                  found = true;
                  return { ...i, [issue.field!]: issue.suggestion };
              }
              return i;
          });
      }

      if (!found && updatedCase.documents) {
          updatedCase.documents = updatedCase.documents.map(d => {
              if (d.id === targetId) {
                  found = true;
                  return { ...d, [issue.field!]: issue.suggestion };
              }
              return d;
          });
      }

      if (!found && updatedCase.events) {
          updatedCase.events = updatedCase.events.map(e => {
              if (e.id === targetId) {
                  found = true;
                  return { ...e, [issue.field!]: issue.suggestion };
              }
              return e;
          });
      }

      if (found) {
          onUpdateCase(updatedCase);
          setAnalysisData((prev: any) => ({ ...prev, [issue.field!]: issue.suggestion }));
      }
  };

  const handleEntityUpdate = <T extends { id: string }>(
      key: keyof Case, 
      updatedEntity: T
    ) => {
    onUpdateCase({
      ...caseData,
      [key]: (caseData[key] as unknown as T[] || []).map(e => e.id === updatedEntity.id ? updatedEntity : e)
    });
  };

  const handleDeleteElements = (type: SubViewType, ids: string[]) => {
      let key: keyof Case | null = null;
      if (type === 'person-list') key = 'people';
      else if (type === 'item-list') key = 'items';
      else if (type === 'location-list') key = 'locations';
      else if (type === 'institution-list') key = 'institutions';
      else if (type === 'event-list') key = 'events';
      else if (type === 'evidence-list') key = 'evidence';
      else if (type === 'trace-list') key = 'traces';
      else if (type === 'document-list') key = 'documents';
      else if (type === 'seizure-list') key = 'seizures';
      else if (type === 'caseFile-list') key = 'caseFiles';
      else if (type === 'dispatch-list') key = 'dispatches';
      else if (type === 'wanted-measure-list') key = 'wantedMeasures';
      else if (type === 'case-directory-list') key = 'caseDirectories';

      if (key) {
          onUpdateCase({
              ...caseData,
              [key!]: (caseData[key!] as any[] || []).filter((item: any) => !ids.includes(item.id))
          });
      }
  };

  const handleDeleteFromDetail = (detailType: string, id: string) => {
      const listType = `${detailType}-list` as SubViewType;
      handleDeleteElements(listType, [id]);
      onNavigate(listType);
  };

  const handleAddConnection = (fromId: string, toId: string, type: string) => {
    onUpdateCase({
      ...caseData,
      connections: [...(caseData.connections || []), { id: Date.now().toString(), fromId, toId, type }]
    });
  };

  const handleUpdateConnection = (connectionId: string, newType: string) => {
      onUpdateCase({
        ...caseData,
        connections: (caseData.connections || []).map(c => c.id === connectionId ? { ...c, type: newType } : c)
      });
  };

  const handleDeleteConnection = (connectionId: string) => {
      onUpdateCase({
        ...caseData,
        connections: (caseData.connections || []).filter(c => c.id !== connectionId)
      });
  };

  const handleCreateLocation = (newLocation: Location) => {
      onUpdateCase({
          ...caseData,
          locations: [...(caseData.locations || []), newLocation]
      });
  };

  const handleCreateEvidenceFromItem = (item: Item) => {
      const newEvId = Date.now().toString();
      const newEvidence: Evidence = {
          id: newEvId,
          number: `ASS-${caseData.number.split('-').pop()}-${newEvId.substr(-3)}`,
          name: item.name,
          description: item.description,
          storageLocation: 'Asservatenstelle',
          securedAt: new Date().toISOString(),
          securedBy: caseData.agent,
          status: 'Asserviert',
          originItemId: item.id
      };
      const newConnection: Connection = {
          id: `conn-${newEvId}`,
          fromId: item.id,
          toId: newEvId,
          type: 'Asservierung'
      };
      const updatedItem = { ...item, status: 'Sichergestellt' };
      onUpdateCase({
          ...caseData,
          items: (caseData.items || []).map(i => i.id === item.id ? updatedItem : i),
          evidence: [...(caseData.evidence || []), newEvidence],
          connections: [...(caseData.connections || []), newConnection]
      });
      onNavigate('evidence', newEvId);
  };

  const renderContent = () => {
      const view = activeSubView || { type: 'base' };

      if (view.type === 'base') return <CaseDetail data={caseData} onUpdate={onUpdateCase} />;

      if (view.type.endsWith('-list')) {
          let listData: any[] = [];
          if (view.type === 'person-list') listData = caseData.people || [];
          if (view.type === 'item-list') listData = caseData.items || [];
          if (view.type === 'location-list') listData = caseData.locations || [];
          if (view.type === 'institution-list') listData = caseData.institutions || [];
          if (view.type === 'event-list') listData = caseData.events || [];
          if (view.type === 'evidence-list') listData = caseData.evidence || [];
          if (view.type === 'trace-list') listData = caseData.traces || [];
          if (view.type === 'seizure-list') listData = caseData.seizures || []; 
          if (view.type === 'caseFile-list') listData = caseData.caseFiles || [];
          if (view.type === 'dispatch-list') listData = caseData.dispatches || [];
          if (view.type === 'wanted-measure-list') listData = caseData.wantedMeasures || [];
          if (view.type === 'case-directory-list') listData = caseData.caseDirectories || [];

          if (view.type === 'document-list') {
              return <DocumentList 
                  data={caseData.documents || []} 
                  caseData={caseData}
                  onNavigate={onNavigate} 
                  onDelete={(ids) => handleDeleteElements('document-list', ids)} 
              />;
          }

          return <CategoryList 
              type={view.type} 
              data={listData} 
              caseData={caseData} 
              onNavigate={onNavigate}
              onDelete={(ids) => handleDeleteElements(view.type, ids)} 
          />;
      }

      const id = view.id;
      if (!id) return null;

      const isInherited = caseData.inheritedEntityIds?.includes(id);
      let inheritedSource: Case | null = null;
      if (isInherited && caseData.leadLink) {
          inheritedSource = INITIAL_CASES.find(c => c.id === caseData.leadLink?.id) || null;
      }

      if (view.type === 'case-directory') {
          return <CaseDirectory caseData={caseData} onUpdateCase={onUpdateCase} activeId={id} />;
      }

      if (view.type === 'caseFile') {
          return <CaseFileDetail caseData={caseData} fileId={id} onUpdateCase={onUpdateCase} />;
      }
      
      if (view.type === 'dispatch') {
          const dispatch = caseData.dispatches?.find(d => d.id === id);
          if (dispatch) return <DispatchDetail dispatch={dispatch} caseData={caseData} onUpdate={(d) => handleEntityUpdate('dispatches', d)} onDelete={() => handleDeleteFromDetail('dispatch', id)} />;
      }

      if (view.type === 'document') {
          const doc = caseData.documents?.find(d => d.id === id);
          if (doc) {
             return <GenericDocumentDetail document={doc} caseData={caseData} onUpdate={(d) => handleEntityUpdate('documents', d)} onDelete={() => handleDeleteFromDetail('document', id)} onAnalyze={(type) => triggerAnalysis(type, doc)} />;
          }
      }

      if (view.type === 'person') {
          let entity = caseData.people?.find(e => e.id === id);
          if (!entity && isInherited && inheritedSource) {
              entity = inheritedSource.people?.find(e => e.id === id);
          }

          if (entity) return <PersonDetail 
                person={entity} 
                availablePeople={caseData.people || []}
                availableItems={caseData.items || []} 
                availableInstitutions={caseData.institutions || []}
                connections={caseData.connections || []}
                caseData={caseData}
                onUpdateCase={onUpdateCase}
                onUpdate={(p) => handleEntityUpdate('people', p)}
                onAddConnection={handleAddConnection}
                onUpdateConnection={handleUpdateConnection}
                onDeleteConnection={handleDeleteConnection}
                onCreateLocation={handleCreateLocation}
                onDelete={() => handleDeleteFromDetail('person', id)}
                onNavigate={onNavigate}
                onAnalyze={(type) => triggerAnalysis(type, entity)}
                readOnly={isInherited} 
                leadCaseNumber={inheritedSource?.number}
            />;
      }
      if (view.type === 'item') {
          let entity = caseData.items?.find(e => e.id === id);
          if (!entity && isInherited && inheritedSource) {
              entity = inheritedSource.items?.find(e => e.id === id);
          }

          if (entity) return <ItemDetail 
                item={entity} 
                availablePeople={caseData.people || []}
                availableItems={caseData.items || []} 
                availableInstitutions={caseData.institutions || []}
                connections={caseData.connections || []}
                caseData={caseData}
                onUpdateCase={onUpdateCase}
                onUpdate={(i) => handleEntityUpdate('items', i)}
                onAddConnection={handleAddConnection}
                onUpdateConnection={handleUpdateConnection}
                onDeleteConnection={handleDeleteConnection}
                onDelete={() => handleDeleteFromDetail('item', id)}
                onCreateEvidence={handleCreateEvidenceFromItem}
                onAnalyze={(type) => triggerAnalysis(type, entity)}
                readOnly={isInherited} 
                leadCaseNumber={inheritedSource?.number}
            />;
      }
      if (view.type === 'location') {
          const entity = caseData.locations?.find(e => e.id === id);
          if (entity) return <LocationDetail location={entity} onUpdate={(l) => handleEntityUpdate('locations', l)} onDelete={() => handleDeleteFromDetail('location', id)} onAnalyze={(type) => triggerAnalysis(type, entity)} />;
      }
      if (view.type === 'institution') {
          const entity = caseData.institutions?.find(e => e.id === id);
          if (entity) return <InstitutionDetail 
                institution={entity}
                availablePeople={caseData.people || []}
                availableItems={caseData.items || []} 
                availableInstitutions={caseData.institutions || []}
                connections={caseData.connections || []}
                caseData={caseData}
                onUpdateCase={onUpdateCase}
                onUpdate={(i) => handleEntityUpdate('institutions', i)}
                onAddConnection={handleAddConnection}
                onUpdateConnection={handleUpdateConnection}
                onDeleteConnection={handleDeleteConnection}
                onDelete={() => handleDeleteFromDetail('institution', id)}
                onAnalyze={(type) => triggerAnalysis(type, entity)}
            />;
      }
      if (view.type === 'event') {
          const entity = caseData.events?.find(e => e.id === id);
          if (entity) return <EventDetail 
                event={entity} 
                caseData={caseData}
                onUpdateCase={onUpdateCase}
                onUpdate={(e) => handleEntityUpdate('events', e)} 
                onDelete={() => handleDeleteFromDetail('event', id)}
                onAnalyze={(type) => triggerAnalysis(type, entity)} 
            />;
      }
      if (view.type === 'evidence') {
          const entity = caseData.evidence?.find(e => e.id === id);
          if (entity) return <EvidenceDetail evidence={entity} onUpdate={(e) => handleEntityUpdate('evidence', e)} onDelete={() => handleDeleteFromDetail('evidence', id)} />;
      }
      if (view.type === 'trace') {
          const entity = caseData.traces?.find(e => e.id === id);
          if (entity) return <TraceDetail trace={entity} availableEvidence={caseData.evidence || []} onUpdate={(t) => handleEntityUpdate('traces', t)} onDelete={() => handleDeleteFromDetail('trace', id)} />;
      }
      if (view.type === 'seizure') {
          const entity = caseData.seizures?.find(e => e.id === id);
          if (entity) return <SeizureDetail 
                seizure={entity} 
                availableEvidence={caseData.evidence || []}
                availablePeople={caseData.people || []}
                connections={caseData.connections || []}
                caseData={caseData}
                onUpdateCase={onUpdateCase}
                onUpdate={(s) => handleEntityUpdate('seizures', s)} 
                onAddConnection={handleAddConnection}
                onDelete={() => handleDeleteFromDetail('seizure', id)} 
            />;
      }
      if (view.type === 'wanted-measure') {
          const entity = caseData.wantedMeasures?.find(m => m.id === id);
          if (entity) return <WantedMeasureDetail
                measure={entity}
                caseData={caseData}
                onUpdate={(m) => handleEntityUpdate('wantedMeasures', m)}
                onDelete={() => handleDeleteFromDetail('wanted-measure', id)}
                onOpenPortal={onOpenPortal}
            />;
      }

      return <div>Inhalt nicht gefunden</div>;
  };

  return (
    <>
      <Sidebar 
        caseData={caseData} 
        activeView={activeSubView}
        onNavigate={(v) => onNavigate(v.type, v.id)}
        onAddElement={onAddElement}
        onUpdateCase={onUpdateCase} 
      />
      <div className="flex-1 relative flex flex-col min-w-0">
          {renderContent()}
      </div>
      {!isReviewMode && !isTabletMode && (
          <RightSidebar 
            mode="case-detail" 
            analysisMode={analysisMode} 
            analysisData={analysisData}
            onCloseAnalysis={() => { setAnalysisMode(null); setAnalysisData(null); }} 
            onApplySuggestion={handleApplySuggestion}
          />
      )}
    </>
  );
};
