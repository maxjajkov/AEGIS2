
import React, { Suspense, lazy, useState, useEffect } from 'react';
import { ResearchScope, GlobalSearchTab, ResearchContextData, ManualFormEntry, Case, OpenCase, WantedMeasure } from '../../types';

// Lazy Load Components
const GlobalSearch = lazy(() => import('./GlobalSearch').then(module => ({ default: module.GlobalSearch })));
const CaseSearch = lazy(() => import('./CaseSearch').then(module => ({ default: module.CaseSearch })));
const ZevisSearch = lazy(() => import('./ZevisSearch').then(module => ({ default: module.ZevisSearch })));
const InpolSearch = lazy(() => import('./InpolSearch').then(module => ({ default: module.InpolSearch })));
const InpolWantedPortal = lazy(() => import('./InpolWantedPortal').then(module => ({ default: module.InpolWantedPortal })));
const EmaSearch = lazy(() => import('./EmaSearch').then(module => ({ default: module.EmaSearch })));
const RtkSearch = lazy(() => import('./RtkSearch').then(module => ({ default: module.RtkSearch })));
const AstaSearch = lazy(() => import('./AstaSearch').then(module => ({ default: module.AstaSearch })));
const AwasSearch = lazy(() => import('./AwasSearch').then(module => ({ default: module.AwasSearch })));
const GeopolisV = lazy(() => import('./GeopolisV').then(module => ({ default: module.GeopolisV })));
const SavedSearches = lazy(() => import('./SavedSearches').then(module => ({ default: module.SavedSearches })));
const SearchTasks = lazy(() => import('./SearchTasks').then(module => ({ default: module.SearchTasks })));
const ResearchHistory = lazy(() => import('./ResearchHistory').then(module => ({ default: module.ResearchHistory })));
const ResultView = lazy(() => import('./result/ResultView').then(module => ({ default: module.ResultView })));

interface ResearchContainerProps {
  scope: ResearchScope | 'result'; 
  globalSearchTab: GlobalSearchTab;
  onGlobalTabChange: (tab: GlobalSearchTab) => void;
  contextData: ResearchContextData | null;
  onUpdateContext?: () => void;
  initialSearchCriteria?: ManualFormEntry[];
  onSearch?: () => void; 
  hasLoaded?: boolean;
  onResultLoaded?: () => void;
  cases?: Case[];
  openCases?: OpenCase[];
  onNavigate: (scope: ResearchScope) => void;
  onOpenWantedPortal?: () => void; 
  transferData?: any; // Added to props
}

const LoadingScreen = () => (
    <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/50 dark:bg-black/20 h-full w-full absolute inset-0 z-50">
        <div className="relative size-16 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-800"></div>
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-xl animate-pulse">hub</span>
            </div>
        </div>
        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-1">Verbindung zum Register</h3>
        <p className="text-xs text-gray-500">Autorisierung und Modulstart...</p>
    </div>
);

export const ResearchContainer: React.FC<ResearchContainerProps> = ({ 
    scope, 
    globalSearchTab, 
    onGlobalTabChange, 
    contextData, 
    onUpdateContext, 
    initialSearchCriteria,
    onSearch,
    hasLoaded,
    onResultLoaded,
    cases = [],
    openCases = [],
    onNavigate,
    onOpenWantedPortal,
    transferData // Destructure
}) => {
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    if (scope === 'result') return; 

    setIsNavigating(true);
    const timer = setTimeout(() => {
        setIsNavigating(false);
    }, 600); 
    return () => clearTimeout(timer);
  }, [scope]);

  if (scope === 'result') {
      return (
          <Suspense fallback={null}>
              <div className="flex-1 flex overflow-hidden w-full h-full">
                  <ResultView hasLoaded={hasLoaded} onLoaded={onResultLoaded} />
              </div>
          </Suspense>
      );
  }

  return (
    <div className="flex-1 flex overflow-hidden w-full relative">
        {isNavigating ? (
            <LoadingScreen />
        ) : (
            <Suspense fallback={<LoadingScreen />}>
                {scope === 'global' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <GlobalSearch 
                            activeTab={globalSearchTab} 
                            onTabChange={onGlobalTabChange} 
                            contextData={contextData}
                            initialData={initialSearchCriteria} 
                            onSearch={onSearch} 
                        />
                    </div>
                )}

                {scope === 'AWAS' && (
                     <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                         <AwasSearch />
                     </div>
                )}

                {scope === 'GEOPOLIS_V' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <GeopolisV />
                    </div>
                )}

                {scope === 'ZEVIS' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <ZevisSearch />
                    </div>
                )}

                {scope === 'INPOL' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <InpolSearch onOpenPortal={onOpenWantedPortal} />
                    </div>
                )}

                {scope === 'WANTED_PORTAL' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <InpolWantedPortal initialData={transferData} />
                    </div>
                )}

                {scope === 'EMA' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <EmaSearch />
                    </div>
                )}

                {scope === 'case' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <CaseSearch />
                    </div>
                )}

                {scope === 'RTK' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <RtkSearch contextData={contextData} onUpdateContext={onUpdateContext} />
                    </div>
                )}

                {scope === 'ASTA' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <AstaSearch contextData={contextData} onUpdateContext={onUpdateContext} />
                    </div>
                )}

                {scope === 'SAVED' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <SavedSearches />
                    </div>
                )}

                {scope === 'TASKS' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <SearchTasks />
                    </div>
                )}

                {scope === 'HISTORY' && (
                    <div className="flex-1 flex overflow-hidden w-full animate-in fade-in duration-300">
                        <ResearchHistory />
                    </div>
                )}
            </Suspense>
        )}
    </div>
  );
};
