import React, { useState, useEffect } from 'react';
import { ResearchContextData } from '../../types';

interface RtkSearchProps {
    contextData?: ResearchContextData | null;
    onUpdateContext?: () => void;
}

export const RtkSearch: React.FC<RtkSearchProps> = ({ contextData, onUpdateContext }) => {
  const [searchType, setSearchType] = useState<'IP' | 'PHONE'>('IP');
  
  // Form State
  const [ip, setIp] = useState('');
  const [port, setPort] = useState('');
  const [phone, setPhone] = useState('');
  // Default to current time, ISO format for input[type="datetime-local"] requires YYYY-MM-DDThh:mm
  const [timestamp, setTimestamp] = useState(new Date().toISOString().slice(0, 16));
  
  // Detection State
  const [detectedProvider, setDetectedProvider] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);

  // Authorization Check
  const isAuthorized = contextData?.anlass === 'Ermittlung (Cybercrime)';

  // Simulate Provider Detection Logic
  useEffect(() => {
      const input = searchType === 'IP' ? ip : phone;
      
      if (input.length < 3) {
          setDetectedProvider(null);
          return;
      }

      setIsDetecting(true);
      const timer = setTimeout(() => {
          setIsDetecting(false);
          if (searchType === 'IP') {
              if (input.startsWith('84') || input.startsWith('91')) setDetectedProvider('Telekom Deutschland GmbH');
              else if (input.startsWith('172') || input.startsWith('10')) setDetectedProvider('Vodafone GmbH');
              else if (input.includes(':')) setDetectedProvider('Deutsche Glasfaser Wholesale GmbH (IPv6)');
              else setDetectedProvider('Telefónica Germany GmbH & Co. OHG');
          } else {
              if (input.startsWith('017') || input.startsWith('015')) setDetectedProvider('Telekom Deutschland GmbH');
              else if (input.startsWith('016')) setDetectedProvider('Vodafone GmbH');
              else if (input.startsWith('0211')) setDetectedProvider('NetCologne GmbH');
              else setDetectedProvider('1&1 Telecommunication SE');
          }
      }, 600); // Simulate network delay

      return () => clearTimeout(timer);
  }, [ip, phone, searchType]);

  // Blocked UI
  if (!isAuthorized) {
      return (
          <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20 items-center justify-center p-8">
              <div className="text-center max-w-lg bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-xl border border-red-100 dark:border-red-900/30">
                  <div className="size-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <span className="material-symbols-outlined text-4xl text-red-500">lock</span>
                  </div>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Zugriff verweigert</h2>
                  <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                      Der Zugriff auf das <strong>RTK (Register für Telekommunikationskennungen)</strong> ist im aktuellen Erhebungskontext nicht gestattet. 
                      Für diese Abfrage ist zwingend der Anlass <span className="font-bold text-gray-700 dark:text-gray-300">"Ermittlung (Cybercrime)"</span> erforderlich.
                  </p>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700 mb-6 text-left">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Aktueller Kontext</p>
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{contextData?.anlass || 'Kein Kontext gewählt'}</p>
                  </div>

                  <button 
                      onClick={onUpdateContext}
                      className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                      <span className="material-symbols-outlined">edit_note</span>
                      ERHEBUNGSKONTEXT ANPASSEN
                  </button>
              </div>
          </div>
      );
  }

  return (
    <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <div className="max-w-4xl mx-auto">
                
                {/* Header */}
                <div className="mb-8 flex items-center gap-4">
                    <div className="size-12 bg-blue-600 rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-2xl">router</span>
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-none">RTK</h2>
                        <p className="text-sm text-gray-500 mt-1">Register für Telekommunikationskennungen (BNetzA)</p>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Main Form */}
                    <div className="col-span-12 lg:col-span-8">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col min-h-[450px]">
                            
                            {/* Tabs */}
                            <div className="flex border-b border-gray-100 dark:border-gray-800 p-2 gap-2 bg-gray-50/50 dark:bg-gray-800/50">
                                <button 
                                    onClick={() => { setSearchType('IP'); setPhone(''); setDetectedProvider(null); }}
                                    className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                                        searchType === 'IP' 
                                        ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm ring-1 ring-black/5' 
                                        : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-lg">lan</span> IP-Adresse
                                </button>
                                <button 
                                    onClick={() => { setSearchType('PHONE'); setIp(''); setPort(''); setDetectedProvider(null); }}
                                    className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                                        searchType === 'PHONE' 
                                        ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm ring-1 ring-black/5' 
                                        : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-lg">call</span> Rufnummer
                                </button>
                            </div>

                            <div className="p-8 space-y-8">
                                
                                {/* Input Area based on Type */}
                                {searchType === 'IP' ? (
                                    <div className="animate-in fade-in slide-in-from-left-2 duration-300 grid grid-cols-12 gap-4">
                                        <div className="col-span-8">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">IPv4 / IPv6 Adresse <span className="text-red-500">*</span></label>
                                            <input 
                                                autoFocus
                                                placeholder="z.B. 84.112.55.12" 
                                                className="w-full text-lg font-mono font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                                value={ip}
                                                onChange={e => setIp(e.target.value)}
                                            />
                                        </div>
                                        <div className="col-span-4">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Port (Optional)</label>
                                            <input 
                                                placeholder="8080" 
                                                className="w-full text-lg font-mono font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800"
                                                value={port}
                                                onChange={e => setPort(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="animate-in fade-in slide-in-from-right-2 duration-300">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Rufnummer (MSISDN) <span className="text-red-500">*</span></label>
                                        <input 
                                            autoFocus
                                            placeholder="+49 171 ..." 
                                            className="w-full text-2xl font-mono font-bold border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                            value={phone}
                                            onChange={e => setPhone(e.target.value)}
                                        />
                                    </div>
                                )}

                                {/* Date/Time Selection */}
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                                        Zeitpunkt der Nutzung (UTC) <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input 
                                            type="datetime-local" 
                                            className="w-full text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-800"
                                            value={timestamp}
                                            onChange={e => setTimestamp(e.target.value)}
                                        />
                                        <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400 pointer-events-none">schedule</span>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1.5 flex items-center gap-1">
                                        <span className="material-symbols-outlined text-xs">info</span>
                                        Zeitstempel ist essenziell für die Zuordnung dynamischer IP-Adressen.
                                    </p>
                                </div>

                                {/* Provider Detection Result */}
                                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 transition-all">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            Zuständiger Anbieter (Erkannt)
                                        </span>
                                        {isDetecting && <span className="text-[9px] text-blue-600 animate-pulse font-bold">PRÜFE...</span>}
                                    </div>
                                    
                                    <div className="flex items-center gap-3 mt-2">
                                        <div className={`size-10 rounded-lg flex items-center justify-center transition-colors ${detectedProvider ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-gray-200 text-gray-400 dark:bg-gray-700'}`}>
                                            <span className="material-symbols-outlined">dns</span>
                                        </div>
                                        {detectedProvider ? (
                                            <div className="animate-in slide-in-from-bottom-1 fade-in duration-300">
                                                <div className="text-sm font-black text-gray-900 dark:text-white leading-tight">{detectedProvider}</div>
                                                <div className="text-[10px] text-green-600 font-bold flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-[10px]">verified</span> Verifiziert via Routing-Tabelle
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-sm text-gray-400 italic">
                                                Geben Sie Daten ein, um den Netzbetreiber zu ermitteln.
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>

                            <div className="mt-auto p-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-gray-50/30 dark:bg-gray-900/30">
                                <button className="px-6 py-3 text-gray-500 font-bold text-xs hover:text-gray-700 transition-colors">
                                    ZURÜCKSETZEN
                                </button>
                                <button 
                                    className={`px-8 py-3 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center gap-2 ${
                                        detectedProvider 
                                        ? 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02]' 
                                        : 'bg-gray-300 cursor-not-allowed text-gray-500'
                                    }`}
                                    disabled={!detectedProvider}
                                >
                                    <span className="material-symbols-outlined text-xl">search</span>
                                    BESTANDSDATEN ABFRAGEN
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Info Panel */}
                    <div className="col-span-12 lg:col-span-4 space-y-4">
                        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                            <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest mb-4">Verfahrenshinweise</h3>
                            <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900 rounded-lg p-3 mb-4">
                                <p className="text-[10px] text-red-800 dark:text-red-300 leading-relaxed font-medium">
                                    <span className="material-symbols-outlined text-sm align-bottom mr-1">gavel</span>
                                    Abfrage gem. § 113 TKG / § 100j StPO.
                                    Erfordert Katalogstraftat oder Gefahr für Leib und Leben.
                                </p>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-1">Auskunftsumfang</h4>
                                    <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                                        <li className="flex gap-2">
                                            <span className="material-symbols-outlined text-sm text-green-500">check</span>
                                            Name und Anschrift des Inhabers
                                        </li>
                                        <li className="flex gap-2">
                                            <span className="material-symbols-outlined text-sm text-green-500">check</span>
                                            Vertragsbeginn
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-1">Nicht enthalten (Richtervorbehalt)</h4>
                                    <ul className="space-y-1 text-xs text-gray-400">
                                        <li className="flex gap-2">
                                            <span className="material-symbols-outlined text-sm">close</span>
                                            Verbindungsdaten (VDS)
                                        </li>
                                        <li className="flex gap-2">
                                            <span className="material-symbols-outlined text-sm">close</span>
                                            Standortdaten (Funkzelle)
                                        </li>
                                        <li className="flex gap-2">
                                            <span className="material-symbols-outlined text-sm">close</span>
                                            PIN / PUK
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};