
import React from 'react';
import { Item, Case, Location } from '../../../types';
import { LocationInputWithSearch } from '../../shared/LocationInputWithSearch';

interface GeneralItemMaskProps {
    item: Item;
    caseData: Case;
    onChange: (field: keyof Item, value: string) => void;
    onLocationUpdate: (locString: string, locationId?: string, newLocation?: Location) => void;
    onUpdateCase: (updatedCase: Case) => void;
    disabled?: boolean;
}

export const GeneralItemMask: React.FC<GeneralItemMaskProps> = ({ item, caseData, onChange, onLocationUpdate, onUpdateCase, disabled }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 animate-in fade-in duration-300">
            <div className="col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Gegenstandsart</label>
                <select 
                    disabled={disabled}
                    value={item.itemType || ''} 
                    onChange={(e) => onChange('itemType', e.target.value)} 
                    className="w-full text-sm font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 disabled:bg-gray-100"
                >
                    <option value="">Wählen...</option>
                    <option value="Werkzeug">Werkzeug</option>
                    <option value="Schmuck">Schmuck / Wertsache</option>
                    <option value="Elektrisches Gerät">Elektrisches Gerät</option>
                    <option value="Kleidung">Kleidung</option>
                    <option value="Waffe">Waffe</option>
                    <option value="Sonstiges">Sonstiges</option>
                </select>
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Hersteller</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.manufacturer || ''} 
                    onChange={(e) => onChange('manufacturer', e.target.value)} 
                    className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:bg-gray-100" 
                    placeholder="z.B. Apple, Hilti, Bosch"
                />
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Genaue Bezeichnung</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    // Hinweis: In diesem Modus ist 'name' editierbar, da es als Bezeichnung fungiert
                    value={item.name} 
                    onChange={(e) => onChange('name', e.target.value)} 
                    className="w-full text-sm font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:bg-gray-100" 
                    placeholder="z.B. iPhone 15 Pro, schwarz"
                />
            </div>

            <div className="col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Seriennummer / Individualnummer</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.serialNumber || ''} 
                    onChange={(e) => onChange('serialNumber', e.target.value)} 
                    className="w-full text-sm font-mono font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg uppercase disabled:bg-gray-100" 
                    placeholder="IMEI, SN, etc."
                />
            </div>

            <div className="col-span-2">
                <LocationInputWithSearch 
                    disabled={disabled}
                    label="Fundort / Sicherstellungsort"
                    value={item.location || ''}
                    onUpdateEntity={onLocationUpdate}
                    caseData={caseData}
                    onUpdateCase={onUpdateCase}
                />
            </div>
        </div>
    );
};
