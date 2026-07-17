import React from 'react';

export const CustodyRegister: React.FC = () => {
  const inmates = [
      { cell: 1, name: 'Mustermann, Max', reason: 'Vorl. Festnahme (Ladendiebstahl)', admitted: 'Heute, 14:30', admittedBy: 'POM Klein', checkDue: '16:00', status: 'Belegt' },
      { cell: 2, name: '-', reason: '-', admitted: '-', admittedBy: '-', checkDue: '-', status: 'Frei' },
      { cell: 3, name: 'Kowalski, Jan', reason: 'Ingewahrsamnahme (Ausnüchterung)', admitted: 'Heute, 01:45', admittedBy: 'POM Becker', checkDue: '15:45', status: 'Belegt' },
      { cell: 4, name: 'Müller, Klaus', reason: 'Haftbefehl (Vollstreckung)', admitted: 'Gestern, 22:00', admittedBy: 'PHK Wagner', checkDue: '16:15', status: 'Belegt' },
  ];

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-red-500 text-3xl">lock</span>
                Gewahrsamsbuch
            </h1>
            <div className="flex gap-2">
                <div className="flex items-center gap-2 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-xs font-bold border border-red-200 dark:border-red-800">
                    <span className="material-symbols-outlined text-sm">person</span>
                    3 Inhaftierte
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg text-xs font-bold border border-green-200 dark:border-green-800">
                    <span className="material-symbols-outlined text-sm">meeting_room</span>
                    1 Frei
                </div>
            </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inmates.map(inmate => (
                  <div key={inmate.cell} className={`rounded-xl border shadow-sm p-4 flex flex-col justify-between h-48 transition-all ${inmate.status === 'Belegt' ? 'bg-white dark:bg-gray-800 border-red-200 dark:border-red-900' : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 opacity-70'}`}>
                      <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                              <div className={`size-12 rounded-lg flex items-center justify-center text-xl font-bold ${inmate.status === 'Belegt' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
                                  {inmate.cell}
                              </div>
                              <div>
                                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">{inmate.name}</h3>
                                  <p className="text-xs text-gray-500">{inmate.reason}</p>
                              </div>
                          </div>
                          {inmate.status === 'Belegt' && (
                              <div className="text-right">
                                  <span className="block text-[10px] font-bold text-gray-400 uppercase">Nächste Kontrolle</span>
                                  <span className="text-xl font-mono font-bold text-red-600">{inmate.checkDue}</span>
                              </div>
                          )}
                      </div>

                      {inmate.status === 'Belegt' ? (
                          <div className="mt-4 space-y-2">
                              <div className="flex justify-between text-xs border-b border-gray-100 dark:border-gray-700 pb-2">
                                  <span className="text-gray-500">Aufnahme:</span>
                                  <span className="font-bold">{inmate.admitted} ({inmate.admittedBy})</span>
                              </div>
                              <div className="flex gap-2 pt-2">
                                  <button className="flex-1 py-1.5 bg-white border border-gray-300 rounded text-xs font-bold text-gray-700 hover:bg-gray-50">Kontrolle</button>
                                  <button className="flex-1 py-1.5 bg-white border border-gray-300 rounded text-xs font-bold text-gray-700 hover:bg-gray-50">Versorgung</button>
                                  <button className="flex-1 py-1.5 bg-primary text-white rounded text-xs font-bold hover:bg-primary/90">Entlassung</button>
                              </div>
                          </div>
                      ) : (
                          <div className="flex-1 flex items-center justify-center">
                              <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-500 hover:text-primary hover:border-primary transition-colors flex items-center gap-2">
                                  <span className="material-symbols-outlined">add</span> BELEGEN
                              </button>
                          </div>
                      )}
                  </div>
              ))}
          </div>
      </div>
    </section>
  );
};