
import React, { useState, useEffect } from 'react';
import { Case } from '../../types';
import { CaseProof } from './CaseProof';
import { CaseCollection } from './CaseCollection';
import { CaseAccess } from './CaseAccess';
import { CaseHistory } from './CaseHistory'; 
import { PiavSystem } from './connections/PiavSystem';
import { CaseLinkingSystem } from './connections/CaseLinkingSystem';
import { ExternalExportSystem } from './connections/ExternalExportSystem';

interface CaseDetailProps {
  data: Case;
  onUpdate?: (updatedCase: Case) => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

type DetailTab = 'proof' | 'collection' | 'access' | 'piav' | 'linking' | 'export' | 'history';

export const CaseDetail: React.FC<CaseDetailProps> = ({ data, onUpdate, onAnalyze }) => {
  const [formData, setFormData] = useState<Case>(data);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');
  const [activeTab, setActiveTab] = useState<DetailTab>('proof');

  // Sync local state when prop changes
  useEffect(() => {
    setFormData(data);
  }, [data.id]);

  const triggerSave = (dataToSave: Case) => {
      setSaveStatus('saving');
      setTimeout(() => {
          if (onUpdate) onUpdate(dataToSave);
          setSaveStatus('saved');
          setTimeout(() => setSaveStatus('idle'), 2000);
      }, 600);
  }

  const handleSubComponentUpdate = (updatedCase: Case) => {
      setFormData(updatedCase);
      triggerSave(updatedCase);
  };

  const isSevereDelict = ['Mord', 'Totschlag', 'Raub', 'Sexualdelikt'].some(kw => formData.delict.includes(kw)) || formData.delictCode === 'KÖPV';

  // Compute Active Indicators based on formData
  const piavActive = !!formData.piavProcessed;
  const linkingActive = (formData.linkMode && formData.linkMode !== 'NONE') || !!formData.linkedGroupId;
  const exportActive = formData.externalExportStatus === 'SUCCESS';

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                Grunddaten des Vorgangs
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                   formData.statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                   formData.statusColor === 'green' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {formData.status}
                </span>
              </h1>
              <p className="text-gray-500 text-sm mt-1">Vorgangsnummer: <span className="font-mono text-gray-900 dark:text-gray-300">{formData.number}</span></p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                  {saveStatus === 'saving' && (
                      <><div className="size-3 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div><span className="text-xs text-gray-500 font-medium">Speichert...</span></>
                  )}
                  {saveStatus === 'saved' && (
                      <><span className="material-symbols-outlined text-green-500 text-sm">check</span><span className="text-xs text-green-600 font-medium">Gespeichert</span></>
                  )}
              </div>
              <button className="px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors">Abbrechen</button>
            </div>
          </div>
        </div>
        <div className="px-8 mt-6">
            <div className="flex border-b border-gray-200 dark:border-gray-800 gap-8 overflow-x-auto custom-scrollbar">
                <button onClick={() => setActiveTab('proof')} className={`pb-3 border-b-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${activeTab === 'proof' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-primary'}`}>Vorgangsnachweis</button>
                <button onClick={() => setActiveTab('collection')} className={`pb-3 border-b-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${activeTab === 'collection' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-primary'}`}>Datenerhebung</button>
                <button onClick={() => setActiveTab('access')} className={`pb-3 border-b-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${activeTab === 'access' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-primary'}`}>Zugriff</button>
                
                <button 
                  onClick={() => setActiveTab('piav')} 
                  className={`pb-3 border-b-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 whitespace-nowrap transition-all ${
                    activeTab === 'piav' 
                    ? 'border-purple-600 text-purple-700' 
                    : piavActive 
                      ? 'border-purple-300 text-purple-600/80 bg-purple-50/50 dark:bg-purple-900/10' 
                      : 'border-transparent text-gray-500 hover:text-purple-600'
                  }`}
                >
                    PIAV {isSevereDelict && <span className="material-symbols-outlined text-sm">public</span>}
                    {piavActive && <span className="size-1.5 rounded-full bg-purple-600 animate-pulse"></span>}
                </button>
                
                <button 
                  onClick={() => setActiveTab('linking')} 
                  className={`pb-3 border-b-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 whitespace-nowrap transition-all ${
                    activeTab === 'linking' 
                    ? 'border-blue-600 text-blue-700' 
                    : linkingActive 
                      ? 'border-blue-300 text-blue-600/80 bg-blue-50/50 dark:bg-blue-900/10' 
                      : 'border-transparent text-gray-500 hover:text-blue-600'
                  }`}
                >
                    Interne Verknüpfung
                    {linkingActive && <span className="size-1.5 rounded-full bg-blue-600 animate-pulse"></span>}
                </button>

                <button 
                  onClick={() => setActiveTab('export')} 
                  className={`pb-3 border-b-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 whitespace-nowrap transition-all ${
                    activeTab === 'export' 
                    ? 'border-indigo-600 text-indigo-700' 
                    : exportActive 
                      ? 'border-indigo-300 text-indigo-600/80 bg-indigo-50/50 dark:bg-indigo-900/10' 
                      : 'border-transparent text-gray-500 hover:text-indigo-600'
                  }`}
                >
                    Externer Export
                    {exportActive && <span className="size-1.5 rounded-full bg-indigo-600 animate-pulse"></span>}
                </button>

                <button onClick={() => setActiveTab('history')} className={`pb-3 border-b-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${activeTab === 'history' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-primary'}`}>Historie</button>
            </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar">
          <div className="w-full space-y-6">
              {activeTab === 'proof' && <CaseProof data={formData} onChange={handleSubComponentUpdate} onAnalyze={onAnalyze ? (type) => onAnalyze(type) : undefined} />}
              {activeTab === 'collection' && <CaseCollection data={formData} onChange={handleSubComponentUpdate} />}
              {activeTab === 'access' && <CaseAccess data={formData} onChange={handleSubComponentUpdate} />}
              
              {activeTab === 'piav' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <PiavSystem data={formData} onChange={handleSubComponentUpdate} />
                  </div>
              )}
              
              {activeTab === 'linking' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <CaseLinkingSystem data={formData} onChange={handleSubComponentUpdate} />
                  </div>
              )}

              {activeTab === 'export' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <ExternalExportSystem data={formData} onChange={handleSubComponentUpdate} />
                  </div>
              )}

              {activeTab === 'history' && <CaseHistory data={formData} />}
          </div>
          <div className="h-10"></div>
      </div>
    </section>
  );
};
