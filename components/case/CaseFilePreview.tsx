
import React, { Suspense } from 'react';
import { Case, CaseFileSection } from '../../types';

// Break circular dependency with DocumentView using lazy load
const DocumentView = React.lazy(() => import('../documents/DocumentView').then(module => ({ default: module.DocumentView })));

interface CaseFilePreviewProps {
    caseData: Case;
    sections: CaseFileSection[];
    zoom: number;
}

export const CaseFilePreview: React.FC<CaseFilePreviewProps> = ({ caseData, sections, zoom }) => {
    
    const visibleSections = sections.filter(s => s.isVisible);

    if (visibleSections.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <span className="material-symbols-outlined text-6xl mb-4 opacity-20">plagiarism</span>
                <p>Die Akte ist leer.</p>
                <p className="text-xs mt-2">Ziehen Sie Objekte in die mittlere Spalte.</p>
            </div>
        );
    }

    return (
        <div className="w-full h-full bg-gray-200 dark:bg-black/30 overflow-y-auto custom-scrollbar p-8 flex flex-col items-center gap-8">
            {visibleSections.map((sec, idx) => {
                // Resolve Entity Data for the View
                let entityData: any = null;
                let typeForView = '';

                if (sec.type === 'ENTITY' && sec.referenceId) {
                    if (sec.referenceType === 'document') {
                        entityData = caseData.documents?.find(d => d.id === sec.referenceId);
                        typeForView = entityData?.type || 'Dokument';
                    } else if (sec.referenceType === 'person') {
                        entityData = caseData.people?.find(p => p.id === sec.referenceId);
                        typeForView = 'Person';
                    } else if (sec.referenceType === 'item') {
                        entityData = caseData.items?.find(i => i.id === sec.referenceId);
                        typeForView = 'Sache';
                    } else if (sec.referenceType === 'event') {
                        entityData = caseData.events?.find(e => e.id === sec.referenceId);
                        typeForView = 'Anlass';
                    }
                }

                // Handle TEXT Content (Note)
                let noteData = { title: sec.title, body: '' };
                if (sec.type === 'TEXT') {
                    try {
                        const parsed = JSON.parse(sec.content || '{}');
                        noteData = { title: parsed.title || sec.title, body: parsed.body || '' };
                    } catch (e) {
                        noteData.body = sec.content || '';
                    }
                }

                // Parse Cover Content if JSON
                let coverData = { title: sec.title, subtitle: '', description: '' };
                if (sec.type === 'COVER') {
                    try {
                        const parsed = JSON.parse(sec.content || '{}');
                        coverData = { ...coverData, ...parsed };
                    } catch (e) {
                        coverData.description = sec.content || '';
                    }
                }

                return (
                    <div 
                        key={sec.id} 
                        className="origin-top transition-transform duration-200 shrink-0"
                        style={{
                            transform: `scale(${zoom})`,
                            // Negative margin to reduce gap caused by scaling down
                            marginBottom: `-${(1 - zoom) * 297}mm` 
                        }}
                    >
                        {/* Section Content */}
                        {sec.type === 'COVER' ? (
                            <div className="bg-white text-black shadow-xl w-[210mm] min-h-[297mm] p-[15mm] flex flex-col items-center justify-center text-center space-y-8 relative">
                                <h1 className="text-5xl font-black uppercase border-b-4 border-black pb-6 px-10 tracking-tight leading-tight">
                                    {coverData.title || 'Ermittlungsakte'}
                                </h1>
                                {coverData.subtitle && (
                                    <h2 className="text-2xl font-bold text-gray-600 uppercase tracking-widest">
                                        {coverData.subtitle}
                                    </h2>
                                )}
                                
                                <div className="text-left w-full max-w-lg space-y-4 text-sm mt-12 border-t-2 border-black pt-8">
                                    <div className="grid grid-cols-3 border-b border-gray-300 pb-2"><span className="font-bold uppercase tracking-wide">Aktenzeichen</span><span className="col-span-2 font-mono text-xl">{caseData.number}</span></div>
                                    <div className="grid grid-cols-3 border-b border-gray-300 pb-2"><span className="font-bold uppercase tracking-wide">Delikt</span><span className="col-span-2 font-bold">{caseData.delict}</span></div>
                                    <div className="grid grid-cols-3 border-b border-gray-300 pb-2"><span className="font-bold uppercase tracking-wide">Tatort</span><span className="col-span-2">{caseData.location?.street}, {caseData.location?.city}</span></div>
                                    <div className="grid grid-cols-3 border-b border-gray-300 pb-2"><span className="font-bold uppercase tracking-wide">Sachbearbeiter</span><span className="col-span-2">{caseData.agent}</span></div>
                                </div>
                                
                                {coverData.description && (
                                    <div className="w-full max-w-lg text-left mt-8 text-sm italic">
                                        {coverData.description}
                                    </div>
                                )}

                                <div className="mt-auto pt-20 w-full flex justify-between items-end">
                                    <div className="text-left">
                                        <p className="text-xs font-bold uppercase">Polizei NRW</p>
                                        <p className="text-xs">Dienststelle 12</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px]">Erstellt am: {new Date().toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        ) : sec.type === 'TOC' ? (
                            <div className="bg-white text-black shadow-xl w-[210mm] min-h-[297mm] p-[15mm]">
                                <h2 className="text-xl font-bold uppercase border-b border-black mb-8 pb-2">Inhaltsverzeichnis</h2>
                                <table className="w-full text-sm">
                                    <tbody>
                                        {sections.filter(s => s.type !== 'TOC').map((s, i) => {
                                            // Determine real title for list
                                            let displayTitle = s.title;
                                            if (s.type === 'COVER') {
                                                try {
                                                    const p = JSON.parse(s.content || '{}');
                                                    displayTitle = p.title || s.title;
                                                } catch(e) {}
                                            } else if (s.type === 'TEXT') {
                                                try {
                                                    const p = JSON.parse(s.content || '{}');
                                                    displayTitle = p.title || s.title;
                                                } catch(e) {}
                                            }
                                            
                                            return (
                                                <tr key={s.id} className="border-b border-dotted border-gray-300">
                                                    <td className="py-3 w-12 font-mono text-gray-500">{i + 1}</td>
                                                    <td className="py-3 font-bold">{displayTitle}</td>
                                                    <td className="py-3 text-right font-mono">{i + 1}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : sec.type === 'TEXT' ? (
                            <div className="bg-white text-black shadow-xl w-[210mm] min-h-[297mm] p-[15mm] flex flex-col">
                                {/* Header */}
                                <div className="flex justify-between items-end border-b-2 border-black pb-2 mb-8 shrink-0">
                                    <div>
                                        <h1 className="text-lg font-bold uppercase leading-none">Polizei NRW</h1>
                                        <p className="text-xs mt-1">Aktenvermerk</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] uppercase font-bold">AZ: {caseData.number}</p>
                                        <p className="text-[10px]">Datum: {new Date().toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-xl font-bold mb-6 underline decoration-1 underline-offset-4">{noteData.title}</h2>
                                    <div className="text-sm leading-relaxed whitespace-pre-wrap font-serif text-justify">
                                        {noteData.body || 'Kein Inhalt.'}
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="mt-auto pt-8 border-t-2 border-black flex items-end justify-between shrink-0">
                                    <div className="text-[10px]">
                                        <p className="font-bold">{caseData.agent}</p>
                                        <p>Sachbearbeiter</p>
                                    </div>
                                    <div className="text-[9px] text-right">
                                        Blatt {idx + 1}
                                    </div>
                                </div>
                            </div>
                        ) : entityData ? (
                            <Suspense fallback={<div className="h-full flex items-center justify-center text-gray-400">Lade Vorschau...</div>}>
                                <DocumentView 
                                    entity={entityData}
                                    type={typeForView}
                                    caseData={caseData}
                                    connections={caseData.connections || []}
                                    availablePeople={caseData.people || []}
                                    availableItems={caseData.items || []}
                                    availableInstitutions={caseData.institutions || []}
                                    embedded={true}
                                />
                            </Suspense>
                        ) : (
                            <div className="w-[210mm] h-[297mm] bg-white shadow-xl flex items-center justify-center text-gray-400 italic border border-gray-200">
                                Inhalt nicht verfügbar oder gelöscht.
                            </div>
                        )}

                    </div>
                );
            })}
        </div>
    );
};
