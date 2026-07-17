
import React, { useState } from 'react';
import { Case } from '../../types';

interface AllCasesProps {
  cases: Case[];
  onSelectCase: (c: Case) => void;
}

export const AllCases: React.FC<AllCasesProps> = ({ cases, onSelectCase }) => {
  const [filterText, setFilterText] = useState('');
  
  const filteredCases = cases.filter(c => 
      c.number.toLowerCase().includes(filterText.toLowerCase()) || 
      c.delict.toLowerCase().includes(filterText.toLowerCase()) ||
      c.location?.street.toLowerCase().includes(filterText.toLowerCase()) ||
      c.location?.city.toLowerCase().includes(filterText.toLowerCase())
  );

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
            <span className="material-symbols-outlined text-gray-700 dark:text-gray-300 text-3xl">folder_open</span>
            Alle Vorgänge
          </h1>
          <div className="flex items-center gap-4">
             <div className="flex -space-x-2">
                <span className="size-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-xs font-bold text-blue-700">KM</span>
                <span className="size-8 rounded-full bg-green-100 border-2 border-white flex items-center justify-center text-xs font-bold text-green-700">PW</span>
                <span className="size-8 rounded-full bg-purple-100 border-2 border-white flex items-center justify-center text-xs font-bold text-purple-700">KK</span>
                <span className="size-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-600">+4</span>
             </div>
             <span className="w-px h-6 bg-gray-300 dark:bg-gray-700"></span>
             <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium">{cases.length} Einträge gesamt</span>
                <button className="material-symbols-outlined text-gray-400 hover:text-primary transition-colors">refresh</button>
             </div>
          </div>
        </div>

        {/* Extended Filter Bar */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl shadow-sm border border-[#e7ebf3] dark:border-gray-800">
          <div className="grid grid-cols-12 gap-4 mb-4">
             {/* Row 1 */}
            <div className="col-span-4 relative">
                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Volltextsuche</label>
                 <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400 text-lg">search</span>
                    <input 
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-primary/20" 
                        placeholder="Vorgangsnummer, Name, Ort, Stichwort..." 
                        type="text" 
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                    />
                 </div>
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Dienststelle</label>
              <select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-medium">
                <option>Alle Dienststellen</option>
                <option>KK 11 - Tötungsdelikte</option>
                <option>KK 12 - Eigentum</option>
                <option>PW Mitte</option>
                <option>PW Nord</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Deliktsbereich</label>
              <select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-medium">
                <option>Alle Delikte</option>
                <option>Rohheitsdelikte</option>
                <option>Eigentumsdelikte</option>
                <option>Betrug / Cybercrime</option>
                <option>Verkehr</option>
              </select>
            </div>
             <div className="col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Status</label>
              <select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-medium">
                <option>Alle Status</option>
                <option>Offen</option>
                <option>In Bearbeitung</option>
                <option>Abgeschlossen</option>
                <option>StA abgegeben</option>
              </select>
            </div>
            <div className="col-span-2">
                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Priorität</label>
                 <select className="w-full text-sm py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-medium">
                    <option>Alle</option>
                    <option>Sofort</option>
                    <option>Hoch</option>
                    <option>Normal</option>
                 </select>
            </div>
          </div>
          
          <div className="flex items-end justify-between border-t border-gray-100 dark:border-gray-800 pt-4">
              <div className="flex gap-4">
                  <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Zeitraum von</label>
                      <input className="w-32 text-xs py-1.5 px-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" type="date" />
                  </div>
                  <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Zeitraum bis</label>
                      <input className="w-32 text-xs py-1.5 px-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" type="date" />
                  </div>
                   <div className="flex items-end pb-0.5 ml-2 gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary" />
                          <span className="text-xs text-gray-600 dark:text-gray-400">Nur meine Vorgänge</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer ml-4">
                          <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary" />
                          <span className="text-xs text-gray-600 dark:text-gray-400">Nur Eilsachen</span>
                      </label>
                  </div>
              </div>

              <div className="flex gap-2">
                <button 
                    onClick={() => setFilterText('')}
                    className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-500 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors"
                >
                    FILTER ZURÜCKSETZEN
                </button>
                <button className="flex items-center justify-center gap-2 px-6 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-all shadow-md">
                    <span className="material-symbols-outlined text-sm">filter_alt</span>
                    ANWENDEN
                </button>
              </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto px-8 pb-8 custom-scrollbar">
        <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-1/6">Vorgangsdaten</th>
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-1/3">Delikt & Sachverhalt</th>
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-1/6">Ort & Zeit</th>
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-1/6">Bearbeitung</th>
                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-wider w-[100px] text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filteredCases.map((c) => (
                <tr 
                  key={c.id} 
                  onClick={() => onSelectCase(c)}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4 align-top">
                      <div className="flex flex-col gap-1">
                          <span className="font-mono text-xs font-bold text-primary">{c.number}</span>
                          <div className="flex items-center gap-2">
                             {c.priority === 'Sofort' || c.priority === 'Hoch' ? (
                                <span className="flex items-center gap-1 text-red-600 font-bold text-[10px] uppercase">
                                    <span className="material-symbols-outlined text-sm filled">{c.priorityIcon || 'priority_high'}</span>
                                    {c.priority}
                                </span>
                             ) : (
                                <span className="text-gray-400 font-bold text-[10px] uppercase">{c.priority}</span>
                             )}
                          </div>
                      </div>
                  </td>
                  <td className="px-6 py-4 align-top">
                    <div className="flex gap-3">
                        <div className="size-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center shrink-0 text-gray-500">
                             <span className="material-symbols-outlined">{c.delictIcon}</span>
                        </div>
                        <div>
                             <p className="text-sm font-bold text-gray-900 dark:text-white mb-0.5">{c.delict}</p>
                             <p className="text-xs text-gray-500 line-clamp-1">{c.description}</p>
                        </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 align-top">
                      <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-gray-900 dark:text-gray-300">{c.location?.street}</span>
                          <span className="text-[10px] text-gray-500">{c.location?.zip} {c.location?.city}</span>
                          <div className="flex items-center gap-1 mt-1 text-gray-400">
                              <span className="material-symbols-outlined text-[10px]">calendar_today</span>
                              <span className="text-[10px]">{c.eventDateFrom ? new Date(c.eventDateFrom).toLocaleDateString() : '-'}</span>
                          </div>
                      </div>
                  </td>
                  <td className="px-6 py-4 align-top">
                      <div className="flex flex-col gap-2">
                          <div>
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider inline-block mb-1 ${
                                c.statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                                c.statusColor === 'green' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                }`}>
                                {c.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-gray-400 text-sm">person</span>
                              <span className="text-xs text-gray-600 dark:text-gray-400">{c.agent}</span>
                          </div>
                          <div className="text-[10px] text-gray-400">{c.station}</div>
                      </div>
                  </td>
                  <td className="px-6 py-4 align-top text-right">
                      <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-full transition-colors">
                          <span className="material-symbols-outlined">arrow_forward</span>
                      </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="flex items-center justify-between px-2 pt-4">
            <p className="text-xs text-gray-500">Zeige {filteredCases.length} von {filteredCases.length} Einträgen</p>
            <div className="flex gap-1">
                <button className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-md text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50">Zurück</button>
                <button className="px-3 py-1 bg-primary text-white rounded-md text-xs font-medium">1</button>
                <button className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-md text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50">Weiter</button>
            </div>
        </div>
      </div>
    </section>
  );
};
