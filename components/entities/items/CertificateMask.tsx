
import React from 'react';
import { Item, Case, Location } from '../../../types';
import { LocationInputWithSearch } from '../../shared/LocationInputWithSearch';

interface CertificateMaskProps {
    item: Item;
    caseData: Case;
    onChange: (field: keyof Item, value: string) => void;
    onLocationUpdate: (locString: string, locationId?: string, newLocation?: Location) => void;
    onUpdateCase: (updatedCase: Case) => void;
    disabled?: boolean;
}

export const CertificateMask: React.FC<CertificateMaskProps> = ({ item, caseData, onChange, onLocationUpdate, onUpdateCase, disabled }) => {
    const isDrivingLicense = item.certType === 'Führerschein';

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 animate-in fade-in duration-300">
            <div className="col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Urkundenart</label>
                <select 
                    disabled={disabled}
                    value={item.certType || ''} 
                    onChange={(e) => onChange('certType', e.target.value)} 
                    className="w-full text-sm font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 disabled:bg-gray-100"
                >
                    <option value="">Wählen...</option>
                    <option value="Personalausweis">Personalausweis</option>
                    <option value="Reisepass">Reisepass</option>
                    <option value="Führerschein">Führerschein</option>
                    <option value="Fahrzeugschein (ZB I)">Fahrzeugschein (ZB I)</option>
                    <option value="Fahrzeugbrief (ZB II)">Fahrzeugbrief (ZB II)</option>
                    <option value="Sonstige Urkunde">Sonstige Urkunde</option>
                </select>
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Urkundennummer</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.certNumber || ''} 
                    onChange={(e) => onChange('certNumber', e.target.value)} 
                    className="w-full text-sm font-mono font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:bg-gray-100" 
                    placeholder="L82910..."
                />
            </div>

            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ausstellungsdatum</label>
                <input 
                    disabled={disabled}
                    type="date" 
                    value={item.issueDate || ''} 
                    onChange={(e) => onChange('issueDate', e.target.value)} 
                    className="w-full text-sm border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg p-2 disabled:bg-gray-100" 
                />
            </div>

            <div className="col-span-2 md:col-span-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ausstellende Behörde</label>
                <input 
                    disabled={disabled}
                    type="text" 
                    value={item.issuingAuthority || ''} 
                    onChange={(e) => onChange('issuingAuthority', e.target.value)} 
                    className="w-full text-sm border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg p-2 disabled:bg-gray-100" 
                    placeholder="z.B. Stadt Düsseldorf"
                />
            </div>

            {isDrivingLicense && (
                <div className="col-span-2 md:col-span-1 animate-in slide-in-from-top-1">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Fahrerlaubnisklassen</label>
                    <input 
                        disabled={disabled}
                        type="text" 
                        value={item.licenseClasses || ''} 
                        onChange={(e) => onChange('licenseClasses', e.target.value)} 
                        className="w-full text-sm font-bold border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg p-2 disabled:bg-gray-100" 
                        placeholder="z.B. AM, B, L"
                    />
                </div>
            )}

            <div className="col-span-2">
                <LocationInputWithSearch 
                    disabled={disabled}
                    label="Fundort / Aufbewahrung"
                    value={item.location || ''}
                    onUpdateEntity={onLocationUpdate}
                    caseData={caseData}
                    onUpdateCase={onUpdateCase}
                />
            </div>
        </div>
    );
};
