
import React from 'react';
import { Case, Dispatch } from '../../types';
import { PackageLabelGenerator } from './PackageLabelGenerator';

interface PackageLabelModalProps {
    isOpen: boolean;
    onClose: () => void;
    dispatch: Dispatch;
    caseData: Case;
}

export const PackageLabelModal: React.FC<PackageLabelModalProps> = ({ isOpen, onClose, dispatch, caseData }) => {
    if (!isOpen) return null;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300 no-print">
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-4xl h-[90vh] border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                
                <div className="px-8 py-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800 shadow-sm">
                            <span className="material-symbols-outlined text-2xl">local_shipping</span>
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">Versanddokumentation</h2>
                            <p className="text-xs text-gray-500 font-bold mt-1">Physisches Paketlabel für Asservate</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-gray-400">
                        <span className="material-symbols-outlined text-2xl">close</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-12 bg-gray-200 dark:bg-black/40 flex justify-center items-start">
                    <div className="shadow-2xl scale-125 origin-top mt-10 transition-transform duration-500">
                        <PackageLabelGenerator dispatch={dispatch} caseData={caseData} />
                    </div>
                </div>
                
                <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-between items-center gap-3">
                    <div className="flex items-center gap-2 text-xs text-gray-500 font-medium italic">
                        <span className="material-symbols-outlined text-sm text-blue-500">info</span>
                        Druckformat optimiert für DIN A6 Standard-Labeldrucker
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={onClose}
                            className="px-6 py-3 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm"
                        >
                            Später
                        </button>
                        <button 
                            onClick={handlePrint}
                            className="px-8 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-orange-600/20 transition-all flex items-center gap-2 active:scale-95"
                        >
                            <span className="material-symbols-outlined text-lg">print</span>
                            JETZT DRUCKEN
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Hidden Print Container specifically for the label */}
            <div className="hidden print:block fixed inset-0 z-[200] bg-white">
                 <PackageLabelGenerator dispatch={dispatch} caseData={caseData} />
            </div>
        </div>
    );
};
