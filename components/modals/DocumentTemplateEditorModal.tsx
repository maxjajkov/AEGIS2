
import React, { useState } from 'react';
import { DocumentTemplate, TemplateBlock } from '../../types';

interface DocumentTemplateEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (template: DocumentTemplate) => void;
}

export const DocumentTemplateEditorModal: React.FC<DocumentTemplateEditorModalProps> = ({ isOpen, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [blocks, setBlocks] = useState<TemplateBlock[]>([]);

    if (!isOpen) return null;

    const addBlock = (type: 'TEXT' | 'INPUT') => {
        const newBlock: TemplateBlock = {
            id: Date.now().toString(),
            type,
            content: type === 'TEXT' ? 'Neuer Textbaustein...' : 'Bezeichnung des Feldes'
        };
        setBlocks([...blocks, newBlock]);
    };

    const updateBlock = (id: string, content: string) => {
        setBlocks(blocks.map(b => b.id === id ? { ...b, content } : b));
    };

    const removeBlock = (id: string) => {
        setBlocks(blocks.filter(b => b.id !== id));
    };

    const handleSave = () => {
        if (!name) {
            alert('Bitte geben Sie einen Namen an.');
            return;
        }
        const newTemplate: DocumentTemplate = {
            id: `custom-${Date.now()}`,
            name,
            description,
            type: 'CUSTOM',
            icon: 'edit_document',
            blocks
        };
        onSave(newTemplate);
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-5xl border border-gray-200 dark:border-gray-700 flex flex-col h-[85vh]">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                            <span className="material-symbols-outlined text-xl">design_services</span>
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Vorlagen-Editor</h2>
                            <p className="text-xs text-gray-500">Erstellen Sie ein neues Dokumenten-Layout.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="material-symbols-outlined text-gray-400 hover:text-gray-600">close</button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Settings Sidebar */}
                    <div className="w-80 border-r border-gray-200 dark:border-gray-800 p-6 overflow-y-auto bg-gray-50/50">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Vorlagen-Name</label>
                                <input type="text" className="w-full border rounded-lg p-2 text-sm" value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Vernehmungsprotokoll" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Beschreibung</label>
                                <textarea className="w-full border rounded-lg p-2 text-sm h-20" value={description} onChange={e => setDescription(e.target.value)} placeholder="Wofür ist diese Vorlage?" />
                            </div>
                            
                            <hr className="border-gray-200" />
                            
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bausteine hinzufügen</h3>
                            <div className="grid grid-cols-1 gap-2">
                                <button onClick={() => addBlock('TEXT')} className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:border-indigo-400 hover:shadow-sm transition-all text-left group">
                                    <span className="material-symbols-outlined text-gray-400 group-hover:text-indigo-500">notes</span>
                                    <div>
                                        <span className="block text-sm font-bold text-gray-700">Text-Block</span>
                                        <span className="text-[10px] text-gray-500">Fester Text (z.B. Belehrung)</span>
                                    </div>
                                </button>
                                <button onClick={() => addBlock('INPUT')} className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:border-indigo-400 hover:shadow-sm transition-all text-left group">
                                    <span className="material-symbols-outlined text-gray-400 group-hover:text-indigo-500">input</span>
                                    <div>
                                        <span className="block text-sm font-bold text-gray-700">Eingabefeld</span>
                                        <span className="text-[10px] text-gray-500">Variable (z.B. Name)</span>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Preview / Builder Area */}
                    <div className="flex-1 bg-gray-100 dark:bg-black/20 p-8 overflow-y-auto custom-scrollbar flex justify-center">
                        <div className="w-[210mm] min-h-[297mm] bg-white shadow-xl p-[20mm] flex flex-col gap-4 font-serif text-black relative">
                            {blocks.length === 0 && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 pointer-events-none">
                                    <span className="material-symbols-outlined text-6xl mb-4">drag_click</span>
                                    <p className="text-sm">Fügen Sie Bausteine aus der linken Leiste hinzu.</p>
                                </div>
                            )}

                            {blocks.map((block, index) => (
                                <div key={block.id} className="relative group border border-transparent hover:border-indigo-300 hover:bg-indigo-50/10 p-2 rounded transition-colors">
                                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white border rounded shadow-sm">
                                        <button onClick={() => removeBlock(block.id)} className="p-1 text-red-500 hover:bg-red-50"><span className="material-symbols-outlined text-sm">delete</span></button>
                                    </div>
                                    
                                    {block.type === 'TEXT' ? (
                                        <textarea 
                                            className="w-full bg-transparent border-none resize-none p-0 focus:ring-0 text-sm leading-relaxed" 
                                            value={block.content} 
                                            onChange={e => updateBlock(block.id, e.target.value)} 
                                            rows={block.content.split('\n').length + 1}
                                        />
                                    ) : (
                                        <div className="font-sans">
                                            <label className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest block mb-1">Feld-Beschriftung</label>
                                            <input 
                                                type="text" 
                                                className="w-full border-b border-indigo-300 bg-transparent text-sm font-bold focus:outline-none" 
                                                value={block.content}
                                                onChange={e => updateBlock(block.id, e.target.value)}
                                            />
                                            <div className="mt-1 h-8 bg-gray-100 border-b border-gray-400"></div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700">ABBRECHEN</button>
                    <button onClick={handleSave} className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow-md hover:bg-indigo-700 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">save</span>
                        VORLAGE SPEICHERN
                    </button>
                </div>
            </div>
        </div>
    );
};
