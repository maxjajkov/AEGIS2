
import React, { useState, useEffect } from 'react';
import { Case } from '../../types';

interface OpenMeasuresProps {
  onSelectCase: (c: Case) => void;
  cases: Case[];
}

type MeasureType = 'CUSTODY' | 'SEIZURE' | 'OBSERVATION' | 'TRANSPORT';

interface Measure {
    id: string;
    caseId: string;
    caseNumber: string;
    type: MeasureType;
    status: 'ACTIVE' | 'PENDING_PICKUP' | 'SCHEDULED';
    subjectName: string;
    subjectRole: string; // e.g. "Betroffener", "Beschuldigter"
    startTime: string;
    description: string;
    instructions: string;
    location: string; // Cell number or Storage location
    officer: string;
}

// Static Mocks ONLY for Custody/Observation (as requested to keep these mocked for now)
const STATIC_OTHER_MOCKS: Measure[] = [
    {
        id: 'm-001',
        caseId: '105',
        caseNumber: '2024-NRW-DE-1234-567-005',
        type: 'CUSTODY',
        status: 'ACTIVE',
        subjectName: 'Kowalski, Jan',
        subjectRole: 'Betroffener (IG)',
        startTime: new Date(Date.now() - 1000 * 60 * 135).toISOString(), // 2h 15m ago
        description: 'Ingewahrsamnahme zur Ausnüchterung / Verhinderung weiterer Straftaten.',
        instructions: 'Gewahrsamsfähigkeit ärztlich bescheinigt. Regelmäßige Kontrolle (15 Min).',
        location: 'Zelle 3',
        officer: 'PHK Wagner'
    },
    {
        id: 'm-004',
        caseId: '107',
        caseNumber: '2024-NRW-DE-1234-567-007',
        type: 'OBSERVATION',
        status: 'ACTIVE',
        subjectName: 'Objekt: Synagoge',
        subjectRole: 'Objektschutz',
        startTime: new Date().toISOString(),
        description: 'Erhöhte Bestreifung aufgrund aktueller Lagebeurteilung.',
        instructions: 'Im Rahmen der Streife min. 1x pro Stunde anfahren und dokumentieren.',
        location: 'Münsterstr.',
        officer: 'DGL'
    },
    {
        id: 'm-006',
        caseId: '109',
        caseNumber: '2024-NRW-DE-1234-567-009',
        type: 'CUSTODY',
        status: 'ACTIVE',
        subjectName: 'Mustermann, Max',
        subjectRole: 'Beschuldigter',
        startTime: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        description: 'Vorläufige Festnahme nach Ladendiebstahl (Widerstand).',
        instructions: 'ED-Behandlung noch offen. Vernehmung geplant.',
        location: 'Zelle 1',
        officer: 'POM Klein'
    }
];

