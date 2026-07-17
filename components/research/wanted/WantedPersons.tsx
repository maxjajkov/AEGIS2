
import React from 'react';

interface WantedPerson {
    id: string;
    name: string;
    dob: string;
    reason: string;
    risk: string;
    image: string;
    flags: string[];
    date: string;
}

interface WantedPersonsProps {
    persons: WantedPerson[];
    onCreate: () => void;
}

export const WantedPersons: React.FC<WantedPersonsProps> = ({ persons, onCreate }) => {
    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-3xl text-slate-400">group_add</span>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-widest">Personenfahndung</h3>
                </div>
                <div className="flex gap-3">
                     <div className="relative">
                        <span className="material-symbols-outlined absolute left-3 top-2 text-slate-400">search</span>
                        <input type="text" placeholder="Name, Delikt..." className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 w-64" />
                     </div>
                     <button 
                        onClick={onCreate}
                        className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow-md shadow-red-600/20 transition-all flex items-center gap-2"
                     >
                         <span className="material-symbols-outlined text-base">add</span>
                         NEUE FAHNDUNG
                     </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {persons.map(p => (
                    <div key={p.id} className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col group hover:shadow-lg transition-all duration-300">
                        {/* Header Stripe */}
                        <div className={`h-2 w-full ${
                            p.risk === 'CRITICAL' ? 'bg-red-600' :
                            p.risk === 'HIGH' ? 'bg-orange-500' :
                            'bg-blue-600'
                        }`}></div>

                        <div className="p-5 flex gap-4">
                            <div className="relative shrink-0">
                                <img src={p.image} alt={p.name} className="size-24 rounded object-cover shadow-sm bg-slate-100" />
                                {p.risk === 'CRITICAL' && (
                                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-sm border border-white">GEFÄHRLICH</span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <h4 className="text-lg font-black text-slate-900 leading-tight mb-1 truncate" title={p.name}>{p.name}</h4>
                                <div className="text-xs text-slate-500 font-medium mb-3">Geb: {p.dob}</div>
                                
                                <span className={`inline-block text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide border w-fit ${
                                    p.risk === 'CRITICAL' || p.risk === 'HIGH' 
                                    ? 'bg-red-50 text-red-700 border-red-200' 
                                    : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}>
                                    {p.reason}
                                </span>
                            </div>
                        </div>

                        {/* Flags Section */}
                        {(p.flags.length > 0) && (
                            <div className="px-5 pb-4 flex flex-wrap gap-2">
                                {p.flags.map(f => (
                                    <span key={f} className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded border border-slate-200 flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[12px] text-red-500">warning</span> {f}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="mt-auto border-t border-slate-100 bg-slate-50 p-3 flex justify-between items-center">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                AZ: 24-{p.id}992
                            </div>
                            <button className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1">
                                AKTE ÖFFNEN <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
