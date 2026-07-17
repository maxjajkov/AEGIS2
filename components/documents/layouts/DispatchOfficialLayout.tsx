
import React, { Suspense } from 'react';
import { Dispatch, Case, CaseFile } from '../../../types';

// Lazy load CaseFilePreview to prevent circular dependency
const CaseFilePreview = React.lazy(() => import('../../case/CaseFilePreview').then(module => ({ default: module.CaseFilePreview })));

interface Props {
    dispatch: Dispatch;
    caseData: Case;
    physicalItems: any[];
    linkedFile?: CaseFile;
    renderHeader: () => React.ReactNode;
    renderFooter: (page: string) => React.ReactNode;
    Barcode: React.FC<{ value: string }>;
}

export const DispatchOfficialLayout: React.FC<Props> = ({ 
    dispatch, caseData, physicalItems, linkedFile, renderHeader, renderFooter, Barcode 
}) => {
    return (
        <>
            <div className="print-page bg-white text-black shadow-lg w-[210mm] min-h-[297mm] p-[15mm] box-border relative flex flex-col">
                {renderHeader()}
                
                <div className="text-center border-b-2 border-black pb-4 mb-8">
                    <h2 className="text-2xl font-bold uppercase tracking-wide">Abverfügung / Begleitschreiben</h2>
                    <p className="text-sm">Vorgangsverwaltung AEGIS</p>
                    {dispatch.hash && (
                        <div className="mt-2 flex items-center justify-center gap-2">
                            <span className="text-[10px] font-black uppercase text-gray-500">Sendungsnummer:</span>
                            <span className="text-xs font-mono font-black bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                            {dispatch.hash.slice(0, 4).toUpperCase()}-{dispatch.hash.slice(4, 12).toUpperCase()}-{dispatch.hash.slice(12, 16).toUpperCase()}
                            </span>
                        </div>
                    )}
                </div>

                <div className="space-y-6 flex-1">
                    <div className="grid grid-cols-2 gap-10 mb-8">
                        <div className="text-sm">
                            <p className="underline text-[10px] uppercase mb-1">Absender:</p>
                            <p className="font-bold">Kreispolizeibehörde Musterstadt</p>
                            <p>{caseData?.station || 'Dienststelle 12'}</p>
                            <p>Musterstraße 1, 12345 Musterstadt</p>
                            <p className="mt-1 text-gray-500 italic">SB: {caseData?.agent}</p>
                        </div>
                        <div className="text-sm border border-black p-4 bg-gray-50">
                            <p className="underline text-[10px] uppercase mb-1">Empfänger (Behörde):</p>
                            <p className="font-bold text-lg leading-tight">{dispatch.recipient || '(Kein Empfänger gewählt)'}</p>
                            
                            {/* Address Logic */}
                            {dispatch.deliveryMethod === 'digital' ? (
                                <div className="mt-2 text-xs font-mono">
                                    <p className="font-bold">ELEKTRONISCHE ZUSTELLUNG</p>
                                    <p>ID: {dispatch.electronicId || 'N/A'}</p>
                                </div>
                            ) : (
                                <div className="mt-2">
                                    <p>{dispatch.street} {dispatch.houseNumber}</p>
                                    <p>{dispatch.zip} {dispatch.city}</p>
                                    <p className="text-xs mt-1 italic">{dispatch.recipientDetails}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="border-2 border-black p-4 mb-6 bg-white shadow-[4px_4px_0_rgba(0,0,0,0.05)]">
                        <p className="text-[10px] font-bold uppercase mb-3 border-b border-black pb-1">Verfügung / Anweisung:</p>
                        <div className="grid grid-cols-2 gap-y-2 gap-x-6">
                            {[
                                'zur Kenntnis',
                                'Zuständigkeitshalber',
                                'zur eigenen Veranlassung',
                                'zur weiteren Entscheidung',
                                'm.d.B. um Rücksprache',
                                'Urschriftlich zurück',
                                'Eilt / Sofort'
                            ].map((opt) => (
                                <div key={opt} className="flex items-center gap-3">
                                    <div className={`w-4 h-4 border border-black flex items-center justify-center ${dispatch.instructions?.includes(opt) ? 'bg-black text-white' : 'bg-white'}`}>
                                        {dispatch.instructions?.includes(opt) && <span className="text-[10px] leading-none">X</span>}
                                    </div>
                                    <span className={`text-[11px] uppercase ${dispatch.instructions?.includes(opt) ? 'font-black' : 'text-gray-400'}`}>{opt}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border border-black p-4">
                        <span className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Anlagen / Digitaler Inhalt</span>
                        <div className="text-sm mb-4">
                            Es wird übermittelt: <span className="font-bold">Akte "{linkedFile?.name || 'Nur Begleitschreiben'}"</span>
                            {linkedFile && <span className="ml-2 italic text-xs">({linkedFile.sections.length} Bestandteile)</span>}
                        </div>
                        <div className="text-sm italic whitespace-pre-wrap font-serif min-h-[40px]">
                            {dispatch.comments || 'Keine weiteren Bemerkungen des Sachbearbeiters.'}
                        </div>
                    </div>

                    {/* PHYSICAL ITEMS SECTION */}
                    {physicalItems.length > 0 && (
                    <div className="border-2 border-black p-4 bg-orange-50/20 rounded-sm">
                        <div className="flex justify-between items-center mb-2 border-b border-black pb-1">
                            <span className="text-[10px] uppercase font-black text-orange-800">Physische Anlagen / Asservatenversand</span>
                            {dispatch.hash && (
                                <span className="text-[9px] font-mono font-bold text-black uppercase">TRACKING: {dispatch.hash.slice(0,10).toUpperCase()}</span>
                            )}
                        </div>
                        <table className="w-full text-xs">
                            <thead>
                                <tr className="text-[9px] uppercase text-gray-500 text-left">
                                    <th className="pb-1 w-8">Pos.</th>
                                    <th className="pb-1">Gegenstand / Merkmal</th>
                                    <th className="pb-1 text-right">System-ID</th>
                                </tr>
                            </thead>
                            <tbody>
                                {physicalItems.map((item: any, i) => (
                                    <tr key={i} className="border-t border-black/10">
                                        <td className="py-1.5 font-bold">{i + 1}</td>
                                        <td className="py-1.5 font-bold">
                                            {item.name || item.number}
                                            <span className="block text-[9px] font-normal text-gray-500">{item.category || 'Asservat'}</span>
                                        </td>
                                        <td className="py-1.5 font-mono text-[9px] text-right">{item.id.slice(-8).toUpperCase()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="text-[9px] mt-4 text-gray-500 italic border-t border-black/10 pt-2 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">local_shipping</span>
                            Hinweis: Die aufgeführten Objekte werden als versiegelte Packstücke separat übermittelt.
                        </p>
                    </div>
                    )}

                    {/* Signatur Block */}
                    <div className="mt-8 flex justify-end">
                        <div className="w-1/2 border-t border-black pt-2">
                            <div className="flex justify-between text-[10px] mb-4 font-bold uppercase">
                                <span>Ort, Datum</span>
                                <span>Digitale Signatur</span>
                            </div>
                            {dispatch.status === 'Signiert' || dispatch.status === 'Versendet' ? (
                                <div className="border-2 border-blue-800 text-blue-800 p-3 rounded relative bg-blue-50/20">
                                    <div className="absolute -top-3 left-2 bg-white px-2 text-[8px] font-black text-blue-800 uppercase tracking-tighter border border-blue-800">QES - Qualifiziertes Siegel</div>
                                    <div className="font-mono text-sm font-black">{dispatch.signedBy}</div>
                                    <div className="text-[10px] font-bold">{new Date(dispatch.signedAt || '').toLocaleString('de-DE')} Uhr</div>
                                    <div className="text-[8px] font-bold text-gray-500 mt-2">Dienststelle: {caseData?.station || 'NRW'}</div>
                                    <div className="text-[7px] break-all mt-1 opacity-60 font-mono">HASH: {dispatch.hash}</div>
                                    <div className="absolute right-3 bottom-2 opacity-10 rotate-[-15deg]">
                                        <svg width="45" height="45" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-16 bg-gray-50 flex items-center justify-center text-gray-400 italic text-[10px] border border-dashed border-gray-300 rounded">
                                    - Dokument im Entwurf (Nicht signiert) -
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {renderFooter('Blatt 1 (Abverfügung)')}
            </div>

             {/* FUSION: Die beigefügte Akte wird direkt angehängt */}
             {linkedFile && caseData && (
                <div className="w-full flex flex-col items-center gap-0">
                    <div className="w-[210mm] h-8 flex items-center justify-center no-print">
                        <div className="h-px bg-gray-300 flex-1"></div>
                        <span className="px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Anhang: {linkedFile.name}</span>
                        <div className="h-px bg-gray-300 flex-1"></div>
                    </div>
                    
                    <Suspense fallback={<div className="p-10 text-center text-gray-500">Vorbereitung Anhang...</div>}>
                    <CaseFilePreview 
                        caseData={caseData} 
                        sections={linkedFile.sections} 
                        zoom={1}
                    />
                    </Suspense>
                </div>
            )}
        </>
    );
};
