
import React, { useState } from 'react';
import { Case } from '../../../types';
import { AegisNexusExport } from './AegisNexusExport';

interface ExternalCase {
    id: string;
    title: string;
    reference: string;
    type: string;
}

export const EXTERNAL_CASES_MOCK: ExternalCase[] = [
    { id: 'f-1', title: 'Einbruchsserie "Nord-Wende"', reference: '2023-FALL-002', type: 'Fallbearbeitung' },
    { id: 'f-2', title: 'Betäubungsmittelring SOKO Rhein', reference: '2024-FALL-014', type: 'Sonderkommission' },
    { id: 'f-3', title: 'Wirtschaftsbetrug Tech-Holding', reference: '2024-FALL-009', type: 'Fallbearbeitung' },
    { id: 'f-4', title: 'EG Rad: Fahrraddiebstahl West', reference: '2024-FALL-021', type: 'Ermittlungsgruppe' },
    { id: 'f-5', title: 'Todesermittlungssache Uferweg', reference: '2024-FALL-001', type: 'Mordkommission' }
];

interface ExternalExportSystemProps {
    data: Case;
    onChange?: (updatedCase: Case) => void;
}

export const ExternalExportSystem: React.FC<ExternalExportSystemProps> = ({ data, onChange }) => {
    const [isNexusOpen, setIsNexusOpen] = useState(false);

    const selectedFallId = data.externalTargetFallId || null;
    const exportStatus = data.externalExportStatus || 'IDLE';

    const handleNexusComplete = (fallId: string, exportedEntityIds: string[]) => {
        if (onChange) {
            onChange({ 
                ...data, 
                externalExportStatus: 'SUCCESS', 
                externalTargetFallId: fallId,
                exportedEntityIds
            });
        }
        setIsNexusOpen(false);
    };

    const handleReset = () => {
        if (onChange) {
            onChange({ 
                ...data, 
                externalExportStatus: 'IDLE', 
                externalTargetFallId: undefined,
                exportedEntityIds: [] 
            });
        }
    };

    const targetFall = EXTERNAL_CASES_MOCK.find(f => f.id === selectedFallId);

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden min-h-[300px] flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                        <span className="material-symbols-outlined text-lg">hub</span>
                    </div>
                    <div>
                        <h3 className="text-xs font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest leading-none">AEGIS NEXUS</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Zentrale Fallbearbeitung</p>
                    </div>
                </div>
                {exportStatus === 'IDLE' && (
                    <button 
                        onClick={() => setIsNexusOpen(true)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md active:scale-95 flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined text-sm">publish</span>
                        FALL ZUORDNEN
                    </button>
                )}
            </div>

            <div className="p-10 flex-1 flex flex-col items-center justify-center text-center">
                {exportStatus === 'SUCCESS' ? (
                    <div className="max-w-md animate-in zoom-in-95 duration-300">
                        <div className="size-16 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-100 dark:border-green-800">
                            <span className="material-symbols-outlined text-3xl">verified</span>
                        </div>
                        <h4 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Erfolgreich Verknüpft</h4>
                        <p className="text-sm text-gray-500 mt-2">
                            Dieser Vorgang ist dem Fall <span className="text-indigo-600 font-bold">"{targetFall?.title}"</span> zugeordnet.
                        </p>
                        <div className="mt-6 flex flex-col gap-2">
                             <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 text-xs font-mono text-gray-400 uppercase">
                                Ref: {targetFall?.reference} • {data.exportedEntityIds?.length || 0} Objekte
                             </div>
                             <div className="flex gap-4 justify-center mt-2">
                                <button 
                                    onClick={() => setIsNexusOpen(true)}
                                    className="text-[10px] font-black text-indigo-600 hover:underline uppercase tracking-widest"
                                >
                                    Mapping anpassen
                                </button>
                                <button 
                                    onClick={handleReset}
                                    className="text-[10px] font-black text-red-500 hover:underline uppercase tracking-widest"
                                >
                                    Verbindung lösen
                                </button>
                             </div>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-sm">
                        <span className="material-symbols-outlined text-5xl text-gray-200 dark:text-gray-800 mb-4">account_tree</span>
                        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Keine aktive Fallzuordnung</h4>
                        <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                            Verknüpfen Sie diesen Vorgang mit einer übergeordneten SOKO, MK oder Ermittlungsgruppe im NEXUS-System.
                        </p>
                    </div>
                )}
            </div>
            
            <div className="p-4 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800">
                <p className="text-[10px] text-gray-400 italic text-center">
                    Datenübertragung erfolgt verschlüsselt via AEGIS-Gateway.
                </p>
            </div>

            <AegisNexusExport 
                isOpen={isNexusOpen}
                onClose={() => setIsNexusOpen(false)}
                onComplete={handleNexusComplete}
                sourceCase={data}
            />
        </div>
    );
};
