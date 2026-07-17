
import React, { useState } from 'react';
import { Case, CollectionMethod } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';

interface CaseCollectionProps {
  data: Case;
  onChange: (updatedCase: Case) => void;
}

export const CaseCollection: React.FC<CaseCollectionProps> = ({ data, onChange }) => {
    const [isOverrideWarningOpen, setIsOverrideWarningOpen] = useState(false);
    const [pendingGlobalMethod, setPendingGlobalMethod] = useState<CollectionMethod | null>(null);

    const calculateIsMixed = () => {
        const allMethods = [
            ...(data.people?.map(p => p.collectionMethod || data.globalCollectionMethod) || []),
            ...(data.items?.map(i => i.collectionMethod || data.globalCollectionMethod) || [])
        ];
        
        if (allMethods.length === 0) return false;
        const first = allMethods[0];
        return !allMethods.every(m => m === first);
    };

    const isMixed = calculateIsMixed();

    const updateGlobalCollection = (method: CollectionMethod) => {
        onChange({ 
           ...data, 
           globalCollectionMethod: method,
           people: data.people?.map(p => p.collectionLocked ? p : { ...p, collectionMethod: method }),
           items: data.items?.map(i => i.collectionLocked ? i : { ...i, collectionMethod: method })
        });
    };

    const handleGlobalCollectionClick = (method: CollectionMethod) => {
        if (isMixed) {
            setPendingGlobalMethod(method);
            setIsOverrideWarningOpen(true);
        } else {
            updateGlobalCollection(method);
        }
    };

    const confirmGlobalOverride = () => {
        if (pendingGlobalMethod) {
            updateGlobalCollection(pendingGlobalMethod);
        }
        setIsOverrideWarningOpen(false);
        setPendingGlobalMethod(null);
    };

    const handleObjectCollectionChange = (type: 'person' | 'item', id: string, method: CollectionMethod) => {
        let updatedData = { ...data };
        if (type === 'person') {
            updatedData.people = updatedData.people?.map(p => 
                p.id === id && !p.collectionLocked ? { ...p, collectionMethod: method } : p
            );
        } else {
            updatedData.items = updatedData.items?.map(i => 
                i.id === id && !i.collectionLocked ? { ...i, collectionMethod: method } : i
            );
        }
        onChange(updatedData);
    };

    const toggleCollectionLock = (type: 'person' | 'item', id: string) => {
        let updatedData = { ...data };
        if (type === 'person') {
            updatedData.people = updatedData.people?.map(p => 
                p.id === id ? { ...p, collectionLocked: !p.collectionLocked } : p
            );
        } else {
            updatedData.items = updatedData.items?.map(i => 
                i.id === id ? { ...i, collectionLocked: !i.collectionLocked } : i
            );
        }
        onChange(updatedData);
    };

    const getRowColorClass = (method?: CollectionMethod) => {
        switch(method) {
            case 'offen': return 'bg-green-50/50 dark:bg-green-900/10 border-l-4 border-l-green-500';
            case 'teilverdeckt': return 'bg-orange-50/50 dark:bg-orange-900/10 border-l-4 border-l-orange-500';
            case 'verdeckt': return 'bg-red-50/50 dark:bg-red-900/10 border-l-4 border-l-red-500';
            default: return 'border-l-4 border-l-gray-200';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="mb-2">
                <ActionToolbar />
            </div>

            {/* Global Setting */}
            <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm p-6">
                <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide mb-4">Grundeinstellung für den Vorgang</h2>
                <div className="grid grid-cols-4 gap-4">
                    <button 
                        onClick={() => handleGlobalCollectionClick('offen')}
                        className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${!isMixed && data.globalCollectionMethod === 'offen' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-green-300'}`}
                    >
                        <div className={`size-10 rounded-full flex items-center justify-center mb-3 ${!isMixed && data.globalCollectionMethod === 'offen' ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                            <span className="material-symbols-outlined text-2xl">visibility</span>
                        </div>
                        <span className={`font-bold ${!isMixed && data.globalCollectionMethod === 'offen' ? 'text-green-700 dark:text-green-400' : 'text-gray-600'}`}>Offene Erhebung</span>
                    </button>
                    <button 
                        onClick={() => handleGlobalCollectionClick('teilverdeckt')}
                        className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${!isMixed && data.globalCollectionMethod === 'teilverdeckt' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-orange-300'}`}
                    >
                        <div className={`size-10 rounded-full flex items-center justify-center mb-3 ${!isMixed && data.globalCollectionMethod === 'teilverdeckt' ? 'bg-orange-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                            <span className="material-symbols-outlined text-2xl">visibility_off</span>
                        </div>
                        <span className={`font-bold ${!isMixed && data.globalCollectionMethod === 'teilverdeckt' ? 'text-orange-700 dark:text-orange-400' : 'text-gray-600'}`}>Teilverdeckte Erhebung</span>
                    </button>
                    <button 
                        onClick={() => handleGlobalCollectionClick('verdeckt')}
                        className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${!isMixed && data.globalCollectionMethod === 'verdeckt' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-red-300'}`}
                    >
                        <div className={`size-10 rounded-full flex items-center justify-center mb-3 ${!isMixed && data.globalCollectionMethod === 'verdeckt' ? 'bg-red-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                            <span className="material-symbols-outlined text-2xl">lock</span>
                        </div>
                        <span className={`font-bold ${!isMixed && data.globalCollectionMethod === 'verdeckt' ? 'text-red-700 dark:text-red-400' : 'text-gray-600'}`}>Verdeckte Erhebung</span>
                    </button>
                    {/* Mixed State Card */}
                    <div className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed ${isMixed ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700 bg-gray-50/50 opacity-50'}`}>
                        <div className={`size-10 rounded-full flex items-center justify-center mb-3 ${isMixed ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400'}`}>
                            <span className="material-symbols-outlined text-2xl">difference</span>
                        </div>
                        <span className={`font-bold ${isMixed ? 'text-primary' : 'text-gray-400'}`}>Unterschiedlich</span>
                    </div>
                </div>
            </div>

            {/* Individual Settings */}
            <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                    <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Objektbezogene Einstellung</h2>
                    <p className="text-xs text-gray-500 mt-1">Hier können Sie abweichende Erhebungsarten für einzelne Objekte festlegen.</p>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                        <tr>
                            <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Typ</th>
                            <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Bezeichnung</th>
                            <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Erhebungsart</th>
                            <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest text-center">Sperre</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {/* People */}
                        {data.people?.map(p => {
                            const currentMethod = p.collectionMethod || data.globalCollectionMethod;
                            return (
                                <tr key={p.id} className={`${getRowColorClass(currentMethod)} hover:brightness-95 transition-all`}>
                                    <td className="px-6 py-3 flex items-center gap-2 text-gray-600">
                                        <span className="material-symbols-outlined text-lg">person</span>
                                        Person
                                    </td>
                                    <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">
                                        {p.firstName} {p.lastName} <span className="text-gray-400 font-normal">({p.role})</span>
                                    </td>
                                    <td className="px-6 py-3">
                                        <select 
                                            className="text-xs border-gray-200 dark:border-gray-700 rounded-lg py-1.5 pl-2 pr-8 bg-white dark:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                                            value={currentMethod}
                                            onChange={(e) => handleObjectCollectionChange('person', p.id, e.target.value as CollectionMethod)}
                                            disabled={p.collectionLocked}
                                        >
                                            <option value="offen">Offen</option>
                                            <option value="teilverdeckt">Teilverdeckt</option>
                                            <option value="verdeckt">Verdeckt</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-3 text-center">
                                        <button 
                                            onClick={() => toggleCollectionLock('person', p.id)}
                                            className={`p-1.5 rounded-md transition-colors ${p.collectionLocked ? 'text-primary bg-primary/10' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                                            title={p.collectionLocked ? 'Entsperren' : 'Sperren'}
                                        >
                                            <span className="material-symbols-outlined text-lg">{p.collectionLocked ? 'lock' : 'lock_open'}</span>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {/* Items */}
                        {data.items?.map(i => {
                            const currentMethod = i.collectionMethod || data.globalCollectionMethod;
                            return (
                                <tr key={i.id} className={`${getRowColorClass(currentMethod)} hover:brightness-95 transition-all`}>
                                    <td className="px-6 py-3 flex items-center gap-2 text-gray-600">
                                        <span className="material-symbols-outlined text-lg">work</span>
                                        Sache
                                    </td>
                                    <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">
                                        {i.name} <span className="text-gray-400 font-normal">({i.category})</span>
                                    </td>
                                    <td className="px-6 py-3">
                                        <select 
                                            className="text-xs border-gray-200 dark:border-gray-700 rounded-lg py-1.5 pl-2 pr-8 bg-white dark:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                                            value={currentMethod}
                                            onChange={(e) => handleObjectCollectionChange('item', i.id, e.target.value as CollectionMethod)}
                                            disabled={i.collectionLocked}
                                        >
                                            <option value="offen">Offen</option>
                                            <option value="teilverdeckt">Teilverdeckt</option>
                                            <option value="verdeckt">Verdeckt</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-3 text-center">
                                        <button 
                                            onClick={() => toggleCollectionLock('item', i.id)}
                                            className={`p-1.5 rounded-md transition-colors ${i.collectionLocked ? 'text-primary bg-primary/10' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                                            title={i.collectionLocked ? 'Entsperren' : 'Sperren'}
                                        >
                                            <span className="material-symbols-outlined text-lg">{i.collectionLocked ? 'lock' : 'lock_open'}</span>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {(!data.people?.length && !data.items?.length) && (
                            <tr>
                                <td colSpan={4} className="px-6 py-8 text-center text-gray-400 italic">
                                    Keine Objekte im Vorgang vorhanden.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Override Warning Modal */}
            {isOverrideWarningOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200 p-6">
                        <div className="flex flex-col items-center text-center">
                            <div className="size-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mb-4">
                                <span className="material-symbols-outlined text-orange-600 dark:text-orange-500 text-3xl">priority_high</span>
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Einstellungen überschreiben?</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                                Der Vorgang enthält Objekte mit abweichenden Einstellungen. Wenn Sie die Grundeinstellung ändern, werden alle <span className="font-bold">nicht gesperrten</span> Einträge auf den neuen Wert "{pendingGlobalMethod}" gesetzt.
                            </p>
                            <div className="flex gap-3 w-full">
                                <button 
                                    onClick={() => setIsOverrideWarningOpen(false)}
                                    className="flex-1 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                >
                                    Abbrechen
                                </button>
                                <button 
                                    onClick={confirmGlobalOverride}
                                    className="flex-1 py-2.5 bg-primary text-white rounded-lg font-bold hover:bg-primary/90 transition-colors"
                                >
                                    Ja, überschreiben
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
