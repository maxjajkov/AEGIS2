import React from 'react';

export const KeyRegister: React.FC = () => {
  const keys = [
      { id: 'S-01', label: 'Hauptschlüssel Wache', holder: 'DGL (PHK Müller)', out: 'Dauerhaft', back: '-' },
      { id: 'S-02', label: 'Waffenkammer', holder: 'PHK Wagner', out: '06:00', back: '-' },
      { id: 'KFZ-01', label: 'Schlüssel Peter 12/2', holder: '-', out: '-', back: '05:30' },
      { id: 'KFZ-02', label: 'Schlüssel Peter 12/3', holder: 'PK Hansen', out: '06:15', back: '-' },
      { id: 'TECH', label: 'Serverraum', holder: 'IT-Service', out: '09:00', back: '-' },
  ];

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-purple-600 text-3xl">key</span>
            Schlüsselbuch
        </h1>
        <div className="grid grid-cols-2 gap-4 mb-4">
             <button className="py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50">
                 <span className="material-symbols-outlined text-green-600">arrow_forward</span> SCHLÜSSEL AUSGEBEN
             </button>
             <button className="py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50">
                 <span className="material-symbols-outlined text-blue-600">arrow_back</span> SCHLÜSSEL RÜCKNAHME
             </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
          <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                      <tr>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Nr.</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Bezeichnung</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Aktueller Inhaber</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Ausgabe</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Rückgabe</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {keys.map(k => (
                          <tr key={k.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                              <td className="px-6 py-4 font-mono text-xs font-bold text-purple-600">{k.id}</td>
                              <td className="px-6 py-4 font-medium">{k.label}</td>
                              <td className="px-6 py-4">
                                  {k.holder === '-' ? <span className="text-green-600 font-bold text-xs bg-green-100 px-2 py-0.5 rounded">Im Schrank</span> : <span className="font-bold">{k.holder}</span>}
                              </td>
                              <td className="px-6 py-4 text-xs">{k.out}</td>
                              <td className="px-6 py-4 text-xs">{k.back}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </div>
    </section>
  );
};