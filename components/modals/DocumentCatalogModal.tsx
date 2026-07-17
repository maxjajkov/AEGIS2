
import React, { useState, useEffect } from 'react';
import { getTemplates, addTemplate } from '../../data/documentTemplates';
import { DocumentTemplate } from '../../types';
import { DocumentTemplateEditorModal } from './DocumentTemplateEditorModal';

interface DocumentCatalogModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (template: DocumentTemplate) => void;
}

export const DocumentCatalogModal: React.FC<DocumentCatalogModalProps> = ({ isOpen, onClose, onSelect }) => {
    const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditorOpen, setIsEditorOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setTemplates(getTemplates());
        }
    }, [isOpen]);

    const handleCreateTemplate = (newTemplate: DocumentTemplate) => {
        addTemplate(newTemplate);
        setTemplates(getTemplates());
        setIsEditorOpen(false);
    };

    const filteredTemplates = templates.filter(t => 
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            {/* Main Catalog Modal */}
            {!isEditorOpen && (
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[80vh] overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                        <div className="flex items-center gap-4">
                            <div className="size-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                                <span className="material-symbols-outlined text-3xl">library_books</span>
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Dokument erstellen</h2>
                                <p className="text-sm text-gray-500 font-medium">Wählen Sie eine Vorlage aus dem Katalog.</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-gray-400 transition-colors">
                            <span className="material-symbols-outlined text-2xl">close</span>
                        </button>
                    </div>

                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex gap-4">
                        <div className="relative flex-1">
                            <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400">search</span>
                            <input 
                                autoFocus
                                type="text" 
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                                placeholder="Vorlage suchen..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button 
                            onClick={() => setIsEditorOpen(true)}
                            className="px-5 py-2.5 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-500 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all text-xs font-bold uppercase tracking-wide flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-lg">add</span>
                            Eigene Vorlage
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-gray-50/30 dark:bg-black/10">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredTemplates.map(template => (
                                <button 
                                    key={template.id}
                                    onClick={() => onSelect(template)}
                                    className="flex flex-col text-left bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-blue-400 dark:hover:border-blue-500 hover:-translate-y-1 transition-all group"
                                >
                                    <div className={`size-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                                        template.type === 'FREE' ? 'bg-blue-50 text-blue-600' : 
                                        template.type === 'COSTS' ? 'bg-green-50 text-green-600' : 
                                        'bg-purple-50 text-purple-600'
                                    }`}>
                                        <span className="material-symbols-outlined text-3xl">{template.icon || 'description'}</span>
                                    </div>
                                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors">{template.name}</h3>
                                    <p className="text-xs text-gray-500 line-clamp-2">{template.description}</p>
                                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 w-full flex justify-between items-center">
                                        <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                                            {template.type === 'FREE' ? 'Standard' : template.type === 'COSTS' ? 'Tabelle' : 'Formular'}
                                        </span>
                                        <span className="material-symbols-outlined text-gray-300 group-hover:text-blue-500">arrow_forward</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Template Editor Modal (Nested) */}
            <DocumentTemplateEditorModal 
                isOpen={isEditorOpen} 
                onClose={() => setIsEditorOpen(false)} 
                onSave={handleCreateTemplate}
            />
        </div>
    );
};
