import React from 'react';

export const VisitorRegister: React.FC = () => {
  const visitors = [
      { id: 1, name: 'Klausen, Bernd', company: 'Fa. Rohrfrei', reason: 'Handwerker (Heizung defekt)', host: 'Wachleiter', timeIn: '08:15', timeOut: '-', badge: 'Gast-01', status: 'Anwesend' },
      { id: 2, name: 'Dr. Stein, Julia', company: 'Staatsanwaltschaft', reason: 'Besprechung SOKO', host: 'KHK Müller', timeIn: '09:00', timeOut: '-', badge: 'Gast-02', status: 'Anwesend' },
      { id: 3, name: 'Weber, Thomas', company: 'Privat', reason: 'Zeugenvernehmung', host: 'POM Schmidt', timeIn: '09:30', timeOut: '10:15', badge: 'Gast-03', status: 'Abgemeldet' },
      { id: 4, name: 'Fischer, Maria', company: 'IT-Dienstleister', reason: 'Serverwartung', host: 'Systemadmin', timeIn: '10:00', timeOut: '-', badge: 'Gast-04', status: 'Anwesend' },
      { id: 5, name: 'Reinigungstrupp A', company: 'CleanCorp', reason: 'Unterhaltsreinigung', host: 'Wache', timeIn: '06:00', timeOut: '08:00', badge: 'Extern-01', status: 'Abgemeldet' },
  ];

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-indigo-600 text-3xl">badge</span>
                Besucherbuch
            </h1>
            <div className="flex gap-2">
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg text-xs font-bold border border-green-200 dark:border-green-800">
                    <span className="material-symbols-outlined text-sm">person</span>
                    3 Anwesend
                </div>
            </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-[#e7ebf3] dark:border-gray-800 flex gap-4">
            <input type="text" placeholder="Besucher suchen..." className="flex-1 bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-sm" />
            <button className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">login</span> CHECK-IN
            </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
          <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                      <tr>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Besucher</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Firma / Grund</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Besucht bei</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Zeiten</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase">Ausweis / Status</th>
                          <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase text-right">Aktion</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {visitors.map(v => (
                          <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                              <td className="px-6 py-4">
                                  <div className="font-bold text-gray-900 dark:text-white">{v.name}</div>
                              </td>
                              <td className="px-6 py-4">
                                  <div className="text-xs font-bold">{v.company}</div>
                                  <div className="text-[10px] text-gray-500">{v.reason}</div>
                              </td>
                              <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-400">{v.host}</td>
                              <td className="px-6 py-4">
                                  <div className="flex items-center gap-3 text-xs">
                                      <span className="text-green-600 font-bold">{v.timeIn}</span>
                                      <span className="text-gray-300">➜</span>
                                      <span className={v.timeOut === '-' ? 'text-gray-400 italic' : 'text-red-600 font-bold'}>{v.timeOut}</span>
                                  </div>
                              </td>
                              <td className="px-6 py-4">
                                  <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">{v.badge}</span>
                                      {v.status === 'Anwesend' ? (
                                          <span className="size-2 rounded-full bg-green-500 animate-pulse"></span>
                                      ) : (
                                          <span className="size-2 rounded-full bg-gray-300"></span>
                                      )}
                                  </div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                  {v.status === 'Anwesend' ? (
                                      <button className="text-red-600 hover:bg-red-50 px-2 py-1 rounded text-[10px] font-bold border border-red-200 transition-colors">
                                          CHECK-OUT
                                      </button>
                                  ) : (
                                      <span className="text-gray-400 text-[10px]">Erledigt</span>
                                  )}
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