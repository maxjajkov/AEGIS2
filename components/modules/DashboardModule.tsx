
import React from 'react';
import { Case, DirectoryType, OpenCase, ApprovalRequest } from '../../types';
import { OverviewSidebar } from '../layout/OverviewSidebar';
import { RightSidebar } from '../layout/RightSidebar';
import { MyCases } from '../dashboard/MyCases';
import { AllCases } from '../dashboard/AllCases';
import { Import } from '../dashboard/Import';
import { OpenMeasures } from '../dashboard/OpenMeasures';
import { CorrectionTemplates } from '../dashboard/CorrectionTemplates';
import { Rapport } from '../dashboard/Rapport';
import { Directories } from '../dashboard/Directories';
import { Templates } from '../dashboard/templates/Templates'; 
import { Outbox } from '../dashboard/Outbox';
import { SavedSearches } from '../research/SavedSearches';
import { SearchTasks } from '../research/SearchTasks';
import { ResearchHistory } from '../research/ResearchHistory';

interface DashboardModuleProps {
  cases: Case[];
  openCases?: OpenCase[]; 
  approvalRequests?: ApprovalRequest[];
  currentView: any;
  onNavigate: (view: string) => void;
  onCreateCase: () => void;
  onResearchClick: () => void;
  onOpenMap: () => void;
  onSelectCase: (c: Case) => void;
  onOpenDirectory: (type: DirectoryType) => void;
  onImportCase?: (c: Case) => void; 
  onImportOpenCase?: (openCase: OpenCase, selectedData: OpenCase['data']) => void;
  onMergeOpenCase?: (targetId: string, openCase: OpenCase, selectedData: OpenCase['data']) => void;
  onStartReview?: (request: ApprovalRequest) => void;
  isTabletMode?: boolean;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  cases,
  openCases,
  approvalRequests,
  currentView,
  onNavigate,
  onCreateCase,
  onResearchClick,
  onOpenMap,
  onSelectCase,
  onOpenDirectory,
  onImportOpenCase,
  onMergeOpenCase,
  onStartReview,
  isTabletMode = false
}) => {
  
  const myCases = cases.filter(c => c.agent === 'PHK Müller');

  return (
    <>
      <OverviewSidebar 
        onCreateCase={onCreateCase} 
        onResearchClick={onResearchClick}
        onOpenMap={onOpenMap}
        currentView={currentView}
        onNavigate={(view) => onNavigate(view)}
      />
      
      {currentView === 'my-cases' && <MyCases cases={myCases} onSelectCase={onSelectCase} />}
      {currentView === 'all-cases' && <AllCases cases={cases} onSelectCase={onSelectCase} />}
      {currentView === 'import' && (
          <Import 
            cases={openCases || []}
            existingCases={cases}
            onSelectCase={onSelectCase}
            onImport={onImportOpenCase}
            onMerge={onMergeOpenCase}
          />
      )}
      {currentView === 'measures' && <OpenMeasures onSelectCase={onSelectCase} cases={cases} />}
      {currentView === 'corrections' && <CorrectionTemplates onStartReview={onStartReview} requests={approvalRequests || []} />}
      {currentView === 'report' && <Rapport onSelectCase={onSelectCase} />}
      {currentView === 'directories' && <Directories onOpenDirectory={onOpenDirectory} />}
      {currentView === 'templates' && <Templates />}
      {currentView === 'outbox' && <Outbox />}
      
      {/* Research Views embedded in Dashboard */}
      {currentView === 'saved-searches' && <SavedSearches />}
      {currentView === 'search-tasks' && <SearchTasks />}
      {currentView === 'research-history' && <ResearchHistory />}

      {!isTabletMode && <RightSidebar mode="overview" />}
    </>
  );
};
