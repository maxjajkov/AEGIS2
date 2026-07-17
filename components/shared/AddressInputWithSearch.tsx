
import React, { useState } from 'react';
import { LocationSearchModal } from './LocationSearchModal';

interface AddressInputWithSearchProps {
    label: string;
    value: string;
    onSelect: (result: { street: string, houseNumber: string, zip: string, city: string }) => void;
    placeholder?: string;
    required?: boolean; // Just for visual *
}

export const AddressInputWithSearch: React.FC<AddressInputWithSearchProps> = ({ 
    label, 
    value, 
    onSelect, 
    placeholder = "Klicken zum Suchen...",
    required = false
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <div className="relative">
                <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {label} {required && <span className="text-red-500">*</span>}
                    </label>
                    <span className="text-[9px] font-bold bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded uppercase">Katalogpflicht</span>
                </div>
                <div className="relative">
                    <input 
                        onClick={() => setIsModalOpen(true)}
                        type="text" 
                        value={value} 
                        readOnly
                        className="w-full text-sm font-medium py-2 pl-3 pr-10 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer hover:bg-gray-100 transition-colors"
                        placeholder={placeholder}
                    />
                    <span className="material-symbols-outlined absolute right-3 top-2.5 text-gray-400 pointer-events-none">search</span>
                </div>
            </div>

            <LocationSearchModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSelect={(res) => {
                    // Fix: Map LocationResult which has optional fields to expected structure with empty defaults
                    onSelect({
                        street: res.street || '',
                        houseNumber: res.houseNumber || '',
                        zip: res.zip || '',
                        city: res.city || ''
                    });
                    setIsModalOpen(false);
                }}
                initialQuery={value}
            />
        </>
    );
};
