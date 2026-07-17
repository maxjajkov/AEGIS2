
import React, { useState, useMemo } from 'react';
import { Case } from '../../types';

interface RapportProps {
  onSelectCase: (c: Case) => void;
}

interface RapportEntry {
    id: string;
    category: 'CRIME' | 'TRAFFIC' | 'MEASURE' | 'OTHER';
    type: string; // Detail-Typ z.B. "Diebstahl", "VU Sach"
    title: string;
    caseNumber?: string; // Aktenzeichen
    time: string; // Display Time
    rawTime: number; // For sorting/filtering
    location: string;
    description: string;
    officer: string;
    caseId?: string;
    status: string;
    priority: 'Normal' | 'Hoch' | 'Sofort';
}

// Helper to generate mock data based on time range
const generateMockData = (): RapportEntry[] => {
    return [
        {
            id: 'r1', category: 'CRIME', type: 'Schwerer Raub', title: 'Raubüberfall auf Kiosk',
            caseNumber: '2024-NRW-DE-1234-567-001',
            time: '02:15 Uhr', rawTime: Date.now() - 1000 * 60 * 60 * 2,
            location: 'Berliner Allee 4, 40212 Düsseldorf', 
            description: 'Zwei maskierte Täter betraten den Verkaufsraum. Täter 1 bedrohte den Angestellten mit einer schwarzen Schusswaffe und forderte die Herausgabe von Bargeld. Täter 2 entnahm Zigarettenstangen aus der Auslage. Beide flüchteten fußläufig in Richtung Graf-Adolf-Platz. Fahndung mit 4 Streifenwagen verlief negativ. Kriminalwache wurde zur Spurensicherung hinzugezogen.',
            officer: 'PK Hansen', caseId: '101', status: 'Sofort', priority: 'Sofort'
        },
        {
            id: 'r2', category: 'MEASURE', type: 'Ingewahrsamnahme', title: 'Durchsetzung Platzverweis / IG',
            caseNumber: '2024-NRW-DE-1234-567-005', // Refers to an existing case
            time: '01:45 Uhr', rawTime: Date.now() - 1000 * 60 * 60 * 2.5,
            location: 'Bolkerstraße (Altstadt)', 
            description: 'Die Person Kowalski (Beteiligter im Vorgang Körperverletzung) kam dem ausgesprochenen Platzverweis mehrfach nicht nach und suchte erneut die Konfrontation. Zur Verhinderung weiterer Straftaten und zur Ausnüchterung (AT: 1.8 Promille) wurde die Ingewahrsamnahme angeordnet. Richterliche Bestätigung eingeholt (Eildienst).',
            officer: 'POM Becker', status: 'Aktiv', priority: 'Normal'
        },
        {
            id: 'r3', category: 'CRIME', type: 'Sachbeschädigung', title: 'Graffiti an Hausfassade',
            caseNumber: '2024-NRW-DE-1234-567-007',
            time: '23:10 Uhr (Gestern)', rawTime: Date.now() - 1000 * 60 * 60 * 5,
            location: 'Münsterstraße 12, 40477 Düsseldorf', 
            description: 'Zeuge meldete zwei Jugendliche beim Besprühen der Hauswand. Vor Ort konnten frische Farbschmierereien ("ACAB", ca 2x2m) festgestellt werden. Täter im Nahbereich nicht mehr angetroffen. Fotodokumentation erstellt. Geschädigter (Hausverwaltung) wurde schriftlich benachrichtigt.',
            officer: 'POM Klein', caseId: '107', status: 'Aufnahme', priority: 'Normal'
        },
        {
            id: 'r4', category: 'MEASURE', type: 'Sicherstellung', title: 'Sicherstellung Führerschein / KFZ-Schlüssel',
            caseNumber: '2024-NRW-DE-1234-567-004',
            time: '22:30 Uhr (Gestern)', rawTime: Date.now() - 1000 * 60 * 60 * 6,
            location: 'Graf-Adolf-Platz', 
            description: 'Im Rahmen einer Verkehrskontrolle wurde Alkoholgeruch beim Fahrzeugführer festgestellt. AAK: 1.2 Promille. Blutprobe angeordnet (Arzt Dr. Müller). Führerschein wurde beschlagnahmt, Fahrzeugschlüssel zur Gefahrenabwehr sichergestellt.',
            officer: 'PHK Wagner', status: 'Erledigt', priority: 'Hoch'
        },
        {
            id: 'r5', category: 'TRAFFIC', type: 'Verkehrsunfall Flucht', title: 'VU mit Flucht (Sachschaden)',
            caseNumber: '2024-NRW-DE-1234-567-003',
            time: '19:45 Uhr (Gestern)', rawTime: Date.now() - 1000 * 60 * 60 * 9,
            location: 'Hauptbahnhof Vorplatz', 
            description: 'Unbekannter Verkehrsteilnehmer beschädigte beim Ausparken den geparkten PKW des Geschädigten (VW Golf, schwarz) hinten links. Roter Fremdlack gesichert. Zeugenhinweise auf einen roten Kleinwagen mit Kennzeichenfragment D-XY ??? liegen vor.',
            officer: 'PK Weber', caseId: '105', status: 'Ermittlung', priority: 'Normal'
        },
        {
            id: 'r6', category: 'MEASURE', type: 'Blutprobe', title: 'Blutprobenentnahme § 81a StPO',
            caseNumber: '2024-NRW-DE-1234-567-005',
            time: '18:50 Uhr (Gestern)', rawTime: Date.now() - 1000 * 60 * 60 * 9.5,
            location: 'Wache Stadtmitte',
            description: 'Entnahme bei Beschuldigtem im Verfahren "Körperverletzung". Verdacht auf BTM-Einfluss. Durchführung durch Vertragsarzt.',
            officer: 'POK Schmidt', status: 'Erledigt', priority: 'Normal'
        },
        {
            id: 'r7', category: 'CRIME', type: 'Taschendiebstahl', title: 'Diebstahl aus Handtasche',
            caseNumber: '2024-NRW-DE-1234-567-002',
            time: '16:15 Uhr (Gestern)', rawTime: Date.now() - 1000 * 60 * 60 * 12,
            location: 'Königsallee (Höhe Zara)', 
            description: 'Geschädigte bemerkte Fehlen ihrer Geldbörse nach Anrempeln durch unbekannte männliche Person. Täterbeschreibung: ca. 180cm, dunkle Haare, blaue Jacke. Videoauswertung der umliegenden Geschäfte veranlasst.',
            officer: 'KA Meier', status: 'Aufnahme', priority: 'Normal'
        }
    ];
};

