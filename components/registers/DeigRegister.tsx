import React from 'react';

export const DeigRegister: React.FC = () => {
  const deigLog = [
      { id: 1, type: 'Entnahme', time: 'Heute, 05:45', officer: 'PK Hansen', device: 'DEIG-01', status: 'Im Einsatz', battery: '98%', cartridges: '2x' },
      { id: 2, type: 'Rückgabe', time: 'Heute, 05:30', officer: 'POM Becker', device: 'DEIG-01', status: 'Abgegeben', battery: '99%', cartridges: '2x' },
      { id: 3, type: 'Entnahme', time: 'Gestern, 21:00', officer: 'POM Becker', device: 'DEIG-01', status: 'Im Einsatz', battery: '100%', cartridges: '2x' },
      { id: 4, type: 'Wartung', time: '10.04.2024', officer: 'Gerätewart', device: 'DEIG-02', status: 'Gesperrt', battery: '-', cartridges: '-' },
  ];

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-yellow-500 text-3xl">bolt</span>
            DEIG-Nachweis (Taser)
        </h1>
        
        <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-l-4 border-l-green-500 border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-lg font-bold">DEIG-01</h3>
                        <p className="text-xs text-gray-500">SN: X26-99382</p>
                    </div>
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold uppercase animate-pulse">Im Einsatz</span>
                </div>
                <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    Geführt von: <span className="font-bold text-gray-900 dark:text-white">PK Hansen</span>
                </div>
            </div>
            <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-l-4 border-l-gray-400 border-gray-200 dark:border-gray-700 shadow-sm opacity-75">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-lg font-bold">DEIG-02</h3>
                        <p className="text-xs text-gray-500">SN: X26-11234</p>
                    </div>
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold uppercase">Im Schrank</span>
                </div>
                <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    Status: <span className="font-bold">Einsatzbereit</span>
                </div>
            </div>
        </div>
        
        <div className="flex gap-2 mb-2">
            <button className="flex-1 py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
                <span className="material-symbols-outlined">output</span> ENTNAHME BUCHEN
            </button>
            <button className="flex-1 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-white font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2">
                <span className="material-symbols-outlined">input</span> RÜCKGABE BUCHEN
            </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Logbuch</h3>
          <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                      <tr>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Zeit</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Vorgang</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Gerät</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Beamter</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Zustand</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {deigLog.map(log => (
                          <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                              <td className="px-6 py-3 text-gray-500 text-xs">{log.time}</td>
                              <td className="px-6 py-3">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${log.type === 'Entnahme' ? 'bg-orange-100 text-orange-700' : log.type === 'Rückgabe' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                      {log.type}
                                  </span>
                              </td>
                              <td className="px-6 py-3 font-mono text-xs">{log.device}</td>
                              <td className="px-6 py-3 font-bold">{log.officer}</td>
                              <td className="px-6 py-3 text-xs">
                                  Bat: {log.battery} | Kart: {log.cartridges}
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </div>
    </section>
  );
};