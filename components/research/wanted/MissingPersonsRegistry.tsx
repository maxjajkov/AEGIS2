
import React from 'react';

const MISSING = [
    { id: 'm1', type: 'VERMISST', name: 'Weber, Lisa (15)', since: '14.04.2024', loc: 'Düsseldorf Hbf', desc: 'Abgängig aus Jugendeinrichtung. Suizidgefahr kann nicht ausgeschlossen werden.', image: 'https://ui-avatars.com/api/?name=Lisa+Weber&background=8b5cf6&color=fff' },
    { id: 'm2', type: 'VERMISST', name: 'Müller, Herbert (82)', since: 'Heute, 08:00', loc: 'Altenheim Nord', desc: 'Dement, orientierungslos. Bekleidet mit Schlafanzug.', image: 'https://ui-avatars.com/api/?name=Herbert+Muller&background=gray&color=fff' },
    { id: 'u1', type: 'UNBEKANNT', name: 'Unbekannter Toter (M)', since: 'Gestern', loc: 'Rheinufer km 740', desc: 'Ca. 40 Jahre, markantes Tattoo am Unterarm "Freiheit".', image: null },
];

export const MissingPersonsRegistry: React.FC = () => {
    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-3xl text-slate-400">person_alert</span>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-widest">Vermisste & Unbekannte Tote</h3>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
                {MISSING.map(m => (
                    <div key={m.id} className="relative bg-white border border-slate-200 rounded-lg overflow-hidden flex hover:shadow-lg transition-all group">
                        
                        {/* Side Stripe Pattern */}
                        <div className={`w-3 ${m.type === 'VERMISST' ? 'bg-amber-400' : 'bg-slate-600'} flex flex-col items-center justify-start pt-2 gap-1`}>
                            {/* Striped pattern via simple elements */}
                            {[...Array(20)].map((_, i) => <div key={i} className="w-full h-0.5 bg-white/20"></div>)}
                        </div>

                        <div className="p-5 flex-1">
                            <div className="flex justify-between items-start mb-4">
                                <span className={`text-[10px] font-black px-2 py-1 rounded uppercase tracking-wider ${
                                    m.type === 'VERMISST' 
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                                }`}>
                                    {m.type === 'VERMISST' ? 'Vermisst' : 'Unbekannter Toter'}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">AZ: {m.id}</span>
                            </div>
                            
                            <div className="flex gap-5 mb-5">
                                {m.image ? (
                                    <img src={m.image} className="size-20 rounded object-cover border border-slate-100 shadow-sm" alt="Person" />
                                ) : (
                                    <div className="size-20 rounded bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100">
                                        <span className="material-symbols-outlined text-3xl">person_off</span>
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-slate-900 text-xl leading-tight mb-2 truncate">{m.name}</h3>
                                    <div className="space-y-1.5">
                                        <p className="text-xs text-slate-600 flex items-center gap-2">
                                            <span className="material-symbols-outlined text-sm text-slate-400">schedule</span> 
                                            <span className="font-bold">Seit:</span> {m.since}
                                        </p>
                                        <p className="text-xs text-slate-600 flex items-center gap-2">
                                            <span className="material-symbols-outlined text-sm text-slate-400">place</span>
                                            <span className="font-bold">Ort:</span> {m.loc}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-slate-50 p-3 rounded border border-slate-100 mb-5">
                                <p className="text-xs text-slate-600 leading-snug">{m.desc}</p>
                            </div>

                            <button className="w-full py-2.5 bg-white border border-slate-200 hover:border-amber-400 text-slate-600 hover:text-amber-600 text-xs font-bold uppercase tracking-wide rounded-lg hover:bg-amber-50 transition-colors flex items-center justify-center gap-2 shadow-sm">
                                <span className="material-symbols-outlined text-sm">folder_open</span>
                                Vorgang öffnen
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
