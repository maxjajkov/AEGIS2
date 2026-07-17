
import React from 'react';

interface CostItem {
    id: string;
    desc: string;
    category: string;
    amount: string;
}

interface CostDocumentProps {
    data: any;
    onUpdate: (data: any) => void;
    isLocked: boolean;
    notes: string;
    onNotesChange: (val: string) => void;
}

export const CostDocument: React.FC<CostDocumentProps> = ({ data, onUpdate, isLocked, notes, onNotesChange }) => {
    const items: CostItem[] = data.items || [{ id: '1', desc: '', category: 'Reisekosten', amount: '' }];

    const updateCostItem = (id: string, field: keyof CostItem, value: string) => {
        if (isLocked) return;
        const newItems = items.map(item => item.id === id ? { ...item, [field]: value } : item);
        onUpdate({ ...data, items: newItems });
    };

    const addCostItem = () => {
        if (isLocked) return;
        const newItems = [...items, { id: Date.now().toString(), desc: '', category: 'Sonstiges', amount: '' }];
        onUpdate({ ...data, items: newItems });
    };

    const removeCostItem = (id: string) => {
        if (isLocked) return;
        const newItems = items.filter(i => i.id !== id);
        onUpdate({ ...data, items: newItems });
    };

    const calculateTotal = () => {
        return items.reduce((sum, item) => {
            const val = parseFloat(item.amount.replace(',', '.').replace(/[^0-9.]/g, '')) || 0;
            return sum + val;
        }, 0).toFixed(2).replace('.', ',');
    };

    return (
        <div className="flex-1 flex flex-col font-sans">
            <h2 className="text-xl font-black uppercase border-b-2 border-black pb-2 mb-6">Kostenerfassung / Auslagen</h2>
            
            <table className="w-full text-sm border-collapse mb-6">
                <thead>
                    <tr className="bg-gray-100 border-b-2 border-black">
                        <th className="p-2 text-left w-12 border-r border-gray-300">Nr.</th>
                        <th className="p-2 text-left border-r border-gray-300">Bezeichnung / Position</th>
                        <th className="p-2 text-left w-32 border-r border-gray-300">Kategorie</th>
                        <th className="p-2 text-right w-24">Betrag (€)</th>
                        {!isLocked && <th className="p-2 w-8"></th>}
                    </tr>
                </thead>
                <tbody>
                    {items.map((item, idx) => (
                        <tr key={item.id} className="border-b border-gray-300">
                            <td className="p-2 text-center border-r border-gray-300 font-bold bg-gray-50">{idx + 1}</td>
                            <td className="p-2 border-r border-gray-300">
                                {isLocked ? (
                                    <span>{item.desc}</span>
                                ) : (
                                    <input 
                                        className="w-full border-none p-0 focus:ring-0 text-sm" 
                                        placeholder="Beschreibung..." 
                                        value={item.desc}
                                        onChange={e => updateCostItem(item.id, 'desc', e.target.value)}
                                    />
                                )}
                            </td>
                            <td className="p-2 border-r border-gray-300">
                                {isLocked ? (
                                    <span>{item.category}</span>
                                ) : (
                                    <select 
                                        className="w-full border-none p-0 focus:ring-0 text-xs bg-transparent cursor-pointer"
                                        value={item.category}
                                        onChange={e => updateCostItem(item.id, 'category', e.target.value)}
                                    >
                                        <option>Reisekosten</option>
                                        <option>Material</option>
                                        <option>Gebühren</option>
                                        <option>Sonstiges</option>
                                    </select>
                                )}
                            </td>
                            <td className="p-2 text-right">
                                {isLocked ? (
                                    <span className="font-mono">{item.amount}</span>
                                ) : (
                                    <input 
                                        className="w-full border-none p-0 focus:ring-0 text-sm text-right font-mono" 
                                        placeholder="0,00" 
                                        value={item.amount}
                                        onChange={e => updateCostItem(item.id, 'amount', e.target.value)}
                                    />
                                )}
                            </td>
                            {!isLocked && (
                                <td className="p-2 text-center">
                                    <button onClick={() => removeCostItem(item.id)} className="text-gray-400 hover:text-red-500">
                                        <span className="material-symbols-outlined text-sm">remove_circle</span>
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    {!isLocked && (
                        <tr>
                            <td colSpan={5} className="p-2">
                                <button onClick={addCostItem} className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline">
                                    <span className="material-symbols-outlined text-sm">add</span> POSITION HINZUFÜGEN
                                </button>
                            </td>
                        </tr>
                    )}
                    <tr className="bg-gray-100 border-t-2 border-black">
                        <td colSpan={3} className="p-2 text-right font-bold uppercase">Gesamtsumme</td>
                        <td className="p-2 text-right font-mono font-black text-base">{calculateTotal()} €</td>
                        {!isLocked && <td></td>}
                    </tr>
                </tfoot>
            </table>

            <div className="mt-8">
                <label className="block text-xs font-bold uppercase mb-2">Begründung / Anmerkungen</label>
                {isLocked ? (
                    <div className="p-2 border border-gray-200 rounded min-h-[50px] text-sm whitespace-pre-wrap">{notes}</div>
                ) : (
                    <textarea 
                        rows={6}
                        className="w-full border-2 border-gray-300 rounded p-2 text-sm resize-none"
                        value={notes}
                        onChange={e => onNotesChange(e.target.value)}
                        placeholder="Ergänzende Angaben zur Erstattung..."
                    />
                )}
            </div>

            <div className="mt-auto text-xs text-gray-500 pt-4 border-t border-gray-300">
                Hinweis: Belege sind separat beizufügen.
            </div>
        </div>
    );
};
