import React, { useState, useEffect } from 'react';
import { ResearchContextData } from '../../types';

// Mock Interfaces for Search Results
interface SearchResult {
    id: string;
    type: 'PERSON' | 'VEHICLE' | 'LOCATION' | 'CASE';
    title: string;
    subtitle: string;
    description: string;
    sources: string[]; 
    confidence: number;
    tags?: string[];
    metadata?: Record<string, string>;
}

const MOCK_RESULTS: SearchResult[] = [
    {
        id: 'res-1',
        type: 'PERSON',
        title: 'Müller, Jasmin',
        subtitle: 'Geb. 28.01.2002 in Köln',
        description: 'Person im System bekannt. Aktuelle Meldeanschrift in Mayen. Keine offenen Haftbefehle oder Ausschreibungen.',
        sources: ['EMA', 'INPOL'],
        confidence: 100,
        tags: ['Identifiziert', 'Unbescholten'],
        metadata: {
            'Geburtsdatum': '28.01.2002',
            'Meldeanschrift': 'Koblenzer Str. 12, 56727 Mayen'
        }
    },
    {
        id: 'res-2',
        type: 'PERSON',
        title: 'Hammlet, Martin',
        subtitle: 'Geb. 01.02.1996 in Hamburg',
        description: 'Person mehrfach polizeilich in Erscheinung getreten (BTM, Eigentum). Führerschein wurde 2023 sichergestellt.',
        sources: ['EMA', 'INPOL', 'Vorgang'],
        confidence: 100,
        tags: ['Identifiziert', 'BTM-Konsument'],
        metadata: {
            'Geburtsdatum': '01.02.1996',
            'Führerschein': 'Entzogen / Sichergestellt'
        }
    },
    {
        id: 'res-3',
        type: 'VEHICLE',
        title: 'BMW X3 (Silber)',
        subtitle: 'MY-X 543',
        description: 'Fahrzeug zugelassen auf Martin Hammlet. Versicherungsstatus: Versichert. Hauptuntersuchung gültig bis 04/2025.',
        sources: ['ZEVIS'],
        confidence: 100,
        tags: ['Halter: M. Hammlet', 'Versichert'],
        metadata: {
            'FIN': 'WBX000129994...',
            'Erstzulassung': '15.03.2019'
        }
    }
];

export const AVAILABLE_SYSTEMS = [
    { id: 'AEGIS', label: 'AEGIS (Intern)', icon: 'shield' },
    { id: 'INPOL', label: 'INPOL (Polizei)', icon: 'local_police' },
    { id: 'ZEVIS', label: 'ZEVIS (Verkehr)', icon: 'commute' },
    { id: 'EMA', label: 'EMA (Einwohnermeldeamt)', icon: 'person_pin' },
    { id: 'AZR', label: 'AZR (Ausländerregister)', icon: 'public' },
    { id: 'SIS', label: 'SIS (Schengen)', icon: 'language' },
    { id: 'NWR', label: 'NWR (Waffenregister)', icon: 'security' },
    { id: 'RTK', label: 'RTK (Telekom.)', icon: 'router', restricted: true },
    { id: 'ASTA', label: 'ASTA (Telemedien)', icon: 'cloud_download', restricted: true },
];

interface SmartSearchProps {
    contextData: ResearchContextData | null;
}

