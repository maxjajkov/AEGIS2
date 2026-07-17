
import React, { useState, useMemo } from 'react';
import { Case } from '../../types';

interface MyCasesProps {
  cases: Case[];
  onSelectCase: (c: Case) => void;
  onImportCase?: (c: Case) => void;
}

export const MyCases: React.FC<MyCasesProps> = ({ cases, onSelectCase }) => {
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('In Bearbeitung');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  // Hidden Cases State
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());

  const handleHideCase = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHiddenIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleReset = () => {
    setSearchTerm('');
    setStatusFilter('In Bearbeitung');
    setDateFrom('');
    setDateTo('');
  };

  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      // Don't show hidden cases
      if (hiddenIds.has(c.id)) return false;

      // Filter by Search Term
      const matchesSearch = !searchTerm || 
        c.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.delict.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.location?.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.location?.street.toLowerCase().includes(searchTerm.toLowerCase());

      // Filter by Status
      const matchesStatus = statusFilter === 'Alle Status' || c.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [cases, searchTerm, statusFilter, hiddenIds]);

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative font-sans">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-3xl">folder_shared</span>
            Meine Vorgänge
          </h1>
          <div className="flex items-center gap-4">
            {hiddenIds.size > 0 && (
              <button 
                onClick={() => setHiddenIds(new Set())}
                className="text-[10px] font-black text-primary hover:underline uppercase tracking-widest"
              >
                {hiddenIds.size} Ausgeblendete einblenden
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Zuletzt aktualisiert: Gerade eben</span>
              <button className="material-symbols-outlined text-gray-400 hover:text-primary transition-colors font-bold">refresh</button>
            </div>
          </div>
        </div>
        
        <div className="flex gap-6 items-start">
            {/* Filter Bar */}
            <div className="flex-1 bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-[#e7ebf3] dark:border-gray-800">
              <div className="flex flex-wrap items-end gap-6">
                <div className="flex-1 min-w-[240px]">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Stichwortsuche</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400 text-lg">search</span>
                    <input 
                      className="w-full pl-10 pr-4 py-1.5 bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 transition-all" 
                      placeholder="Nummer, Delikt, Ort..." 
                      type="text" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="w-48">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Status</label>
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full text-sm py-1.5 px-3 bg-gray-50 dark:bg-gray-800 border-none rounded-lg font-bold text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-primary/20 transition-all"
                  >
                    <option>Alle Status</option>
                    <option>In Bearbeitung</option>
                    <option>Abgeschlossen</option>
                    <option>Offen</option>
                  </select>
                </div>
                <div className="w-64">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Zeitraum</label>
                  <div className="flex gap-2">
                    <input className="w-full text-[11px] py-1.5 px-2 bg-gray-50 dark:bg-gray-800 border-none rounded-lg font-bold text-gray-600 dark:text-gray-300" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                    <input className="w-full text-[11px] py-1.5 px-2 bg-gray-50 dark:bg-gray-800 border-none rounded-lg font-bold text-gray-600 dark:text-gray-300" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="px-5 py-2 bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-primary hover:bg-primary/5 text-xs font-black rounded-lg transition-all" onClick={handleReset}>
                    RESET
                  </button>
                </div>
              </div>
            </div>
        </div>

      </div>
      <div className="flex-1 overflow-x-auto px-8 pb-8 custom-scrollbar">
        <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-widest">Vorgangsnummer</th>
                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-widest">Delikt</th>
                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-widest">Bearbeiter</th>
                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-widest">Priorität</th>
                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-widest text-right">Geändert</th>
                <th className="px-6 py-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filteredCases.map((c) => {
                return (
                  <tr 
                    key={c.id} 
                    onClick={() => onSelectCase(c)}
                    className="transition-all cursor-pointer group hover:bg-gray-50 dark:hover:bg-gray-800/30"
                  >
                    <td className="px-6 py-4 align-middle">
                      <span className="font-mono text-xs font-bold text-primary">
                        {c.number}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-lg flex items-center justify-center shrink-0 border bg-gray-100 dark:bg-gray-800 text-[#475569] border-gray-200 dark:border-gray-700">
                          <span className="material-symbols-outlined text-xl">
                            {c.delictIcon}
                          </span>
                        </div>
                        <span className="font-bold text-sm text-gray-800 dark:text-gray-200">
                          {c.delict}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 text-[9px] font-black rounded-full uppercase tracking-widest border ${
                        c.statusColor === 'yellow' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                        c.statusColor === 'green' ? 'bg-green-50 text-green-700 border-green-200' : 
                        'bg-gray-50 text-gray-600 border-gray-200'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-600 dark:text-gray-400">
                      {c.agent}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-400 font-bold text-[10px] uppercase tracking-wider bg-gray-50 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-gray-100 dark:border-gray-700">{c.priority}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-[10px] font-mono text-gray-400">{c.lastUpdate}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={(e) => handleHideCase(e, c.id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-red-50 dark:hover:bg-red-900/30"
                        title="Vorgang ausblenden"
                      >
                        <span className="material-symbols-outlined text-lg">visibility_off</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 text-gray-300">
                      <span className="material-symbols-outlined text-6xl opacity-20">inventory</span>
                      <div>
                        <p className="text-sm font-bold uppercase tracking-widest">Keine Übereinstimmung</p>
                        <p className="text-xs mt-1">Passen Sie Ihre Filter an oder wählen Sie einen anderen Status.</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
