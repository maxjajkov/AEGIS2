

import React from 'react';
import { ApprovalRequest, RequestType } from '../../types';

interface CorrectionTemplatesProps {
  requests: ApprovalRequest[];
  onStartReview?: (request: ApprovalRequest) => void;
}

export const CorrectionTemplates: React.FC<CorrectionTemplatesProps> = ({ requests, onStartReview }) => {

  const handleApprove = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      // This would normally go to a backend, for demo we just remove it
      // The parent component will handle state updates after review.
      alert('Dieser Vorgang wird im Prüfmodus genehmigt.');
  };

  const handleRejectClick = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      alert('Dieser Vorgang wird im Prüfmodus abgelehnt.');
  };

  const getIconInfo = (type: RequestType) => {
      switch (type) {
          case 'DISPATCH': return { icon: 'send', color: 'text-blue-600', bg: 'bg-blue-100', label: 'Abverfügung / Abgabe' };
          case 'STATION_SHARE': return { icon: 'domain_add', color: 'text-purple-600', bg: 'bg-purple-100', label: 'Dienststellen-Beteiligung' };
          case 'AGENT_ACCESS': return { icon: 'person_add', color: 'text-orange-600', bg: 'bg-orange-100', label: 'Personeller Zugriff' };
          default: return { icon: 'help', color: 'text-gray-600', bg: 'bg-gray-100', label: 'Anfrage' };
      }
  };

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-red-500 text-3xl">rate_review</span>
                Korrekturvorlagen (DGL)
            </h1>
            <p className="text-sm text-gray-500 mt-1 ml-11">Genehmigungspflichtige Vorgänge und Zuweisungen</p>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
                <span className="material-symbols-outlined text-lg">gavel</span>
                <span className="text-xs font-bold">{requests.length} Ausstehend</span>
             </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
        {requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl">
                <span className="material-symbols-outlined text-5xl mb-3 text-green-500">check_circle</span>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Alles erledigt</h3>
                <p className="text-sm">Keine offenen Genehmigungen.</p>
            </div>
        ) : (
            <div className="space-y-4">
                {requests.map((req) => {
                    const style = getIconInfo(req.type);

                    return (
                        <div key={req.id} className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all">
                            <div className="h-1 w-full bg-gray-100 dark:bg-gray-800 flex">
                                <div className={`h-full w-2 ${req.type === 'DISPATCH' ? 'bg-blue-500' : req.type === 'STATION_SHARE' ? 'bg-purple-500' : 'bg-orange-500'}`}></div>
                            </div>
                            
                            <div className="p-6 flex gap-6">
                                <div className="flex flex-col items-center gap-2 shrink-0 w-16">
                                    <div className={`size-12 rounded-full flex items-center justify-center ${style.bg} ${style.color}`}>
                                        <span className="material-symbols-outlined text-2xl">{style.icon}</span>
                                    </div>
                                    <span className="text-[9px] font-bold text-gray-400 uppercase text-center leading-tight">{style.label}</span>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-sm font-bold text-gray-900 dark:text-white">{req.targetName}</h3>
                                                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-bold text-gray-500 uppercase">{req.targetType}</span>
                                                {req.priority === 'Eilt' && <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold uppercase animate-pulse">EILT</span>}
                                            </div>
                                            <button 
                                                onClick={() => onStartReview && onStartReview(req)}
                                                className="text-xs font-mono text-primary hover:underline flex items-center gap-1"
                                            >
                                                <span className="material-symbols-outlined text-sm">folder</span> {req.caseNumber} • {req.delict}
                                            </button>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs font-bold text-gray-900 dark:text-white">{req.requesterRank} {req.requesterName}</div>
                                            <div className="text-[10px] text-gray-500">{req.timestamp}</div>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border-l-2 border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 leading-relaxed relative">
                                        <p className="relative z-10 italic">{req.description}</p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 shrink-0 w-36">
                                    <button 
                                        onClick={() => onStartReview && onStartReview(req)}
                                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-base">visibility</span>
                                        VORGANG PRÜFEN
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
      </div>
    </section>
  );
};