export const SmartSearch: React.FC<SmartSearchProps> = ({ contextData }) => {
  // Empty initial query
  const [query, setQuery] = useState('');
  const [searchState, setSearchState] = useState<'IDLE' | 'SEARCHING' | 'RESULTS'>('IDLE');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [analyzedEntities, setAnalyzedEntities] = useState<{type: string, value: string, icon: string, color: string}[]>([]);
  const [activeSources, setActiveSources] = useState<string[]>([]);
  const [selectedSystems, setSelectedSystems] = useState<string[]>([]);

  // Initialize selected systems based on availability
  useEffect(() => {
      const allowed = AVAILABLE_SYSTEMS.filter(sys => {
          if (sys.restricted) {
              return contextData?.anlass === 'Ermittlung (Cybercrime)';
          }
          return true;
      }).map(s => s.id);
      setSelectedSystems(allowed);
  }, [contextData]);

  // Live Extraction Logic
  useEffect(() => {
      const entities: {type: string, value: string, icon: string, color: string}[] = [];
      
      // 1. Extract Vehicles (Pattern: XX-XX 1234 or XX-X 1234 without spaces sometimes)
      const vehicleRegex = /[A-Z]{1,3}-[A-Z]{1,2} ?\d{1,4}/g;
      const vehicles = query.match(vehicleRegex);
      if (vehicles) {
          vehicles.forEach(v => {
              entities.push({ 
                  type: 'Fahrzeug / Kennzeichen', 
                  value: v.toUpperCase(), 
                  icon: 'directions_car',
                  color: 'text-blue-700 bg-blue-50 border-blue-200' 
              });
          });
      }

      // 2. Extract Persons with DOB (Pattern: Name, Vorname ... DD.MM.YYYY)
      const personRegex = /([A-ZÄÖÜ][a-zäöüß]+), ([A-ZÄÖÜ][a-zäöüß]+).*?(\d{2}\.\d{2}\.\d{4})/g;
      const matches = Array.from(query.matchAll(personRegex));
      
      for (const m of matches) {
           entities.push({ 
              type: 'Person (Volle Daten)', 
              value: `${m[1]}, ${m[2]} (${m[3]})`, 
              icon: 'person',
              color: 'text-green-700 bg-green-50 border-green-200' 
          });
      }

      setAnalyzedEntities(entities);
  }, [query]);

  const toggleSystem = (id: string) => {
      setSelectedSystems(prev => 
          prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
      );
  };

  const handleSearch = (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!query.trim()) return;

      setSearchState('SEARCHING');
      setActiveSources([]);
      
      // Simulate System Querying only for selected systems
      const systemsToQuery = selectedSystems;
      let sysIndex = 0;
      const sysInterval = setInterval(() => {
          if (sysIndex >= systemsToQuery.length) {
              clearInterval(sysInterval);
              setResults(MOCK_RESULTS); 
              setSearchState('RESULTS');
          } else {
              setActiveSources(prev => [...prev, systemsToQuery[sysIndex]]);
              sysIndex++;
          }
      }, 150);
  };

  const getSourceColor = (source: string) => {
      switch(source) {
          case 'EMA': return 'bg-green-100 text-green-700 border-green-200';
          case 'INPOL': return 'bg-red-100 text-red-700 border-red-200';
          case 'ZEVIS': return 'bg-orange-100 text-orange-700 border-orange-200';
          case 'Vorgang': return 'bg-blue-100 text-blue-700 border-blue-200';
          default: return 'bg-gray-100 text-gray-700 border-gray-200';
      }
  };

  const getIconForType = (type: string) => {
      switch(type) {
          case 'PERSON': return 'person';
          case 'VEHICLE': return 'directions_car';
          case 'CASE': return 'folder_shared';
          case 'LOCATION': return 'location_on';
          case 'ITEM': return 'devices';
          default: return 'search';
      }
  };

  return (
    <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20 relative overflow-hidden">
        
        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                
                <div className="grid grid-cols-12 gap-8">
                    
                    {/* LEFT COLUMN: Input & Extraction */}
                    <div className="col-span-12 lg:col-span-7 space-y-6">
                        {/* SEARCH INPUT AREA */}
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-all focus-within:shadow-md focus-within:border-primary/50 relative">
                            <div className="p-1">
                                <div className="flex items-start">
                                    <div className="p-5 text-gray-400">
                                        <span className="material-symbols-outlined text-2xl">manage_search</span>
                                    </div>
                                    <textarea 
                                        className="w-full bg-transparent border-none focus:ring-0 text-xl font-medium text-gray-900 dark:text-white placeholder-gray-400 resize-none py-5 pr-5 leading-relaxed h-48"
                                        placeholder="Geben Sie hier Ihren Sachverhalt im Fließtext ein. Das System extrahiert automatisch relevante Entitäten..."
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        spellCheck={false}
                                    />
                                </div>
                            </div>
                            
                            {/* Toolbar */}
                            <div className="bg-gray-50/50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 px-4 py-3 flex justify-end gap-2">
                                {query && (
                                    <button 
                                        onClick={() => { setQuery(''); setAnalyzedEntities([]); setSearchState('IDLE'); }} 
                                        className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                    >
                                        LÖSCHEN
                                    </button>
                                )}
                                <button 
                                    onClick={handleSearch}
                                    className="px-6 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-base">search</span>
                                    PRÜFEN
                                </button>
                            </div>
                        </div>

                        {/* Extracted Entities List */}
                        {analyzedEntities.length > 0 && (
                            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Erkannte Parameter</h3>
                                <div className="space-y-2">
                                    {analyzedEntities.map((ent, i) => (
                                        <div key={i} className={`flex items-center gap-4 p-3 bg-white dark:bg-gray-900 rounded-lg border shadow-sm transition-all hover:scale-[1.01] ${ent.color}`}>
                                            <div className="size-10 rounded-full bg-white/50 flex items-center justify-center shrink-0 border border-black/5">
                                                <span className="material-symbols-outlined text-lg opacity-80">{ent.icon}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-[10px] font-bold uppercase opacity-70 tracking-wider mb-0.5">{ent.type}</div>
                                                <div className="text-base font-bold truncate">{ent.value}</div>
                                            </div>
                                            <div className="text-green-600">
                                                <span className="material-symbols-outlined">check_circle</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: Systems */}
                    <div className="col-span-12 lg:col-span-5">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden h-full flex flex-col">
                            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Abfrage-Systeme</h3>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => setSelectedSystems(AVAILABLE_SYSTEMS.filter(s => !s.restricted || contextData?.anlass === 'Ermittlung (Cybercrime)').map(s => s.id))}
                                        className="text-[10px] font-bold text-primary hover:underline"
                                    >
                                        Alle
                                    </button>
                                    <span className="text-gray-300">|</span>
                                    <button 
                                        onClick={() => setSelectedSystems([])}
                                        className="text-[10px] font-bold text-gray-500 hover:text-gray-700 hover:underline"
                                    >
                                        Keine
                                    </button>
                                </div>
                            </div>
                            <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
                                <div className="grid grid-cols-1 gap-2">
                                    {AVAILABLE_SYSTEMS.map(sys => {
                                        const isDisabled = sys.restricted && contextData?.anlass !== 'Ermittlung (Cybercrime)';
                                        const isSelected = selectedSystems.includes(sys.id) && !isDisabled;
                                        
                                        return (
                                            <div 
                                                key={sys.id} 
                                                onClick={() => !isDisabled && toggleSystem(sys.id)}
                                                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                                                    isDisabled 
                                                    ? 'bg-gray-50 dark:bg-gray-800 border-transparent opacity-50 cursor-not-allowed'
                                                    : isSelected 
                                                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 cursor-pointer' 
                                                        : 'bg-transparent border-transparent hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer'
                                                }`}
                                            >
                                                <div className={`size-5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'}`}>
                                                    {isSelected && <span className="material-symbols-outlined text-white text-sm font-bold">check</span>}
                                                </div>
                                                <div className="flex-1">
                                                    <span className={`text-sm font-bold ${isSelected ? 'text-gray-900 dark:text-white' : 'text-gray-500'}`}>{sys.label}</span>
                                                </div>
                                                <span className={`material-symbols-outlined text-lg ${isSelected ? 'text-blue-500' : 'text-gray-300'}`}>{sys.icon}</span>
                                                {isDisabled && <span className="material-symbols-outlined text-gray-300 text-sm">lock</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="p-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/30 text-center">
                                <span className="text-[10px] text-gray-400">
                                    {selectedSystems.length} Systeme aktiv
                                </span>
                            </div>
                        </div>
                    </div>

                </div>

                {/* SEARCHING STATE */}
                {searchState === 'SEARCHING' && (
                    <div className="flex flex-col items-center py-12 animate-in fade-in duration-300 border-t border-gray-200 dark:border-gray-800 mt-8">
                        <div className="flex flex-col items-center gap-4 mb-6">
                            <div className="size-8 border-2 border-gray-200 border-t-primary rounded-full animate-spin"></div>
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Gleiche Datenbestände ab...</span>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3 max-w-4xl">
                            {activeSources.map((src, idx) => (
                                <div key={src} className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-sm animate-in zoom-in slide-in-from-bottom-2 duration-300">
                                    <span className="material-symbols-outlined text-green-500 text-sm">check_circle</span>
                                    <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300">{src}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* RESULTS STATE */}
                {searchState === 'RESULTS' && (
                    <div className="grid grid-cols-1 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 border-t border-gray-200 dark:border-gray-700 pt-8">
                        
                        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-2">
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Gefundene Objekte</h3>
                            <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded">
                                {results.length} Treffer
                            </span>
                        </div>
                        
                        {results.map(result => (
                            <div key={result.id} className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:border-primary/30 transition-all group flex gap-4 items-start">
                                {/* Icon Box */}
                                <div className="size-12 rounded bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 flex items-center justify-center shrink-0 border border-gray-100 dark:border-gray-700">
                                    <span className="material-symbols-outlined text-2xl">{getIconForType(result.type)}</span>
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{result.title}</h4>
                                            <p className="text-xs text-gray-500">{result.subtitle}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {result.tags?.map(tag => (
                                                <span key={tag} className="text-[9px] font-bold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700">
                                                    {tag}
                                                </span>
                                            ))}
                                            <span className="bg-green-50 text-green-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-green-100">
                                                {result.confidence}% Match
                                            </span>
                                        </div>
                                    </div>

                                    {/* Sources */}
                                    <div className="flex gap-1 mb-3">
                                        {result.sources.map(src => (
                                            <span key={src} className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase ${getSourceColor(src)}`}>
                                                {src}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Description */}
                                    <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded text-xs text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-800 mb-3">
                                        {result.description}
                                    </div>

                                    {/* Metadata Grid */}
                                    {result.metadata && (
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                                            {Object.entries(result.metadata).map(([key, val]) => (
                                                <div key={key} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded">
                                                    <div className="text-[9px] text-gray-400 uppercase font-bold">{key}</div>
                                                    <div className="text-[10px] font-medium text-gray-800 dark:text-gray-200 truncate" title={val}>{val}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <button className="px-3 py-1.5 bg-primary text-white text-[10px] font-bold rounded hover:bg-primary/90 transition-colors flex items-center gap-1 shadow-sm">
                                            <span className="material-symbols-outlined text-xs">add</span> ÜBERNEHMEN
                                        </button>
                                        <button className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-[10px] font-bold rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                            DETAILS
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        
                        <div className="text-center pt-4">
                            <button className="text-xs font-bold text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1 mx-auto">
                                <span className="material-symbols-outlined text-sm">expand_more</span>
                                MEHR ERGEBNISSE LADEN
                            </button>
                        </div>

                    </div>
                )}
            </div>
        </div>
    </div>
  );
};