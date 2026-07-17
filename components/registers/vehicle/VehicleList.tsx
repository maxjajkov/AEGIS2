
import React, { useState } from 'react';
import { Vehicle } from './Vehicles';

interface Props {
    vehicles: Vehicle[]; // Only available vehicles passed here
    onSelect: (id: string) => void;
    onAddExternal: (suffix: string) => void;
    selectedId: string | null;
}

export const VehicleList: React.FC<Props> = ({ vehicles, onSelect, onAddExternal, selectedId }) => {
    const [extSuffix, setExtSuffix] = useState('');

    const handleExternalSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (extSuffix.length === 4 && /^\d{4}$/.test(extSuffix)) {
            onAddExternal(extSuffix);
            setExtSuffix('');
        }
    };

    return (
        <div className="w-[300px] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-20 shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
            {/* Header / External Input */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">garage_home</span>
                    Bestand (Verfügbar)
                </h3>
                
                {/* NRW 4- Input */}
                <form onSubmit={handleExternalSubmit} className="bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex items-center">
                    <div className="pl-3 pr-2 py-1.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-black text-gray-500 select-none">
                        NRW 4-
                    </div>
                    <input 
                        type="text" 
                        maxLength={4}
                        placeholder="1234"
                        value={extSuffix}
                        onChange={(e) => setExtSuffix(e.target.value.replace(/[^0-9]/g, ''))}
                        className="flex-1 w-full bg-transparent border-none text-sm font-mono font-bold focus:ring-0 p-1 tracking-widest text-center"
                    />
                    <button 
                        type="submit"
                        disabled={extSuffix.length !== 4}
                        className="p-1.5 text-gray-400 hover:text-primary disabled:opacity-30 transition-colors"
                    >
                        <span className="material-symbols-outlined text-lg">add_circle</span>
                    </button>
                </form>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 grid grid-cols-2 gap-3 content-start">
                {vehicles.length === 0 ? (
                    <div className="col-span-2 py-10 text-center text-gray-400 italic text-xs">
                        Keine Fahrzeuge im Hof.
                    </div>
                ) : (
                    vehicles.map(v => (
                        <div 
                            key={v.id} 
                            onClick={() => onSelect(v.id)} 
                            className={`rounded-xl border-2 p-3 cursor-pointer relative flex flex-col justify-between group transition-all duration-200 ${
                                selectedId === v.id 
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20 ring-2 ring-green-500/20' 
                                : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800 hover:border-green-300 dark:hover:border-green-700 hover:shadow-md'
                            }`}
                        >
                            {v.isExternal && <span className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-[9px] font-black px-1.5 py-0.5 rounded-bl-lg">EXT</span>}
                            
                            <div className="text-center mb-2">
                                <span className="block text-[9px] font-bold text-gray-400 uppercase truncate mb-0.5">{v.name}</span>
                                <span className="font-mono font-black text-sm text-gray-800 dark:text-gray-200 tracking-tight">{v.plateNumber}</span>
                            </div>
                            
                            <div className="flex justify-center mb-2 relative">
                                <span className={`material-symbols-outlined text-4xl transition-transform group-hover:scale-110 ${selectedId === v.id ? 'text-green-600' : 'text-gray-300 group-hover:text-green-500'}`}>
                                    directions_car
                                </span>
                            </div>

                            <div className="text-center border-t border-gray-100 dark:border-gray-700 pt-2">
                                <div className="text-[10px] font-bold text-gray-900 dark:text-white truncate">{v.type}</div>
                                
                                {/* Fuel Bar */}
                                <div className="mt-2 w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full ${v.fuelLevel < 20 ? 'bg-red-500' : 'bg-green-500'}`} 
                                        style={{ width: `${v.fuelLevel}%` }}
                                    ></div>
                                </div>
                                <div className="text-[9px] text-gray-400 mt-0.5 flex justify-between">
                                    <span>{v.fuelType.charAt(0)}</span>
                                    <span>{v.fuelLevel}%</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
