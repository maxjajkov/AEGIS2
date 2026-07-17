
import React, { useState } from 'react';
import { LocationSearchModal } from './LocationSearchModal';
import { Location, Case } from '../../types';

interface LocationInputWithSearchProps {
    label: string;
    value: string;
    // Updated signature: accepts newLocation object
    onUpdateEntity: (addressString: string, locationId?: string, newLocation?: Location) => void;
    caseData: Case;
    onUpdateCase: (updatedCase: Case) => void;
    placeholder?: string;
    required?: boolean;
    // Add disabled prop
    disabled?: boolean;
}

export const LocationInputWithSearch: React.FC<LocationInputWithSearchProps> = ({ 
    label, 
    value, 
    onUpdateEntity, 
    caseData,
    onUpdateCase,
    placeholder = "Ort auswählen...",
    required = false,
    // Destructure disabled
    disabled = false
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleLocationSelect = (locResult: any) => {
        const newLocationId = Date.now().toString();
        
        const locName = locResult.name || locResult.displayName || 'Unbenannte Örtlichkeit';

        const newLocation: Location = {
            id: newLocationId,
            name: locName,
            captureMode: locResult.captureMode || 'address',
            description: `Erstellt für Feld: ${label}`,
            ...locResult 
        };

        // Pass the new location up to the parent to handle the atomic update (Case + Entity Link)
        onUpdateEntity(locName, newLocationId, newLocation);
        
        setIsModalOpen(false);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        try {
            const dataStr = e.dataTransfer.getData('application/polizei-app');
            if (!dataStr) return;
            const data = JSON.parse(dataStr);
            
            if (data && data.type === 'location') {
                const loc = caseData.locations?.find(l => l.id === data.id);
                if (loc) {
                    onUpdateEntity(loc.name || '', loc.id);
                }
            }
        } catch (err) {
            console.error("Invalid drag data in LocationInput", err);
        }
    };

    // Determine icon based on currently active/displayed location
    const currentLoc = caseData.locations?.find(l => l.name === value);
    let displayIcon = 'search';
    if (currentLoc?.captureMode === 'coordinate') displayIcon = 'explore';
    if (currentLoc?.captureMode === 'network') displayIcon = 'add_road';
    if (currentLoc?.captureMode === 'internet') displayIcon = 'language';
    if (currentLoc?.captureMode === 'address') displayIcon = 'home';

    return (
        <>
            <div className="relative group">
                <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {label} {required && <span className="text-red-500">*</span>}
                    </label>
                    {isDragOver && !disabled && (
                        <span className="text-[9px] font-black text-primary animate-pulse uppercase tracking-widest">
                            Hier ablegen
                        </span>
                    )}
                </div>
                <div 
                    className={`relative transition-all duration-200 ${
                        isDragOver && !disabled 
                        ? 'scale-[1.02] ring-2 ring-primary ring-offset-2 rounded-lg' 
                        : ''
                    } ${disabled ? 'opacity-50' : ''}`}
                    // Disable drag handlers if disabled
                    onDragOver={disabled ? undefined : handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={disabled ? undefined : handleDrop}
                >
                    <input 
                        // Disable modal open if disabled
                        onClick={() => !disabled && setIsModalOpen(true)}
                        type="text" 
                        value={value} 
                        readOnly
                        // Apply disabled to input
                        disabled={disabled}
                        className={`w-full text-sm font-medium py-2.5 pl-3 pr-10 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                            isDragOver && !disabled ? 'bg-primary/5 dark:bg-primary/10 border-primary' : ''
                        } ${disabled ? 'cursor-not-allowed' : ''}`}
                        placeholder={placeholder}
                    />
                    <span className={`material-symbols-outlined absolute right-3 top-2.5 text-gray-400 pointer-events-none text-lg transition-colors ${isDragOver && !disabled ? 'text-primary' : ''}`}>
                        {displayIcon}
                    </span>
                </div>
            </div>

            <LocationSearchModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSelect={handleLocationSelect}
                initialQuery={value}
            />
        </>
    );
};
