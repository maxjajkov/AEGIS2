import React from 'react';

export const EvidenceRegister: React.FC = () => {
  const evidenceMock = [
      { nr: 'ASS-2024-0492', desc: 'Mobiltelefon iPhone 13', case: '2024-001', location: 'Schrank 2, Fach 1', status: 'Lagernd' },
      { nr: 'ASS-2024-0491', desc: 'Brecheisen, rot', case: '2024-002', location: 'Keller, Regal A', status: 'Lagernd' },
      { nr: 'ASS-2024-0488', desc: 'Tüte mit BTM (Cannabis)', case: '2024-005', location: 'BTM-Tresor', status: 'Lagernd' },
      { nr: 'ASS-2024-0450', desc: 'Führerschein Müller', case: '2024-004', location: 'Ausgangsfach', status: 'Versandbereit' },
  ];

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-blue-500 text-3xl">inventory_2</span>
            Asservatenbuch (Dienststelle)
        </h1>
        <div className="flex gap-4 mb-4">
             <div className="bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-200 dark:border-gray-700 flex-1 flex items-center gap-3">
                 <div className="size-10 bg-green-100 text-green-700 rounded-lg flex items-center justify-center font-bold text-lg">342</div>
                 <div className="text-xs text-gray-500 uppercase font-bold">Gesamtbestand</div>
             </div>
             <div className="bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-200 dark:border-gray-700 flex-1 flex items-center gap-3">
                 <div className="size-10 bg-red-100 text-red-700 rounded-lg flex items-center justify-center font-bold text-lg">5</div>
                 <div className="text-xs text-gray-500 uppercase font-bold">BTM / Wertsachen</div>
             </div>
             <div className="bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-200 dark:border-gray-700 flex-1 flex items-center gap-3">
                 <div className="size-10 bg-blue-100 text-blue-700 rounded-lg flex items-center justify-center font-bold text-lg">12</div>
                 <div className="text-xs text-gray-500 uppercase font-bold">Zur Vernichtung</div>
             </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
          <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                      <tr>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Nummer</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Gegenstand</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Vorgang</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Lagerort</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Status</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {evidenceMock.map(e => (
                          <tr key={e.nr} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                              <td className="px-6 py-3 font-mono text-xs font-bold">{e.nr}</td>
                              <td className="px-6 py-3">{e.desc}</td>
                              <td className="px-6 py-3 text-xs text-primary hover:underline cursor-pointer">{e.case}</td>
                              <td className="px-6 py-3 text-xs">{e.location}</td>
                              <td className="px-6 py-3">
                                  <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-bold uppercase">{e.status}</span>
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