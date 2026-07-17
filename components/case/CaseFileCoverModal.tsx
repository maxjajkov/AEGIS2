
import React, { useState, useEffect } from 'react';
import { CaseFileSection } from '../../types';

interface CaseFileCoverModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (title: string, subtitle: string, description: string) => void;
    section: CaseFileSection | null;
}

export const CaseFileCoverModal: React.FC<CaseFileCoverModalProps> = ({ isOpen, onClose, onSave, section }) => {
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        if (isOpen && section) {
            setTitle(section.title);
            // Try parse content
            try {
                const data = JSON.parse(section.content || '{}');
                setSubtitle(data.subtitle || '');
                setDescription(data.description || '');
                if (data.title) setTitle(data.title);
            } catch (e) {
                setDescription(section.content || '');
            }
        }
    }, [isOpen, section]);

    const handleSave = () => {
        onSave(title, subtitle, description);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Deckblatt bearbeiten</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-outlined">close</span></button>
                </div>
                
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Haupttitel</label>
                        <input 
                            autoFocus
                            type="text" 
                            className="w-full text-base font-bold border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="z.B. ERMITTLUNGSAKTE"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Untertitel / Zusatz</label>
                        <input 
                            type="text" 
                            className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            value={subtitle}
                            onChange={e => setSubtitle(e.target.value)}
                            placeholder="z.B. Band I - Hauptverfahren"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Freitext / Bemerkung</label>
                        <textarea 
                            rows={4}
                            className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Zusätzliche Hinweise für das Deckblatt..."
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
