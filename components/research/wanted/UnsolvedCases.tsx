
import React from 'react';

const CASES = [
    { id: 'c1', title: 'Raubüberfall Tankstelle', date: '14.04.2024', loc: 'Düsseldorf-Rath', priority: 'HIGH', desc: 'Zwei maskierte Täter, bewaffnet. Flucht mit dunklem PKW.' },
    { id: 'c2', title: 'Serie Wohnungseinbruch', date: 'Seit 01.03.2024', loc: 'Düsseldorf-Süd', priority: 'MEDIUM', desc: 'Bohren von Fensterrahmen. Täter vermutlich überregional aktiv.' },
    { id: 'c3', title: 'Tötungsdelikt "Rheinufer"', date: '16.04.2024', loc: 'Altstadt', priority: 'HIGH', desc: 'Zeugen gesucht. Personengruppe 3-4 Männer zur Tatzeit in der Nähe.' },
];

export const UnsolvedCases: React.FC = () => {
    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-3xl text-slate-400">content_paste_search</span>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-widest">Laufende Ermittlungen <span className="text-slate-400">Open Cases</span></h3>
                </div>
            </div>

            <div className="space-y-4">
                {CASES.map(c => (
                    <div key={c.id} className="bg-white border border-slate-200 rounded-lg p-0 shadow-sm hover:shadow-md transition-all flex overflow-hidden group">
                        
                        <div className={`w-1.5 ${c.priority === 'HIGH' ? 'bg-red-600' : 'bg-blue-600'}`}></div>

                        <div className="p-5 flex-1 flex items-start gap-5">
                            <div className="size-12 rounded bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shrink-0">
                                <span className="material-symbols-outlined text-2xl">folder_open</span>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-lg font-bold text-slate-900">{c.title}</h3>
                                    {c.priority === 'HIGH' && (
                                        <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-100 text-[10px] font-black uppercase tracking-wider rounded">
                                            Priorität
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 text-xs text-slate-500 font-medium mb-2">
                                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">calendar_today</span> {c.date}</span>
                                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">location_on</span> {c.loc}</span>
                                </div>
                                <p className="text-sm text-slate-700 leading-relaxed">{c.desc}</p>
                            </div>

                            <div className="flex flex-col gap-2 self-center">
                                <button className="px-5 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold uppercase tracking-wide rounded-lg hover:bg-slate-50 transition-colors shadow-sm whitespace-nowrap">
                                    Akte einsehen
                                </button>
                                <button className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wide rounded-lg transition-colors shadow-sm whitespace-nowrap">
                                    Hinweis geben
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
