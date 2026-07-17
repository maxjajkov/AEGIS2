
import React, { useState } from 'react';
import { Case } from '../../../types';

interface PiavSystemProps {
    data: Case;
    onChange?: (updatedCase: Case) => void;
}

const REASONS = [
    'Schwerkriminalität gemäß Katalog',
    'Überregionale Tatzusammenhänge vermutet',
    'Organisierte Kriminalität (OK)',
    'Besondere Tatbegehungsweise (MO)',
    'Anweisung durch Fachkommissariat'
];

export const PiavSystem: React.FC<PiavSystemProps> = ({ data, onChange }) => {
    const [isSaving, setIsSaving] = useState(false);

    const isRelevant = !!data.piavRelevant;
    const reason = data.piavReason || '';
    const isProcessed = !!data.piavProcessed;

    const handleToggleRelevance = (checked: boolean) => {
        if (onChange) {
            onChange({ ...data, piavRelevant: checked });
        }
    };

    const handleReasonChange = (newReason: string) => {
        if (onChange) {
            onChange({ ...data, piavReason: newReason });
        }
    };

    const handleSave = () => {
        if (isRelevant && reason && onChange) {
            setIsSaving(true);
            setTimeout(() => {
                onChange({ ...data, piavProcessed: true });
                setIsSaving(false);
            }, 800);
        }
    };

    const handleReset = () => {
        if (onChange) {
            onChange({ ...data, piavProcessed: false, piavRelevant: false, piavReason: '' });
        }
    };

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                <h3 className="text-xs font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg text-purple-600">public</span>
                    1. PIAV-System (Informationsverbund)
                </h3>
                {isProcessed && (
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded border border-green-100 dark:border-green-800 flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">cloud_done</span> ÜBERNOMMEN
                        </span>
                        <button 
                            onClick={handleReset}
                            className="text-[10px] font-bold text-gray-400 hover:text-red-500 uppercase tracking-tight transition-colors"
                        >
                            Zurückziehen
                        </button>
                    </div>
                )}
            </div>

            <div className="p-6">
                <div className="space-y-6">
                    <div className="relative">
                        {isProcessed && <div className="absolute inset-0 z-10 cursor-not-allowed"></div>}
                        <label className={`flex items-start gap-4 p-4 border rounded-xl transition-all ${
                            isProcessed 
                            ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-75' 
                            : 'cursor-pointer hover:bg-gray-50 border-gray-200 dark:border-gray-700'
                        }`}>
                            <input 
                                type="checkbox" 
                                checked={isRelevant}
                                onChange={e => handleToggleRelevance(e.target.checked)}
                                disabled={isProcessed}
                                className="mt-1 size-5 rounded text-purple-600 focus:ring-purple-500 border-gray-300 disabled:opacity-50"
                            />
                            <div>
                                <span className="block font-bold text-gray-900 dark:text-white text-sm">Vorgang ist PIAV-relevant</span>
                                <span className="block text-xs text-gray-500 mt-0.5">Bestätigen Sie die Relevanz für den landesweiten Informationsverbund.</span>
                            </div>
                        </label>
                    </div>

                    {(isRelevant || isProcessed) && (
                        <div className="animate-in slide-in-from-top-2 duration-300">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Grund der Relevanz</label>
                            <select 
                                className="w-full border-gray-200 dark:border-gray-700 rounded-lg py-2.5 px-3 text-sm bg-white dark:bg-gray-800 disabled:bg-gray-50 disabled:text-gray-500 font-medium"
                                value={reason}
                                onChange={e => handleReasonChange(e.target.value)}
                                disabled={isProcessed}
                            >
                                <option value="">-- Bitte wählen --</option>
                                {REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    )}

                    {!isProcessed && (
                        <div className="pt-4 flex justify-end">
                            <button 
                                onClick={handleSave}
                                disabled={!isRelevant || !reason || isSaving}
                                className="px-8 py-3 bg-purple-600 text-white font-black text-xs rounded-xl shadow-lg shadow-purple-500/20 hover:bg-purple-700 disabled:opacity-30 disabled:bg-gray-300 transition-all active:scale-95 flex items-center gap-2"
                            >
                                {isSaving ? (
                                    <><span className="size-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span> ÜBERTRAGE...</>
                                ) : (
                                    <><span className="material-symbols-outlined text-sm">publish</span> IN PIAV ÜBERNEHMEN</>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
