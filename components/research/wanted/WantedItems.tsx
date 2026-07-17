
import React from 'react';

const ITEMS = [
    { id: '1', name: 'Porsche 911 GT3', category: 'KFZ', image: 'directions_car', color: 'orange', desc: 'Silber, Kennzeichen D-XY 123. Entwendet in Düsseldorf-Oberkassel.', status: 'Gestohlen' },
    { id: '2', name: 'Rolex Submariner', category: 'Wertsache', image: 'watch', color: 'cyan', desc: 'Seriennummer X88291. Gravur "Für immer" auf Rückseite.', status: 'Unterschlagen' },
    { id: '3', name: 'Spezialwerkzeug Hilti', category: 'Tatmittel', image: 'handyman', color: 'red', desc: 'Auffällig rot lackiert. Vermutlich bei Einbruchsserie genutzt.', status: 'Gesucht' },
    { id: '4', name: 'Kunstgemälde "Abstrakt"', category: 'Kunst', image: 'palette', color: 'purple', desc: 'Öl auf Leinwand. 120x80cm. Signiert unten rechts.', status: 'Gestohlen' },
    { id: '5', name: 'iPhone 15 Pro', category: 'Elektronik', image: 'smartphone', color: 'gray', desc: 'IMEI: 35299100293...', status: 'Geraubt' },
];

export const WantedItems: React.FC = () => {
    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-3xl text-slate-400">inventory_2</span>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-widest">Sachfahndung</h3>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {ITEMS.map(item => (
                    <div key={item.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all group flex flex-col">
                        
                        <div className={`h-36 flex items-center justify-center relative bg-gradient-to-br from-slate-50 to-slate-100 border-b border-slate-100`}>
                             <span className={`material-symbols-outlined text-6xl text-slate-400 group-hover:scale-110 transition-transform duration-300`}>
                                 {item.image}
                             </span>
                             <div className="absolute top-3 left-3 bg-white/90 backdrop-blur border border-slate-200 px-2 py-0.5 rounded text-[10px] font-bold uppercase text-slate-600 tracking-wider">
                                 {item.category}
                             </div>
                             <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                            <h3 className="font-bold text-slate-900 text-lg mb-2 leading-tight">{item.name}</h3>
                            <p className="text-xs text-slate-500 leading-relaxed mb-4 line-clamp-3">{item.desc}</p>
                            
                            <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
                                <span className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                                    item.status === 'Gestohlen' || item.status === 'Geraubt' ? 'text-red-600' : 'text-orange-600'
                                }`}>
                                    <span className="material-symbols-outlined text-sm filled">error</span>
                                    {item.status}
                                </span>
                                <button className="size-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors">
                                    <span className="material-symbols-outlined text-lg">info</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
