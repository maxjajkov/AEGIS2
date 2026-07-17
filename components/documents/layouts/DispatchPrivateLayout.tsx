
import React from 'react';
import { Dispatch, Case } from '../../../types';

interface Props {
    dispatch: Dispatch;
    caseData: Case;
    renderHeader: () => React.ReactNode;
    renderFooter: (page: string) => React.ReactNode;
    Barcode: React.FC<{ value: string }>;
}

export const DispatchPrivateLayout: React.FC<Props> = ({ 
    dispatch, caseData, renderHeader, renderFooter, Barcode 
}) => {
    // Determine delivery method string
    const isDigital = dispatch.deliveryMethod === 'digital';
    const deliveryMethod = isDigital ? 'Elektronische Übermittlung' : 'Einschreiben / Postzustellung';

    return (
        <div className="print-page bg-white text-black shadow-lg w-[210mm] min-h-[297mm] p-[20mm] box-border relative flex flex-col font-serif">
            
            {/* Header / Logo Area */}
            <div className="flex justify-between items-start mb-12">
                <div>
                     <h1 className="text-sm font-bold uppercase tracking-widest text-gray-600">Polizei Nordrhein-Westfalen</h1>
                     <p className="text-xs text-gray-500">{caseData.station}</p>
                </div>
                <div className="text-right text-xs">
                     <p>Musterstraße 1</p>
                     <p>12345 Musterstadt</p>
                     <p className="mt-1">Tel: 0211 / 870-0</p>
                     <p>Web: polizei.nrw</p>
                </div>
            </div>

            {/* Address Field for Window Envelope */}
            <div className="mb-16 text-sm font-sans pl-2">
                <p className="text-[8px] underline mb-1 text-gray-500">Polizei NRW, Musterstraße 1, 12345 Musterstadt</p>
                
                {isDigital ? (
                    <div className="border border-dashed border-gray-400 p-4 bg-gray-50">
                        <p className="font-bold">Elektronisches Postfach</p>
                        <p>{dispatch.recipient}</p>
                        <p className="font-mono text-xs mt-1">ID: {dispatch.electronicId || 'N/A'}</p>
                    </div>
                ) : (
                    <>
                        <div className="font-bold text-base leading-snug">
                            {dispatch.recipient}
                        </div>
                        <div className="leading-snug mt-1">
                            {dispatch.recipientDetails && <p>{dispatch.recipientDetails}</p>}
                            <p>{dispatch.street} {dispatch.houseNumber}</p>
                            <p>{dispatch.zip} {dispatch.city}</p>
                        </div>
                    </>
                )}
            </div>

            {/* Meta Data Block */}
            <div className="flex justify-end mb-8 font-sans">
                <div className="text-xs space-y-1 text-right">
                     <p><span className="font-bold text-gray-600">Datum:</span> {new Date().toLocaleDateString('de-DE')}</p>
                     <p><span className="font-bold text-gray-600">Unser Zeichen:</span> {caseData.number}</p>
                     <p><span className="font-bold text-gray-600">Sachbearbeiter:</span> {caseData.agent}</p>
                     <p><span className="font-bold text-gray-600">Versandart:</span> {deliveryMethod}</p>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1">
                <h2 className="text-lg font-bold mb-6 font-sans">Betreff: {dispatch.type}</h2>

                <div className="text-sm leading-relaxed space-y-4 text-justify">
                    <p>Sehr geehrte Damen und Herren,</p>
                    
                    <div className="whitespace-pre-wrap min-h-[100px]">
                         {dispatch.comments || 'Anbei erhalten Sie die angeforderten Unterlagen/Informationen.'}
                    </div>

                    <p>
                        Dieses Schreiben wurde maschinell erstellt und digital signiert. Es ist ohne handschriftliche Unterschrift gültig.
                    </p>

                    <p className="mt-8">
                        Mit freundlichen Grüßen<br/>
                        Im Auftrag
                    </p>
                    <p className="font-bold mt-4">
                        {caseData.agent}
                    </p>
                </div>

                {/* Digital Signature Visual */}
                {(dispatch.status === 'Signiert' || dispatch.status === 'Versendet') && (
                     <div className="mt-8 border-t border-gray-300 pt-2 w-2/3">
                         <div className="flex items-center gap-2 text-blue-800">
                             <span className="material-symbols-outlined text-lg">verified</span>
                             <span className="text-[10px] font-bold uppercase tracking-wide">Qualifiziert elektronisch signiert (QES)</span>
                         </div>
                         <p className="text-[9px] text-gray-500 font-mono mt-1">Signatur-Hash: {dispatch.hash || 'PENDING'}</p>
                     </div>
                )}
            </div>

            {/* Footer */}
            <div className="mt-auto pt-8 border-t border-gray-300 flex justify-between items-end font-sans">
                 <div className="text-[8px] text-gray-500 space-y-0.5">
                     <p>Bankverbindung: IBAN DE12 3456...</p>
                     <p>USt-IdNr.: DE 123 456 789</p>
                 </div>
                 <div className="w-32">
                     <Barcode value={dispatch.id} />
                 </div>
            </div>

        </div>
    );
};
