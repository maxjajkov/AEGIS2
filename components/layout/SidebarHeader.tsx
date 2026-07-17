
import React from 'react';
import { CaseView } from '../../types';

interface SidebarHeaderProps {
    onNavigate: (view: CaseView) => void;
    isBaseActive: boolean;
    viewMode: 'OBJECTS' | 'RELATIONS';
    onToggleViewMode: () => void;
    filterText: string;
    onFilterChange: (text: string) => void;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({ 
    onNavigate, 
    isBaseActive, 
    viewMode, 
    onToggleViewMode, 
    filterText, 
    onFilterChange 
}) => {
    return (
        <div className="p-4 flex flex-col gap-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <input 
                        className="w-full text-xs py-2 pl-8 pr-3 bg-gray-100 border-none rounded-md dark:bg-gray-800 dark:text-white" 
                        placeholder={viewMode === 'OBJECTS' ? "Elemente filtern..." : "Beziehungen filtern..."}
                        type="text" 
                        value={filterText}
                        onChange={(e) => onFilterChange(e.target.value)}
                    />
                    <span className="material-symbols-outlined absolute left-2 top-1.5 text-gray-400 text-lg">filter_alt</span>
                </div>
                
                <button 
                    onClick={onToggleViewMode}
                    className={`size-8 flex items-center justify-center rounded-md transition-colors ${
                        viewMode === 'RELATIONS' 
                        ? 'bg-primary text-white shadow-sm' 
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-primary'
                    }`}
                    title={viewMode === 'RELATIONS' ? "Zurück zur Listenansicht" : "Beziehungsansicht aktivieren"}
                >
                    <span className="material-symbols-outlined text-lg">
                        {viewMode === 'RELATIONS' ? 'account_tree' : 'account_tree'}
                    </span>
                </button>
            </div>

            <div 
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer shadow-sm transition-colors ${isBaseActive ? 'bg-primary text-white' : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-100 dark:border-gray-800'}`}
                onClick={() => onNavigate({ type: 'base' })}
            >
                <span className="material-symbols-outlined text-xl font-bold">folder_open</span>
                <p className="text-sm font-bold tracking-tight">Vorgangs-Grunddaten</p>
            </div>
        </div>
    );
};
