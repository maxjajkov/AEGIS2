
import React, { useState, useEffect } from 'react';
import { CaseFileSection } from '../../types';

interface CaseFileNoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (title: string, body: string) => void;
    section: CaseFileSection | null;
}

export const CaseFileNoteModal: React.FC<CaseFileNoteModalProps> = ({ isOpen, onClose, onSave, section }) => {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');

    useEffect(() => {
        if (isOpen) {
            if (section) {
                // Try parse content if it's JSON, otherwise treat as raw body
                try {
                    const data = JSON.parse(section.content || '{}');
                    setTitle(data.title || section.title);
                    setBody(data.body || '');
                } catch (e) {
                    setTitle(section.title);
                    setBody(section.content || '');
                }
            } else {
                setTitle('Vermerk');
                setBody('');
            }
        }
    }, [isOpen, section]);

    const handleSave = () => {
        onSave(title, body);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 h-[80vh]">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-gray-500">sticky_note_2</span>
                        Vermerk bearbeiten
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-outlined">close</span></button>
                </div>
                
                <div className="p-6 flex-1 flex flex-col gap-4 overflow-hidden">
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Betreff / Titel</label>
                        <input 
                            autoFocus
                            type="text" 
                            className="w-full text-base font-bold border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="z.B. Vermerk zur Spurensicherung"
                        />
                    </div>
                    <div className="flex-1 flex flex-col min-h-0">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Inhalt</label>
                        <textarea 
                            className="flex-1 w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none leading-relaxed"
                            value={body}
                            onChange={e => setBody(e.target.value)}
                            placeholder="Schreiben Sie hier Ihren Vermerk..."
                        />
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-gray-50/50 dark:bg-gray-900">
                    <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors">ABBRECHEN</button>
                    <button onClick={handleSave} className="px-6 py-2 bg-primary text-white rounded-lg text-xs font-bold shadow-md hover:bg-primary/90 transition-all flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">save</span> SPEICHERN
                    </button>
                </div>
            </div>
        </div>
    );
};
