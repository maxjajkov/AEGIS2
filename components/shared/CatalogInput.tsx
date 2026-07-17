
import React, { useState, useRef, useEffect } from 'react';

interface CatalogInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    catalog: string[];
    placeholder?: string;
    required?: boolean;
    // Add disabled prop
    disabled?: boolean;
}

export const CatalogInput: React.FC<CatalogInputProps> = ({ 
    label, 
    value, 
    onChange, 
    catalog, 
    placeholder = "Eingabe oder Katalog...",
    required = false,
    // Destructure disabled
    disabled = false
}) => {
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalSearch, setModalSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const filteredSuggestions = catalog.filter(item => 
        item.toLowerCase().includes(value.toLowerCase())
    );

    const isValid = !value || catalog.includes(value);

    // Click outside to close inline suggestions
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (disabled) return;
        if (e.key === 'Tab' && showSuggestions && filteredSuggestions.length > 0 && value.length > 0) {
            e.preventDefault();
            onChange(filteredSuggestions[0]);
            setShowSuggestions(false);
        }
    };

    const handleSelect = (item: string) => {
        onChange(item);
        setShowSuggestions(false);
        setIsModalOpen(false);
    };

    return (
        <div className="relative" ref={containerRef}>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <div className="relative flex">
                <input 
                    type="text" 
                    value={value} 
                    onChange={(e) => {
                        if (!disabled) {
                            onChange(e.target.value);
                            setShowSuggestions(true);
                        }
                    }}
                    onFocus={() => !disabled && setShowSuggestions(true)}
                    onKeyDown={handleKeyDown}
                    // Apply disabled to input
                    disabled={disabled}
                    className={`w-full text-sm font-medium py-2 pl-3 pr-10 bg-white dark:bg-gray-800 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isValid && value ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : 'border-gray-200 dark:border-gray-700 focus:border-primary'} ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}
                    placeholder={placeholder}
                    autoComplete="off"
                />
                <button 
                    tabIndex={-1}
                    // Apply disabled check to button click
                    onClick={() => { if (!disabled) { setIsModalOpen(true); setModalSearch(''); setShowSuggestions(false); } }}
                    // Apply disabled to button
                    disabled={disabled}
                    className={`absolute right-2 top-1.5 p-1 text-gray-400 hover:text-primary transition-colors rounded hover:bg-gray-100 dark:hover:bg-gray-700 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title="Großen Katalog öffnen"
                >
                    <span className="material-symbols-outlined text-lg">menu_book</span>
                </button>
            </div>
            {!isValid && value && (
                <p className="text-[10px] text-red-500 mt-1 font-bold">Wert muss aus dem Katalog stammen.</p>
            )}
            
            {/* Inline Suggestions Dropdown */}
            {showSuggestions && value.length > 0 && !disabled && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-40 max-h-48 overflow-y-auto custom-scrollbar">
                    {filteredSuggestions.length > 0 ? filteredSuggestions.map((item, idx) => (
                        <div 
                            key={item}
                            onClick={() => handleSelect(item)}
                            className={`px-3 py-2 text-sm cursor-pointer border-b border-gray-50 dark:border-gray-800 last:border-0 ${idx === 0 ? 'bg-primary/5 text-primary font-bold' : 'hover:bg-primary/5 hover:text-primary'}`}
                        >
                            {item}
                            {idx === 0 && <span className="float-right text-[9px] text-gray-400 uppercase tracking-wide mt-0.5">Tab ↹</span>}
                        </div>
                    )) : (
                        <div className="px-3 py-2 text-xs text-gray-400 italic">Keine Vorschläge</div>
                    )}
                </div>
            )}

            {/* Full Catalog Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                    <span className="material-symbols-outlined">menu_book</span>
                                </div>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                    Katalog: {label}
                                </h2>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="material-symbols-outlined text-gray-400 hover:text-gray-600 text-xl">close</button>
                        </div>
                        <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                            <div className="relative">
                                <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400">search</span>
                                <input 
                                    autoFocus
                                    type="text" 
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                    placeholder="Suchen..."
                                    value={modalSearch}
                                    onChange={(e) => setModalSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                            {catalog.filter(item => item.toLowerCase().includes(modalSearch.toLowerCase())).length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <span className="material-symbols-outlined text-4xl mb-2 text-gray-300">search_off</span>
                                    <p>Keine Einträge gefunden.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-1">
                                    {catalog
                                        .filter(item => item.toLowerCase().includes(modalSearch.toLowerCase()))
                                        .map(item => (
                                        <button 
                                            key={item}
                                            onClick={() => handleSelect(item)}
                                            className="text-left px-4 py-3 rounded-lg hover:bg-primary/5 hover:text-primary transition-colors flex items-center justify-between group"
                                        >
                                            <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary">{item}</span>
                                            <span className="material-symbols-outlined text-gray-300 group-hover:text-primary text-lg opacity-0 group-hover:opacity-100 transition-opacity">check</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
