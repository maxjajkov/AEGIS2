import React from 'react';
import { ResearchContextData } from '../../types';

interface ResearchRightSidebarProps {
    contextData: ResearchContextData | null;
}

export const ResearchRightSidebar: React.FC<ResearchRightSidebarProps> = ({ contextData }) => {
  
  const getAuthorizedSystems = () => {
      if (!contextData) return [];

      // Basis-Systeme (immer verfügbar bei validem Kontext)
      const systems = [
          { id: 'AEGIS', label: 'AEGIS', icon: 'shield', color: 'green' },
          { id: 'INPOL', label: 'INPOL', icon: 'local_police', color: 'green' },
          { id: 'ZEVIS', label: 'ZEVIS', icon: 'commute', color: 'green' },
          { id: 'EMA', label: 'EMA', icon: 'person_pin', color: 'green' },
          { id: 'AZR', label: 'AZR', icon: 'public', color: 'green' },
          { id: 'SIS', label: 'SIS', icon: 'language', color: 'green' },
          { id: 'NWR', label: 'NWR', icon: 'security', color: 'green' },
      ];

      // Kontext-spezifische Systeme
      if (contextData.anlass === 'Ermittlung (Cybercrime)') {
          systems.push({ id: 'RTK', label: 'RTK', icon: 'router', color: 'blue' });
          systems.push({ id: 'ASTA', label: 'ASTA', icon: 'cloud_download', color: 'blue' });
      }

      return systems;
  };

  const authorizedSystems = getAuthorizedSystems();

  return (
    <aside className="w-80 bg-white dark:bg-gray-900 border-l border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0 h-full overflow-hidden">
      
      {/* 1. Context Information Header */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-800">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Recherche-Kontext</h3>
        <p className="text-xs text-gray-500 font-medium">Rechtliche Rahmenbedingungen</p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
          
          {/* Active Context Card */}
          {contextData ? (
              <div className={`p-4 rounded-xl border-2 ${
                  contextData.method === 'offen' ? 'bg-white border-gray-200 dark:border-gray-700' :
                  contextData.method === 'teilverdeckt' ? 'bg-orange-50 border-orange-200 dark:bg-orange-900/10 dark:border-orange-800' :
                  'bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-800'
              }`}>
                  <div className="flex justify-between items-start mb-3">
                      <div className="size-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          <span className="material-symbols-outlined text-gray-600 dark:text-gray-400">gavel</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${
                          contextData.method === 'offen' ? 'bg-gray-100 text-gray-600' :
                          contextData.method === 'teilverdeckt' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-100 text-red-700'
                      }`}>
                          {contextData.method}
                      </span>
                  </div>
                  
                  <div className="mb-4">
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Anlass</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{contextData.anlass}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Aktenzeichen</p>
                          <p className="text-xs font-mono text-gray-700 dark:text-gray-300 truncate">{contextData.aktenzeichen || '---'}</p>
                      </div>
                      <div>
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Verantwortlich</p>
                          <p className="text-xs text-gray-700 dark:text-gray-300 truncate">{contextData.verantwortlicher}</p>
                      </div>
                  </div>

                  {contextData.grund && (
                      <div className="pt-3 border-t border-gray-100 dark:border-gray-700/50">
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Begründung</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 italic line-clamp-3">{contextData.grund}</p>
                      </div>
                  )}
              </div>
          ) : (
              <div className="p-6 text-center border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                  <span className="material-symbols-outlined text-3xl text-gray-300 mb-2">lock</span>
                  <p className="text-xs text-gray-500">Kein aktiver Erhebungskontext.</p>
              </div>
          )}

          {/* Context Helper Info */}
          {contextData && (
              <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Freigegebene Quellen</h4>
                  <div className="flex flex-wrap gap-2">
                      {authorizedSystems.map(sys => (
                          <span 
                            key={sys.id}
                            className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 border ${
                                sys.color === 'blue' 
                                ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800' 
                                : 'bg-green-50 text-green-700 border-green-100 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800'
                            }`}
                          >
                              <span className="material-symbols-outlined text-xs">check</span> {sys.label}
                          </span>
                      ))}
                      
                      {contextData.method === 'verdeckt' && (
                          <span className="px-2 py-1 bg-orange-50 text-orange-700 border border-orange-100 rounded text-[10px] font-bold flex items-center gap-1 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800">
                              <span className="material-symbols-outlined text-xs">visibility_off</span> TKÜ
                          </span>
                      )}
                  </div>
              </div>
          )}

      </div>

      {/* 3. AI Assistant (Sticky Bottom) */}
      <div className="shrink-0 flex-1 min-h-[200px] flex flex-col bg-primary/5 dark:bg-primary/10 border-t border-primary/10 relative overflow-hidden">
          <div className="p-4 flex items-center gap-2">
            <div className="size-5 bg-primary rounded-full flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-white text-[10px]">auto_awesome</span>
            </div>
            <h3 className="text-[10px] font-bold text-primary uppercase tracking-wider">KI-Assistenz</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto px-4 pb-2 space-y-3 custom-scrollbar">
              <div className="bg-white dark:bg-gray-800 p-3 rounded-lg rounded-tl-none shadow-sm border border-primary/10 text-xs text-gray-700 dark:text-gray-300">
                  Ich unterstütze Sie bei der Recherche. Geben Sie Suchbegriffe ein oder fragen Sie nach Zusammenhängen.
              </div>
              {contextData?.anlass === 'Gefahrenabwehr (Sofort)' && (
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg rounded-tl-none shadow-sm border border-primary/10 text-xs text-gray-700 dark:text-gray-300">
                      <span className="font-bold block mb-1">Hinweis:</span>
                      Bei "Gefahr im Verzug" empfehle ich die Abfrage der EMA-Daten (Aufenthaltsort) und ZEVIS (Fahrzeuge) priorisiert.
                  </div>
              )}
              {contextData?.anlass === 'Ermittlung (Cybercrime)' && (
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg rounded-tl-none shadow-sm border border-primary/10 text-xs text-gray-700 dark:text-gray-300">
                      <span className="font-bold block mb-1">Spezialsysteme aktiv:</span>
                      RTK (Provider-Abfragen) und ASTA (Bestandsdaten) wurden freigeschaltet. Bitte § 100j StPO beachten.
                  </div>
              )}
          </div>

          <div className="p-3">
              <div className="relative">
                  <input className="w-full text-xs py-2.5 pl-3 pr-8 bg-white dark:bg-gray-800 border border-primary/30 rounded-lg focus:ring-primary focus:border-primary shadow-sm" placeholder="Frage die KI..." type="text" />
                  <button className="material-symbols-outlined absolute right-2 top-2 text-primary text-base hover:scale-110 transition-transform">send</button>
              </div>
          </div>
      </div>
    </aside>
  );
};