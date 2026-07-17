
import React from 'react';
import { DirectoryType } from '../../types';

interface DirectoriesProps {
  onOpenDirectory: (type: DirectoryType) => void;
}

export const Directories: React.FC<DirectoriesProps> = ({ onOpenDirectory }) => {
  
  const DirectoryCard = ({ 
      title, 
      description, 
      icon, 
      count, 
      colorClass, 
      bgClass, 
      onClick 
  }: { 
      title: string, 
      description: string, 
      icon: string, 
      count: string, 
      colorClass: string, 
      bgClass: string, 
      onClick: () => void 
  }) => (
      <div 
        onClick={onClick}
        className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group flex flex-col h-full"
      >
          <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                  <div className={`size-12 rounded-xl flex items-center justify-center ${bgClass} ${colorClass} group-hover:scale-110 transition-transform`}>
                      <span className="material-symbols-outlined text-2xl">{icon}</span>
                  </div>
                  <span className={`text-xs font-black py-1 px-2.5 rounded-full ${bgClass} ${colorClass}`}>
                      {count}
                  </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary transition-colors">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
          </div>
          <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 rounded-b-xl flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Liste öffnen</span>
              <span className="material-symbols-outlined text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all">arrow_forward</span>
          </div>
      </div>
  );

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-gray-700 dark:text-gray-300 text-3xl">list_alt</span>
                Verzeichnisse & Register
            </h1>
            <p className="text-sm text-gray-500 mt-1 ml-11">Zentrale Listenführung und Dokumentation</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <DirectoryCard 
                  title="Wachbuch"
                  description="Dienstnachweis, Anwesenheitsliste der Dienstgruppe, Schichtübergabe und besondere Vorkommnisse."
                  icon="import_contacts"
                  count="Laufend"
                  colorClass="text-slate-600"
                  bgClass="bg-slate-50 dark:bg-slate-900/20"
                  onClick={() => onOpenDirectory('stationLog')}
              />

              <DirectoryCard 
                  title="Abschleppliste"
                  description="Erfassung aller polizeilich veranlassten Sicherstellungen und Umsetzungen von Kraftfahrzeugen."
                  icon="no_crash"
                  count="12 Aktiv"
                  colorClass="text-orange-600"
                  bgClass="bg-orange-50 dark:bg-orange-900/20"
                  onClick={() => onOpenDirectory('towing')}
              />

              <DirectoryCard 
                  title="Besucherbuch"
                  description="Dokumentation von externen Personen im Dienstgebäude (Handwerker, Zeugen, Gäste)."
                  icon="badge"
                  count="4 Anwesend"
                  colorClass="text-indigo-600"
                  bgClass="bg-indigo-50 dark:bg-indigo-900/20"
                  onClick={() => onOpenDirectory('visitors')}
              />

              <DirectoryCard 
                  title="Asservatenbuch"
                  description="Globales Verzeichnis aller auf der Dienststelle verwahrten Gegenstände und deren Status."
                  icon="inventory_2"
                  count="342 Einträge"
                  colorClass="text-blue-600"
                  bgClass="bg-blue-50 dark:bg-blue-900/20"
                  onClick={() => onOpenDirectory('evidence')}
              />

              <DirectoryCard 
                  title="Fahrtenbuch"
                  description="Fahrzeugmanagement für den Fuhrpark. Kilometerstände, Schäden und Zuweisungen."
                  icon="directions_car"
                  count="5 Fahrzeuge"
                  colorClass="text-teal-600"
                  bgClass="bg-teal-50 dark:bg-teal-900/20"
                  onClick={() => onOpenDirectory('vehicles')}
              />

              <DirectoryCard 
                  title="DEIG-Nachweis"
                  description="Lückenlose Dokumentation der Entnahme, Rückgabe und Nutzung von Distanzelektroimpulsgeräten."
                  icon="bolt"
                  count="2 Geräte"
                  colorClass="text-yellow-600"
                  bgClass="bg-yellow-50 dark:bg-yellow-900/20"
                  onClick={() => onOpenDirectory('deig')}
              />

              <DirectoryCard 
                  title="Schlüsselbuch"
                  description="Ausgabe und Rückgabe von Dienst- und Objektschlüsseln."
                  icon="key"
                  count="18 Ausgegeben"
                  colorClass="text-purple-600"
                  bgClass="bg-purple-50 dark:bg-purple-900/20"
                  onClick={() => onOpenDirectory('keys')}
              />

          </div>
      </div>
    </section>
  );
};