export const OpenMeasures: React.FC<OpenMeasuresProps> = ({ onSelectCase, cases }) => {
  const [activeTab, setActiveTab] = useState<'ALL' | MeasureType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [, setTick] = useState(0);

  // Extract real Seizures directly from props on every render to ensure freshness
  const realMeasures: Measure[] = [];
  
  cases.forEach(c => {
      if (c.seizures && c.seizures.length > 0) {
          c.seizures.forEach(s => {
              // Find owner name if available
              let subjName = 'Unbekannt';
              let subjRole = 'Betroffener';
              
              if (s.ownerId) {
                  const person = c.people?.find(p => p.id === s.ownerId);
                  if (person) {
                      subjName = `${person.lastName}, ${person.firstName}`;
                      subjRole = person.role;
                  }
              }

              // Determine status for dashboard based on Seizure status
              let dashStatus: Measure['status'] = 'ACTIVE';
              if (s.status === 'Durchgeführt') dashStatus = 'PENDING_PICKUP'; // Holding phase
              if (s.status === 'Geplant') dashStatus = 'SCHEDULED';
              
              // Skip cancelled items
              if (s.status === 'Abgebrochen') return; 

              // Build instructions dynamically based on judicial status
              let instructions = 'Verwahrung / Asservierung prüfen.';
              if (s.judicialStatus === 'Ausstehend') instructions = '⚠️ Richterl. Bestätigung (§ 98 Abs. 2 StPO) beantragen/prüfen.';
              if (s.judicialStatus === 'Bestätigt') instructions = 'Beschluss liegt vor. Asservierung oder Verwertung einleiten.';
              if (s.judicialStatus === 'Abgelehnt') instructions = '❌ HERAUSGABE vorbereiten (Beschluss abgelehnt).';
              if (s.judicialStatus === 'Nicht erforderlich') instructions = 'Asservierung abschließen.';

              realMeasures.push({
                  id: s.id,
                  caseId: c.id,
                  caseNumber: c.number,
                  type: 'SEIZURE',
                  status: dashStatus,
                  subjectName: subjName,
                  subjectRole: subjRole,
                  startTime: `${s.date}T${s.time}`, // Combine to approximate ISO
                  description: `${s.reason}: ${s.description || 'Keine Details'}`,
                  instructions: instructions,
                  location: s.location || 'Kein Ort',
                  officer: s.official || 'Unbekannt'
              });
          });
      }
  });

  // Combine Static Mocks (Custody) + Real Data (Seizures)
  const allMeasures = [...STATIC_OTHER_MOCKS, ...realMeasures];

  // Timer Update Logic for Live Duration
  useEffect(() => {
      const timer = setInterval(() => setTick(t => t + 1), 60000); // Update every minute
      return () => clearInterval(timer);
  }, []);

  const getDurationString = (startTime: string) => {
      try {
        const start = new Date(startTime).getTime();
        const now = new Date().getTime();
        if (isNaN(start)) return startTime; 
        
        const diffMin = Math.floor((now - start) / 60000);
        const h = Math.floor(diffMin / 60);
        const m = diffMin % 60;
        
        // If date is in the future or invalid, just show date
        if (diffMin < 0) return new Date(startTime).toLocaleDateString('de-DE');

        return `${h} Std ${m} Min`;
      } catch {
        return startTime;
      }
  };

  const getMeasureStyle = (type: MeasureType) => {
      switch(type) {
          case 'CUSTODY': return {
              bg: 'bg-red-50 dark:bg-red-900/10',
              border: 'border-red-200 dark:border-red-900',
              iconBg: 'bg-red-100 dark:bg-red-800',
              iconColor: 'text-red-600 dark:text-red-200',
              icon: 'lock',
              label: 'Gewahrsam'
          };
          case 'SEIZURE': return {
              bg: 'bg-blue-50 dark:bg-blue-900/10',
              border: 'border-blue-200 dark:border-blue-900',
              iconBg: 'bg-blue-100 dark:bg-blue-800',
              iconColor: 'text-blue-600 dark:text-blue-200',
              icon: 'inventory_2',
              label: 'Sicherstellung'
          };
          case 'OBSERVATION': return {
              bg: 'bg-purple-50 dark:bg-purple-900/10',
              border: 'border-purple-200 dark:border-purple-900',
              iconBg: 'bg-purple-100 dark:bg-purple-800',
              iconColor: 'text-purple-600 dark:text-purple-200',
              icon: 'visibility',
              label: 'Überwachung'
          };
          default: return {
              bg: 'bg-gray-50',
              border: 'border-gray-200',
              iconBg: 'bg-gray-200',
              iconColor: 'text-gray-600',
              icon: 'info',
              label: 'Sonstiges'
          };
      }
  };

  const filteredMeasures = allMeasures.filter(m => {
      const matchesTab = activeTab === 'ALL' || m.type === activeTab;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
          m.subjectName.toLowerCase().includes(searchLower) ||
          m.caseNumber.toLowerCase().includes(searchLower) ||
          m.description.toLowerCase().includes(searchLower) ||
          m.location.toLowerCase().includes(searchLower);
      
      return matchesTab && matchesSearch;
  });

  const getCount = (type: MeasureType) => allMeasures.filter(m => m.type === type).length;

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="px-8 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-3xl">task</span>
                Offene Maßnahmen
            </h1>
            <p className="text-sm text-gray-500 mt-1 ml-11">Schichtübergreifende Aufgaben und aktive Zustände</p>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Search Bar */}
             <div className="relative w-64">
                <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400 text-lg">search</span>
                <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Suche..." 
                    className="w-full pl-9 pr-4 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-primary/20"
                />
             </div>
             <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors">
                 <span className="material-symbols-outlined text-sm">print</span> PROTOKOLL
             </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 gap-1 overflow-x-auto">
            <button 
                onClick={() => setActiveTab('ALL')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'ALL' ? 'border-primary text-primary bg-white dark:bg-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Alle <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-[10px]">{allMeasures.length}</span>
            </button>
            <button 
                onClick={() => setActiveTab('CUSTODY')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'CUSTODY' ? 'border-red-500 text-red-600 bg-white dark:bg-gray-900' : 'border-transparent text-gray-500 hover:text-red-600'}`}
            >
                Gewahrsam <span className={`px-1.5 py-0.5 rounded text-[10px] ${activeTab === 'CUSTODY' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{getCount('CUSTODY')}</span>
            </button>
            <button 
                onClick={() => setActiveTab('SEIZURE')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'SEIZURE' ? 'border-blue-500 text-blue-600 bg-white dark:bg-gray-900' : 'border-transparent text-gray-500 hover:text-blue-600'}`}
            >
                Sicherstellung <span className={`px-1.5 py-0.5 rounded text-[10px] ${activeTab === 'SEIZURE' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{getCount('SEIZURE')}</span>
            </button>
            <button 
                onClick={() => setActiveTab('OBSERVATION')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'OBSERVATION' ? 'border-purple-500 text-purple-600 bg-white dark:bg-gray-900' : 'border-transparent text-gray-500 hover:text-purple-600'}`}
            >
                Überwachung <span className={`px-1.5 py-0.5 rounded text-[10px] ${activeTab === 'OBSERVATION' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>{getCount('OBSERVATION')}</span>
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 pt-4 custom-scrollbar">
        {filteredMeasures.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
                <span className="material-symbols-outlined text-4xl mb-2">filter_list_off</span>
                <p className="text-sm">Keine Maßnahmen gefunden.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                {filteredMeasures.map(m => {
                    const style = getMeasureStyle(m.type);
                    return (
                        <div key={m.id} className={`flex flex-col rounded-lg border shadow-sm transition-all hover:shadow-md bg-white dark:bg-gray-800 ${style.border}`}>
                            {/* Compact Header */}
                            <div className={`px-4 py-3 border-b flex justify-between items-start ${style.bg} border-inherit`}>
                                <div className="flex items-start gap-3">
                                    <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconBg} ${style.iconColor}`}>
                                        <span className="material-symbols-outlined text-lg">{style.icon}</span>
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <h3 className="font-bold text-gray-900 dark:text-white uppercase tracking-wide text-[10px]">{style.label}</h3>
                                            {m.type === 'CUSTODY' && (
                                                <span className="px-1.5 py-[1px] bg-red-600 text-white text-[9px] font-bold rounded animate-pulse">AKTIV</span>
                                            )}
                                        </div>
                                        <p className="text-sm font-extrabold text-gray-900 dark:text-white leading-tight truncate pr-2">{m.subjectName}</p>
                                        <p className="text-[10px] text-gray-500 font-medium">{m.subjectRole}</p>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    {m.type === 'CUSTODY' ? (
                                        <div className="text-red-600 font-mono font-bold text-sm">{getDurationString(m.startTime)}</div>
                                    ) : (
                                        <div className="text-gray-500 text-[10px]">
                                            {m.startTime.includes('T') ? new Date(m.startTime).toLocaleDateString('de-DE') : m.startTime}
                                        </div>
                                    )}
                                    <div className="text-[9px] font-mono text-gray-400 mt-0.5">{m.id}</div>
                                </div>
                            </div>

                            {/* Compact Content */}
                            <div className="p-4 flex-1 flex flex-col gap-3">
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div>
                                        <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Vorgang</span>
                                        <button 
                                            onClick={() => onSelectCase({ id: m.caseId, number: m.caseNumber, delict: '...', delictIcon: 'folder', status: 'In Bearbeitung', statusColor: 'yellow', agent: m.officer, priority: 'Normal', lastUpdate: '' })}
                                            className="font-mono text-primary hover:underline text-[10px] truncate block w-full text-left"
                                            title={m.caseNumber}
                                        >
                                            {m.caseNumber}
                                        </button>
                                    </div>
                                    <div>
                                        <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Ort / Lagerung</span>
                                        <div className="font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1 text-[10px]">
                                            <span className="material-symbols-outlined text-[12px]">location_on</span> {m.location}
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-100 dark:border-gray-700">
                                    <p className="text-[11px] text-gray-700 dark:text-gray-300 leading-snug line-clamp-2" title={m.description}>{m.description}</p>
                                </div>

                                <div>
                                    <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Anweisung / To-Do</span>
                                    <div className="flex items-start gap-1.5 text-[11px] font-medium text-gray-800 dark:text-gray-200">
                                        <span className="material-symbols-outlined text-primary text-sm mt-0.5">arrow_right_alt</span>
                                        <span className="line-clamp-2">{m.instructions}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Compact Actions Footer */}
                            <div className="px-4 py-3 bg-gray-50/50 dark:bg-gray-900/30 border-t border-gray-100 dark:border-gray-700 flex gap-2">
                                {m.type === 'CUSTODY' && (
                                    <>
                                        <button className="flex-1 h-8 bg-white border border-gray-300 text-gray-700 text-[10px] font-bold rounded hover:bg-gray-50 flex items-center justify-center gap-1">
                                            <span className="material-symbols-outlined text-sm">medical_services</span> ARZT
                                        </button>
                                        <button className="flex-1 h-8 bg-red-600 text-white text-[10px] font-bold rounded hover:bg-red-700 flex items-center justify-center gap-1 shadow-sm">
                                            <span className="material-symbols-outlined text-sm">lock_open</span> ENTLASSEN
                                        </button>
                                    </>
                                )}
                                {m.type === 'SEIZURE' && (
                                    <button className="flex-1 h-8 bg-blue-600 text-white text-[10px] font-bold rounded hover:bg-blue-700 flex items-center justify-center gap-1 shadow-sm">
                                        <span className="material-symbols-outlined text-sm">call_made</span> HERAUSGABE
                                    </button>
                                )}
                                {m.type === 'OBSERVATION' && (
                                    <button className="flex-1 h-8 bg-purple-600 text-white text-[10px] font-bold rounded hover:bg-purple-700 flex items-center justify-center gap-1 shadow-sm">
                                        <span className="material-symbols-outlined text-sm">edit_note</span> BERICHT
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
      </div>
    </section>
  );
};
