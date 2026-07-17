
import React, { useState, useEffect } from 'react';
import { Document, Case, DetailViewMode, TemplateBlock } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { NetworkGraph } from '../shared/NetworkGraph';
import { DocumentView } from '../documents/DocumentView';
import { FreeTextDocument } from './documents/FreeTextDocument';
import { CostDocument } from './documents/CostDocument';
import { CustomFormDocument } from './documents/CustomFormDocument';

interface GenericDocumentDetailProps {
  document: Document;
  caseData: Case;
  onUpdate: (doc: Document) => void;
  onDelete?: () => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

export const GenericDocumentDetail: React.FC<GenericDocumentDetailProps> = ({ document, caseData, onUpdate, onDelete, onAnalyze }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isSigning, setIsSigning] = useState(false);
  
  // Determine template type. Fallback to old logic for compatibility.
  // We prioritize the templateId or explicit structure.
  let templateType = 'FREE';
  if (document.data?.template === 'COSTS') templateType = 'COSTS';
  if (document.templateId && document.templateId.startsWith('custom-')) templateType = 'CUSTOM';
  
  // Compatibility: if blocks exist, it's custom
  if (document.blocks && document.blocks.length > 0) templateType = 'CUSTOM';

  // If already signed, lock the view to document mode or at least show locked mask
  const isLocked = !!document.signedAt;

  const updateField = (field: keyof Document, value: any) => {
      if (isLocked) return; // Prevent edits if locked
      onUpdate({ ...document, [field]: value });
  };

  // --- Handlers for sub-components ---

  const handleFreeTextChange = (val: string) => {
      updateField('sachverhalt', val);
  };

  const handleCostDataUpdate = (newData: any) => {
      updateField('data', newData);
  };
  
  const handleCostNotesChange = (val: string) => {
      updateField('sachverhalt', val);
  };

  const handleCustomBlockUpdate = (blockId: string, val: string) => {
      if (isLocked || !document.blocks) return;
      const newBlocks = document.blocks.map(b => b.id === blockId ? { ...b, value: val } : b);
      updateField('blocks', newBlocks);
  };

  // -------------------------

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie dieses Dokument wirklich löschen?')) {
          onDelete();
      }
  };

  const handleSign = () => {
      if (!document.title) {
          alert("Bitte geben Sie dem Dokument einen Betreff/Titel.");
          return;
      }
      setIsSigning(true);
      setTimeout(() => {
          onUpdate({
              ...document,
              status: 'Signiert',
              signedAt: new Date().toISOString(),
              signedBy: caseData.agent // Current user signs
          });
          setIsSigning(false);
          setViewMode('document'); // Switch to view mode after signing
      }, 1000);
  };

  const renderEditorContent = () => {
      switch (templateType) {
          case 'COSTS':
              return (
                  <CostDocument 
                    data={document.data || {}} 
                    onUpdate={handleCostDataUpdate} 
                    isLocked={isLocked}
                    notes={document.sachverhalt || ''}
                    onNotesChange={handleCostNotesChange}
                  />
              );
          case 'CUSTOM':
              return (
                  <CustomFormDocument 
                    blocks={document.blocks || []}
                    onUpdateBlock={handleCustomBlockUpdate}
                    isLocked={isLocked}
                  />
              );
          default: // FREE
              return (
                  <FreeTextDocument 
                    value={document.sachverhalt || ''} 
                    onChange={handleFreeTextChange} 
                    isLocked={isLocked} 
                  />
              );
      }
  };

  const renderEditor = () => (
      <div className="flex flex-col h-full bg-gray-100 dark:bg-black/20 relative">
          
          {/* Metadata Bar (Above Paper) */}
          <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-4 flex items-center justify-center shrink-0">
             <div className="w-full max-w-[210mm] flex gap-4 items-center">
                 <div className="w-1/3 flex items-center gap-2 text-gray-500">
                      <span className="material-symbols-outlined text-gray-400">description</span>
                      <span className="text-xs font-bold uppercase tracking-wide">
                          {templateType === 'COSTS' ? 'Kostenerfassung' : templateType === 'CUSTOM' ? 'Formular' : 'Freies Dokument'}
                      </span>
                 </div>
                 <div className="flex-1">
                      <input 
                        type="text" 
                        value={document.title || ''} 
                        onChange={e => updateField('title', e.target.value)} 
                        className="w-full text-sm font-bold border-gray-300 dark:border-gray-700 rounded-md p-2 bg-transparent focus:ring-1 focus:ring-primary focus:border-primary disabled:opacity-60"
                        placeholder="Betreff / Titel eingeben..."
                        disabled={isLocked}
                      />
                 </div>
                 {isLocked && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-md text-xs font-bold uppercase">
                        <span className="material-symbols-outlined text-sm">verified_user</span>
                        Signiert
                    </div>
                 )}
             </div>
          </div>

          {/* Scrollable Paper Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 flex justify-center">
              <div className={`w-full max-w-[210mm] min-h-[297mm] bg-white text-black shadow-lg transition-all flex flex-col ${isLocked ? 'opacity-90 pointer-events-none' : ''}`}>
                  {/* Paper Content */}
                  <div className="p-[15mm] flex-1 flex flex-col">
                      {renderEditorContent()}
                  </div>
              </div>
          </div>

          {/* Floating Actions */}
          {!isLocked && (
              <div className="absolute bottom-6 right-8">
                  <button 
                      onClick={handleSign}
                      disabled={isSigning}
                      className="px-6 py-3 bg-blue-600 text-white rounded-full font-bold text-sm shadow-xl hover:bg-blue-700 transition-all flex items-center gap-2 active:scale-95"
                  >
                      {isSigning ? (
                          <><span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Signiere...</>
                      ) : (
                          <><span className="material-symbols-outlined text-lg">ink_pen</span> Dokument signieren</>
                      )}
                  </button>
              </div>
          )}
      </div>
  );

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                    {document.title || 'Neues Dokument'}
                </h1>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                    document.status === 'Signiert' ? 'bg-green-100 text-green-700 border border-green-200' : 
                    'bg-gray-100 text-gray-600 border border-gray-200'
                }`}>
                    {document.status}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">ID: <span className="font-mono text-gray-900 dark:text-gray-300">{document.number}</span></p>
            </div>
            <div className="flex gap-2">
              {!isLocked && (
                  <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 shadow-sm transition-colors">
                    <span className="material-symbols-outlined text-sm">save</span>
                    SPEICHERN
                  </button>
              )}
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
            <div className="mb-6">
                <ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onAnalyze={!isLocked ? onAnalyze : undefined}>
                    {!isLocked && onDelete && (
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-200 ml-4 border-l border-gray-200 pl-4">
                            <button 
                                onClick={handleDeleteClick}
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

      <div className="flex-1 overflow-hidden relative">
          {viewMode === 'mask' && renderEditor()}
          {viewMode === 'graph' && (
              <div className="h-full border-t border-gray-200 bg-white p-4">
                  <NetworkGraph 
                    currentEntity={{ id: document.id, title: document.title || document.type, type: 'document' } as any}
                    connections={[]}
                    availablePeople={caseData.people || []}
                    availableItems={caseData.items || []}
                    availableInstitutions={caseData.institutions || []}
                  />
              </div>
          )}
          {viewMode === 'document' && (
              <div className="h-full overflow-y-auto custom-scrollbar p-8 bg-gray-100 dark:bg-black/20 flex justify-center">
                <DocumentView 
                    type="Dokument" 
                    entity={document} 
                    caseData={caseData} 
                />
              </div>
          )}
      </div>
    </section>
  );
};
