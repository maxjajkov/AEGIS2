
import React from 'react';
import { Item, Case, Location } from '../../../types';
import { LocationInputWithSearch } from '../../shared/LocationInputWithSearch';

interface VehicleMaskProps {
    item: Item;
    caseData: Case;
    onChange: (field: keyof Item, value: string) => void;
    onLocationUpdate: (locString: string, locationId?: string, newLocation?: Location) => void;
    onUpdateCase: (updatedCase: Case) => void;
    disabled?: boolean;
}

export const VehicleMask: React.FC<VehicleMaskProps> = ({ item, caseData, onChange, onLocationUpdate, onUpdateCase, disabled }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 animate-in fade-in duration-300">
            <div className="col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Fahrzeugart</label>
                <select 
                    disabled={disabled}
                    value={item.vehicleType || ''} 
                    onChange={(e) => onChange('vehicleType', e.target.value)} 
                    className="w-full text-sm font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 disabled:bg-gray-100"
                >
                    <option value="">Wählen...</option>
                    <option value="PKW">PKW</option>
                    <option value="LKW">LKW</option>
                    <option value="Kraftrad">Kraftrad</option>
                    <option value="Fahrrad">Fahrrad</option>
                    <option value="E-Scooter">E-Scooter</option>
                    <option value="Anhänger">Anhänger</option>
                </select>
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Marke</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.brand || ''} 
                    onChange={(e) => onChange('brand', e.target.value)} 
                    className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:bg-gray-100" 
                    placeholder="z.B. Volkswagen"
                />
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Modell</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.model || ''} 
                    onChange={(e) => onChange('model', e.target.value)} 
                    className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:bg-gray-100" 
                    placeholder="z.B. Golf VII"
                />
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Amtliches Kennzeichen</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.plate || ''} 
                    onChange={(e) => onChange('plate', e.target.value)} 
                    className="w-full text-sm font-mono font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg uppercase disabled:bg-gray-100" 
                    placeholder="D-XY 123"
                />
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Fahrzeug-Identifizierungsnummer (VIN)</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.vin || ''} 
                    onChange={(e) => onChange('vin', e.target.value)} 
                    className="w-full text-sm font-mono font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg uppercase disabled:bg-gray-100" 
                    placeholder="WBA..."
                />
            </div>

            <div className="col-span-2">
                <LocationInputWithSearch 
                    disabled={disabled}
                    label="Fundort / Standort"
                    value={item.location || ''}
                    onUpdateEntity={onLocationUpdate}
                    caseData={caseData}
                    onUpdateCase={onUpdateCase}
                />
            </div>
        </div>
    );
};