export const Rapport: React.FC<RapportProps> = ({ onSelectCase }) => {
  const [timeRange, setTimeRange] = useState<'12h' | '24h' | '48h' | '7d'>('24h');
  
  const allData = useMemo(() => generateMockData(), []);

  // Filter Data based on Range
  const filteredData = useMemo(() => {
      const now = Date.now();
      let hours = 24;
      if (timeRange === '12h') hours = 12;
      if (timeRange === '48h') hours = 48;
      if (timeRange === '7d') hours = 168;

      const cutoff = now - (hours * 60 * 60 * 1000);
      return allData.filter(d => d.rawTime >= cutoff);
  }, [timeRange, allData]);

  // Calculate Statistics
  const stats = useMemo(() => {
      const typeCounts: Record<string, number> = {};
      const catCounts = { CRIME: 0, TRAFFIC: 0, MEASURE: 0, OTHER: 0 };
      
      filteredData.forEach(d => {
          typeCounts[d.type] = (typeCounts[d.type] || 0) + 1;
          catCounts[d.category]++;
      });

      // Sort types by frequency
      const sortedTypes = Object.entries(typeCounts)
          .sort(([,a], [,b]) => b - a)
          .map(([type, count]) => ({ type, count, percent: (count / filteredData.length) * 100 }));

      return { sortedTypes, catCounts, total: filteredData.length };
  }, [filteredData]);

  const renderNewCase = (entry: RapportEntry) => (
      <div 
        key={entry.id} 
        className="flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-md overflow-hidden relative group hover:border-primary/50 transition-all mb-4 w-full"
      >
          {/* Priority Indicator Stripe */}
          <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${entry.priority === 'Sofort' ? 'bg-red-600' : 'bg-blue-600'}`}></div>
          
          <div className="p-5 pl-7">
              <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${entry.category === 'TRAFFIC' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                              Neuer Vorgang
                          </span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{entry.type}</span>
                          {entry.priority === 'Sofort' && (
                              <span className="flex items-center gap-1 text-red-600 text-[10px] font-bold uppercase animate-pulse">
                                  <span className="material-symbols-outlined text-sm">priority_high</span> EILT
                              </span>
                          )}
                      </div>
                      <h3 className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight">{entry.title}</h3>
                  </div>
                  <div className="text-right">
                      <div className="text-xl font-mono font-bold text-gray-900 dark:text-white">{entry.time}</div>
                      <div className="text-[10px] text-gray-500 font-mono mt-0.5">{entry.caseNumber}</div>
                  </div>
              </div>

              {/* Description Box */}
              <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border-l-2 border-gray-200 dark:border-gray-700 my-3">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {entry.description}
                  </p>
              </div>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1 font-medium">
                          <span className="material-symbols-outlined text-sm">location_on</span>
                          {entry.location}
                      </span>
                      <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">person</span>
                          {entry.officer}
                      </span>
                  </div>
                  <button 
                      onClick={() => entry.caseId && onSelectCase({ id: entry.caseId, number: entry.caseNumber || '...', delict: entry.title, delictIcon: 'folder', status: 'In Bearbeitung', statusColor: 'yellow', agent: entry.officer, priority: entry.priority, lastUpdate: entry.time })}
                      className="flex items-center gap-1 text-xs font-bold text-primary hover:underline bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded transition-colors"
                  >
                      ZUR AKTE <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
              </div>
          </div>
      </div>
  );

  const renderMeasure = (entry: RapportEntry) => (
      <div 
        key={entry.id} 
        className="flex gap-4 ml-6 mb-4 relative"
      >
          {/* Timeline Connector */}
          <div className="absolute top-0 bottom-[-16px] left-[-20px] w-px bg-gray-200 dark:bg-gray-700"></div>
          <div className="absolute top-4 left-[-24px] size-2.5 bg-gray-300 dark:bg-gray-600 rounded-full border-2 border-white dark:border-gray-900"></div>

          <div className="flex-1 bg-gray-50 dark:bg-gray-800/30 border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-white dark:hover:bg-gray-800 transition-colors">
              <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                      <div className="size-8 rounded bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-700 dark:text-purple-400">
                          <span className="material-symbols-outlined text-lg">
                              {entry.type.includes('Sicherstellung') ? 'inventory_2' : entry.type.includes('Blut') ? 'medical_services' : 'lock'}
                          </span>
                      </div>
                      <div>
                          <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase text-purple-600 dark:text-purple-400 tracking-wide">Maßnahme</span>
                              <span className="text-xs font-bold text-gray-900 dark:text-white">{entry.type}</span>
                          </div>
                          <div className="text-[10px] text-gray-500">
                              Zu Vorgang: <span className="font-mono">{entry.caseNumber}</span>
                          </div>
                      </div>
                  </div>
                  <div className="text-right">
                      <span className="text-sm font-mono font-bold text-gray-600 dark:text-gray-400">{entry.time}</span>
                  </div>
              </div>
              
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-2 pl-10">
                  {entry.description}
              </p>
              
              <div className="pl-10 flex items-center gap-3 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">person</span> {entry.officer}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">location_on</span> {entry.location}
                  </span>
              </div>
          </div>
      </div>
  );

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      {/* Header */}
      <div className="px-8 pt-6 pb-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-3xl">assignment_turned_in</span>
                Dienstlicher Rapport
            </h1>
            <p className="text-sm text-gray-500 mt-1 ml-11">Ereignisprotokoll und Auswertung</p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg flex gap-1 border border-gray-200 dark:border-gray-700">
                {(['12h', '24h', '48h', '7d'] as const).map(t => (
                    <button 
                        key={t}
                        onClick={() => setTimeRange(t)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${timeRange === t ? 'bg-white dark:bg-gray-700 text-primary shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                    >
                        {t}
                    </button>
                ))}
             </div>
             <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/90 transition-all shadow-md">
                 <span className="material-symbols-outlined text-sm">print</span> DRUCKEN
             </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT: Main Feed (Flexible Width) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-gray-50/50 dark:bg-gray-900/50">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">history</span> Chronologischer Verlauf
            </h3>
            
            <div className="w-full">
                {filteredData.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 italic">Keine Einträge im gewählten Zeitraum.</div>
                ) : (
                    filteredData.map(entry => {
                        if (entry.category === 'MEASURE') {
                            return renderMeasure(entry);
                        } else {
                            return renderNewCase(entry);
                        }
                    })
                )}
            </div>
        </div>

        {/* RIGHT: Enhanced Unified Dashboard Sidebar (Widened for 2-column) */}
        <div className="w-[500px] bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full shadow-xl z-20">
            
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 flex flex-col gap-5">
                
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">dashboard</span> Lagebild & Ressourcen ({timeRange})
                </h3>

                {/* 1. MAP - Full Width */}
                <div className="h-56 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden relative shadow-sm group shrink-0">
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: "url('https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Autobahn_A_40_Duisburg.jpg/640px-Autobahn_A_40_Duisburg.jpg')" }}></div>
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-4 -translate-y-4 size-4 bg-red-500/80 rounded-full blur-sm"></div>
                    <div className="absolute top-1/3 left-1/3 size-3 bg-blue-500/80 rounded-full blur-sm"></div>
                    <button className="absolute bottom-3 right-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-white px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-md hover:bg-gray-50 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">open_in_full</span> GROSSANSICHT
                    </button>
                </div>

                {/* 2-Column Dashboard Grid */}
                <div className="grid grid-cols-2 gap-3 shrink-0">
                    
                    {/* 2. Resources (Einsatzmittel) */}
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 flex flex-col justify-between h-32">
                        <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-2 flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">local_police</span> Einsatzmittel
                        </h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">FuStW</span>
                                <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded">5 / 6</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">Zivil</span>
                                <span className="text-xs font-bold text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 rounded">2 / 2</span>
                            </div>
                            <div className="h-1 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-auto">
                                <div className="bg-green-500 h-full w-[85%]"></div>
                            </div>
                        </div>
                    </div>

                    {/* 3. Weather / Environment */}
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-xl border border-blue-600 shadow-sm relative overflow-hidden h-32 flex flex-col justify-between">
                        <span className="material-symbols-outlined absolute -bottom-4 -right-4 text-8xl text-white/20">partly_cloudy_night</span>
                        <h4 className="text-[10px] font-bold opacity-80 uppercase mb-1 relative z-10">Wetter & Licht</h4>
                        <div className="flex items-center gap-2 relative z-10">
                            <span className="text-3xl font-bold">14°C</span>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold uppercase opacity-90">Bewölkt</span>
                                <span className="text-[9px] opacity-70">Sicht ok</span>
                            </div>
                        </div>
                        <div className="pt-2 border-t border-white/20 flex justify-between text-[9px] relative z-10">
                            <span>SU: 06:45</span>
                            <span>SU: 20:12</span>
                        </div>
                    </div>
                </div>

                {/* 4. Key Stats Summary (Full Width) */}
                <div className="grid grid-cols-4 gap-2 shrink-0">
                    <div className="flex flex-col items-center justify-center p-2 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900">
                        <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">{stats.total}</span>
                        <span className="text-[9px] font-bold text-blue-400 uppercase">Gesamt</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900">
                        <span className="text-lg font-extrabold text-red-600 dark:text-red-400">{stats.catCounts.CRIME}</span>
                        <span className="text-[9px] font-bold text-red-400 uppercase">Krim.</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-100 dark:border-orange-900">
                        <span className="text-lg font-extrabold text-orange-600 dark:text-orange-400">{stats.catCounts.TRAFFIC}</span>
                        <span className="text-[9px] font-bold text-orange-400 uppercase">Verk.</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 bg-purple-50 dark:bg-purple-900/10 rounded-lg border border-purple-100 dark:border-purple-900">
                        <span className="text-lg font-extrabold text-purple-600 dark:text-purple-400">{stats.catCounts.MEASURE}</span>
                        <span className="text-[9px] font-bold text-purple-400 uppercase">Maßn.</span>
                    </div>
                </div>

                {/* 5. & 6. Analysis - Flexible Height to Fill Space */}
                <div className="flex-1 grid grid-cols-2 gap-3 min-h-[250px]">
                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col h-full">
                        <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-3 border-b border-gray-100 dark:border-gray-800 pb-1">Top Meldebilder</h4>
                        <div className="flex-1 space-y-2 overflow-y-auto custom-scrollbar pr-1">
                            {stats.sortedTypes.slice(0, 5).map((t, idx) => (
                                <div key={t.type} className="flex flex-col gap-1">
                                    <div className="flex justify-between text-[10px] font-medium text-gray-700 dark:text-gray-300">
                                        <span className="truncate pr-2">{t.type}</span>
                                        <span>{t.count}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-primary h-full rounded-full" style={{ width: `${t.percent}%` }}></div>
                                    </div>
                                </div>
                            ))}
                            {stats.sortedTypes.length === 0 && <span className="text-[10px] text-gray-400 italic">Keine Daten</span>}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col h-full">
                        <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-3 border-b border-gray-100 dark:border-gray-800 pb-1">Belastete Orte</h4>
                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                            <ul className="space-y-2">
                                <li className="flex justify-between items-center text-[10px] text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-1.5 rounded">
                                    <span className="truncate pr-2 font-medium">1. Berliner Allee</span>
                                    <span className="font-bold">3</span>
                                </li>
                                <li className="flex justify-between items-center text-[10px] text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-1.5 rounded">
                                    <span className="truncate pr-2 font-medium">2. Hauptbahnhof</span>
                                    <span className="font-bold">2</span>
                                </li>
                                <li className="flex justify-between items-center text-[10px] text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-1.5 rounded">
                                    <span className="truncate pr-2 font-medium">3. Bolkerstraße</span>
                                    <span className="font-bold">1</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* 7. Active BOLO (Fahndung) Ticker - Fixed Bottom */}
                <div className="shrink-0 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900 rounded-xl p-3 flex items-center gap-3">
                    <div className="flex flex-col items-center justify-center gap-1 shrink-0 px-2 border-r border-red-200 dark:border-red-800">
                        <span className="material-symbols-outlined text-red-600 text-xl animate-pulse">warning</span>
                        <span className="text-[9px] font-black text-red-600 uppercase">BOLO</span>
                    </div>
                    <div className="overflow-hidden relative h-8 flex-1">
                        <div className="absolute w-full animate-[slideUp_10s_infinite_linear]">
                            <div className="h-8 flex flex-col justify-center">
                                <span className="text-[10px] font-bold text-red-800 dark:text-red-300 truncate">PKW VW Golf schwarz (D-XY 123) nach Unfallflucht</span>
                            </div>
                            <div className="h-8 flex flex-col justify-center">
                                <span className="text-[10px] font-bold text-red-800 dark:text-red-300 truncate">Person vermisst: Herr Müller (82), orientierungslos</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
      </div>
    </section>
  );
};
