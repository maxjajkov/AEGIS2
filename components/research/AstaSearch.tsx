import React, { useState, useEffect } from 'react';
import { ResearchContextData } from '../../types';

interface AstaSearchProps {
    contextData?: ResearchContextData | null;
    onUpdateContext?: () => void;
}

// Data Structures
interface Provider {
    id: string;
    name: string;
    category: 'SOCIAL' | 'MESSENGER' | 'TECH' | 'FINANCE' | 'GAMING' | 'TRAVEL';
    icon: string;
    apps: string[];
}

const PROVIDERS: Provider[] = [
    { id: 'meta', name: 'Meta Platforms', category: 'SOCIAL', icon: 'public', apps: ['Facebook', 'Instagram', 'WhatsApp', 'Messenger'] },
    { id: 'google', name: 'Google LLC', category: 'TECH', icon: 'search', apps: ['Google Account', 'Gmail', 'YouTube', 'Google Pay', 'Maps'] },
    { id: 'apple', name: 'Apple Inc.', category: 'TECH', icon: 'phone_iphone', apps: ['Apple ID', 'iCloud', 'iMessage', 'FaceTime'] },
    { id: 'microsoft', name: 'Microsoft Corp.', category: 'TECH', icon: 'window', apps: ['Microsoft Account', 'Outlook/Hotmail', 'Skype', 'LinkedIn', 'Xbox Live'] },
    { id: 'tiktok', name: 'TikTok Technology', category: 'SOCIAL', icon: 'music_note', apps: ['TikTok'] },
    { id: 'x', name: 'X Corp (Twitter)', category: 'SOCIAL', icon: 'tag', apps: ['X (Twitter)'] },
    { id: 'telegram', name: 'Telegram Messenger', category: 'MESSENGER', icon: 'send', apps: ['Telegram'] },
    { id: 'snap', name: 'Snap Inc.', category: 'SOCIAL', icon: 'camera', apps: ['Snapchat'] },
    { id: 'paypal', name: 'PayPal Europe', category: 'FINANCE', icon: 'payments', apps: ['PayPal'] },
    { id: 'amazon', name: 'Amazon Europe', category: 'TECH', icon: 'shopping_cart', apps: ['Amazon Account', 'Prime Video', 'Twitch'] },
    { id: 'ebay', name: 'eBay GmbH', category: 'TECH', icon: 'sell', apps: ['eBay', 'eBay Kleinanzeigen'] },
    { id: 'sony', name: 'Sony Network', category: 'GAMING', icon: 'sports_esports', apps: ['PlayStation Network'] },
    { id: 'valve', name: 'Valve Corp.', category: 'GAMING', icon: 'videogame_asset', apps: ['Steam'] },
    { id: 'booking', name: 'Booking.com', category: 'TRAVEL', icon: 'hotel', apps: ['Booking.com'] },
    { id: 'airbnb', name: 'Airbnb', category: 'TRAVEL', icon: 'home_work', apps: ['Airbnb'] },
];

type DataType = 'INVENTORY' | 'TRAFFIC' | 'CONTENT';

interface Identifier {
    id: string;
    type: 'EMAIL' | 'PHONE' | 'USERNAME' | 'USER_ID' | 'REAL_NAME' | 'URL' | 'IBAN';
    value: string;
}

const LEGAL_BASES = [
    { id: '174tkg', label: '§ 174 TKG (Bestandsdaten / Manuell)', type: 'INVENTORY' },
    { id: '100j', label: '§ 100j StPO (Bestandsdaten Repressiv)', type: 'INVENTORY' },
    { id: '100g', label: '§ 100g StPO (Verkehrsdaten)', type: 'TRAFFIC' },
    { id: '100a', label: '§ 100a StPO (Inhaltsdaten / TKÜ)', type: 'CONTENT' },
    { id: 'gef', label: 'Polizeigesetz (Gefahrenabwehr)', type: 'ALL' },
];

const CONTENT_TYPES = [
    { id: 'MAILBOX', label: 'Postfach (E-Mails)', icon: 'mail' },
    { id: 'CHATS', label: 'Chats / Nachrichten', icon: 'chat' },
    { id: 'ADDRESSBOOK', label: 'Adressbuch / Kontakte', icon: 'contacts' },
    { id: 'PHOTOS', label: 'Fotos / Videos', icon: 'photo_library' },
    { id: 'LOCATIONS', label: 'Standortverlauf', icon: 'timeline' },
    { id: 'CLOUD', label: 'Cloud-Speicher', icon: 'cloud' },
];

export const AstaSearch: React.FC<AstaSearchProps> = ({ contextData, onUpdateContext }) => {
  // Navigation State
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedProviderId, setExpandedProviderId] = useState<string | null>(null);
  
  // Selection State
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  // Form State
  const [dataTypes, setDataTypes] = useState<DataType[]>(['INVENTORY']);
  const [identifiers, setIdentifiers] = useState<Identifier[]>([
      { id: '1', type: 'EMAIL', value: '' }
  ]);
  
  // Traffic Data Time
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');

  // Content Data Specifics
  const [selectedContentTypes, setSelectedContentTypes] = useState<string[]>([]);
  const [contentTimeFrom, setContentTimeFrom] = useState('');
  const [contentTimeTo, setContentTimeTo] = useState('');

  const [selectedLegalBases, setSelectedLegalBases] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [urgency, setUrgency] = useState('Normal');
  const [outputFormat, setOutputFormat] = useState('PDF');

  // Judicial Order State
  const [judicialOrder, setJudicialOrder] = useState({
      id: '',
      password: '',
      checkSum1: '', // e.g. Hash part 1
      checkSum2: ''  // e.g. Justiz-Token
  });
  const [orderStatus, setOrderStatus] = useState<'IDLE' | 'VERIFYING' | 'VERIFIED' | 'FAILED'>('IDLE');

  // Authorization Check
  const isAuthorized = contextData?.anlass === 'Ermittlung (Cybercrime)';

  // Filter Providers
  const filteredProviders = PROVIDERS.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.apps.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Handlers
  const handleAppSelect = (provider: Provider, app: string) => {
      setSelectedProvider(provider);
      setSelectedApp(app);
  };

  const toggleProviderExpand = (id: string) => {
      setExpandedProviderId(prev => prev === id ? null : id);
  }

  const toggleDataType = (type: DataType) => {
      setDataTypes(prev => {
          if (prev.includes(type)) {
              return prev.filter(t => t !== type);
          } else {
              return [...prev, type];
          }
      });
      // Reset dependent states if toggled off
      if (type === 'CONTENT') {
          if (dataTypes.includes('CONTENT')) { // Turning OFF
              setOrderStatus('IDLE');
              setJudicialOrder({ id: '', password: '', checkSum1: '', checkSum2: '' });
              setSelectedContentTypes([]);
              setContentTimeFrom('');
              setContentTimeTo('');
          }
      }
  };

  const toggleContentType = (id: string) => {
      setSelectedContentTypes(prev => 
          prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
      );
  };

  const toggleLegalBasis = (id: string) => {
      setSelectedLegalBases(prev => 
          prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
      );
  };

  const addIdentifier = () => {
      setIdentifiers([...identifiers, { id: Date.now().toString(), type: 'EMAIL', value: '' }]);
  };

  const removeIdentifier = (id: string) => {
      if (identifiers.length > 1) {
          setIdentifiers(identifiers.filter(i => i.id !== id));
      }
  };

  const updateIdentifier = (id: string, field: keyof Identifier, value: string) => {
      setIdentifiers(identifiers.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const verifyJudicialOrder = () => {
      if (!judicialOrder.id || !judicialOrder.password) return;
      
      setOrderStatus('VERIFYING');
      
      // Simulate API verification
      setTimeout(() => {
          if (judicialOrder.id.length > 5) {
              setOrderStatus('VERIFIED');
          } else {
              setOrderStatus('FAILED');
          }
      }, 1500);
  };

  const isValid = () => {
      if (!selectedProvider || !selectedApp) return false;
      if (dataTypes.length === 0) return false;
      if (identifiers.some(i => !i.value.trim())) return false;
      
      // Traffic Data requires Time
      if (dataTypes.includes('TRAFFIC') && (!timeFrom || !timeTo)) return false;
      
      // Content Data Validation
      if (dataTypes.includes('CONTENT')) {
          if (orderStatus !== 'VERIFIED') return false;
          if (selectedContentTypes.length === 0) return false;
          if (!contentTimeFrom || !contentTimeTo) return false;
      }

      if (selectedLegalBases.length === 0) return false;
      if (!reason) return false;
      return true;
  };

  // --- ACCESS DENIED VIEW ---
  if (!isAuthorized) {
      return (
          <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20 items-center justify-center p-8">
              <div className="text-center max-w-lg bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-xl border border-red-100 dark:border-red-900/30">
                  <div className="size-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <span className="material-symbols-outlined text-4xl text-red-500">lock</span>
                  </div>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Zugriff verweigert</h2>
                  <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                      Der Zugriff auf das <strong>ASTA (Auskunftssystem der Telemedienanbieter)</strong> ist im aktuellen Erhebungskontext nicht gestattet. 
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

  // --- MAIN VIEW ---
  return (
    <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-black/20">
        <div className="flex-1 flex overflow-hidden">
            
            {/* LEFT COLUMN: PROVIDER DIRECTORY */}
            <div className="w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
                <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="size-8 bg-purple-600 rounded-lg shadow-lg shadow-purple-600/20 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white text-lg">cloud_download</span>
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-gray-900 dark:text-white leading-none">ASTA</h2>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">Telemedien-Auskunft</p>
                        </div>
                    </div>
                    <div className="relative">
                        <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400 text-lg">search</span>
                        <input 
                            type="text" 
                            placeholder="Anbieter oder App..." 
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                    {filteredProviders.map(provider => {
                        const isExpanded = expandedProviderId === provider.id || searchQuery.length > 0;
                        const isActive = selectedProvider?.id === provider.id;

                        return (
                            <div key={provider.id} className="mb-1">
                                <button
                                    onClick={() => toggleProviderExpand(provider.id)}
                                    className={`w-full text-left p-3 rounded-lg flex items-center gap-3 transition-all ${
                                        isActive 
                                        ? 'bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800' 
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent'
                                    }`}
                                >
                                    <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${isActive ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                                        <span className="material-symbols-outlined text-lg">{provider.icon}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className={`text-sm font-bold truncate ${isActive ? 'text-purple-700 dark:text-purple-300' : 'text-gray-700 dark:text-gray-300'}`}>{provider.name}</div>
                                        <div className="text-[10px] text-gray-400 font-medium">{provider.category}</div>
                                    </div>
                                    <span className={`material-symbols-outlined text-gray-400 text-lg transition-transform ${isExpanded ? 'rotate-180' : ''}`}>expand_more</span>
                                </button>
                                
                                {isExpanded && (
                                    <div className="pl-4 pr-1 py-1 space-y-1 animate-in slide-in-from-top-2 duration-150">
                                        <div className="border-l-2 border-gray-100 dark:border-gray-800 pl-2 space-y-1">
                                            {provider.apps.map(app => (
                                                <button
                                                    key={app}
                                                    onClick={() => handleAppSelect(provider, app)}
                                                    className={`w-full text-left px-3 py-2 rounded-md text-xs font-bold flex items-center justify-between transition-all ${
                                                        selectedApp === app && isActive
                                                        ? 'bg-purple-600 text-white shadow-md'
                                                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                                    }`}
                                                >
                                                    {app}
                                                    {selectedApp === app && isActive && <span className="material-symbols-outlined text-sm">arrow_forward</span>}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* RIGHT COLUMN: REQUEST CONFIGURATOR */}
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-white/50 dark:bg-black/20 flex flex-col relative">
                {selectedProvider && selectedApp ? (
                    <>
                        <div className="p-8 max-w-7xl mx-auto w-full space-y-6">
                            
                            {/* Header Banner - WITH SUMMARY */}
                            <div className="bg-white dark:bg-gray-900 border border-purple-100 dark:border-purple-900/30 rounded-xl shadow-sm overflow-hidden">
                                <div className="p-6 flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="size-14 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50">
                                            <span className="material-symbols-outlined text-3xl">{selectedProvider.icon}</span>
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black text-gray-900 dark:text-white leading-none mb-1">{selectedApp}</h2>
                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                <span className="font-bold">{selectedProvider.name}</span>
                                                <span>•</span>
                                                <span>Datenauskunft</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Verfügbarkeit</div>
                                        <div className="flex items-center gap-1.5 justify-end">
                                            <span className="size-2 rounded-full bg-green-500 animate-pulse"></span>
                                            <span className="text-xs font-bold text-green-600">Online</span>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Summary Bar */}
                                <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-3 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-x-8 gap-y-2 items-center">
                                    <div>
                                        <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Gewählter Umfang</div>
                                        <div className="flex gap-1">
                                            {dataTypes.map(t => (
                                                <span key={t} className={`text-[10px] font-bold px-2 py-0.5 rounded border flex items-center gap-1 ${
                                                    t === 'CONTENT' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800' :
                                                    t === 'TRAFFIC' ? 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800' :
                                                    'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
                                                }`}>
                                                    {t === 'CONTENT' && <span className="material-symbols-outlined text-[10px]">chat</span>}
                                                    {t === 'TRAFFIC' && <span className="material-symbols-outlined text-[10px]">history</span>}
                                                    {t === 'INVENTORY' && <span className="material-symbols-outlined text-[10px]">badge</span>}
                                                    {t === 'INVENTORY' ? 'BESTAND' : t === 'TRAFFIC' ? 'VERKEHR' : 'INHALT'}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="h-8 w-px bg-gray-200 dark:border-gray-700 hidden sm:block"></div>
                                    <div>
                                        <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Aktenzeichen</div>
                                        <div className="text-xs font-mono font-bold text-gray-700 dark:text-gray-300">{contextData?.aktenzeichen || '-'}</div>
                                    </div>
                                    <div className="h-8 w-px bg-gray-200 dark:border-gray-700 hidden sm:block"></div>
                                    <div>
                                        <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Sachbearbeiter</div>
                                        <div className="text-xs font-medium text-gray-700 dark:text-gray-300">{contextData?.verantwortlicher || 'Aktueller Benutzer'}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                
                                {/* LEFT COLUMN: IDENTIFICATION & SCOPE */}
                                <div className="space-y-6">
                                    {/* 1. IDENTIFIERS */}
                                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 h-fit">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                                <span className="size-2 rounded-full bg-purple-500"></span>
                                                1. Zielidentifizierung
                                            </h3>
                                            <button onClick={addIdentifier} className="text-[10px] font-bold text-purple-600 hover:bg-purple-50 px-2 py-1 rounded transition-colors flex items-center gap-1">
                                                <span className="material-symbols-outlined text-sm">add</span> HINZUFÜGEN
                                            </button>
                                        </div>
                                        
                                        <div className="space-y-3">
                                            {identifiers.map((ident, idx) => (
                                                <div key={ident.id} className="flex gap-3 items-center animate-in slide-in-from-left-2 duration-200">
                                                    <div className="w-32 shrink-0">
                                                        <select 
                                                            className="w-full text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-gray-50 dark:bg-gray-800"
                                                            value={ident.type}
                                                            onChange={(e) => updateIdentifier(ident.id, 'type', e.target.value as any)}
                                                        >
                                                            <option value="EMAIL">E-Mail</option>
                                                            <option value="PHONE">Telefon</option>
                                                            <option value="USERNAME">Benutzername</option>
                                                            <option value="USER_ID">User-ID</option>
                                                            <option value="URL">Profil-URL</option>
                                                        </select>
                                                    </div>
                                                    <div className="flex-1">
                                                        <input 
                                                            type="text" 
                                                            placeholder={ident.type === 'EMAIL' ? 'name@provider.com' : 'Wert eingeben...'}
                                                            className="w-full text-sm font-bold border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                                            value={ident.value}
                                                            onChange={(e) => updateIdentifier(ident.id, 'value', e.target.value)}
                                                        />
                                                    </div>
                                                    {identifiers.length > 1 && (
                                                        <button onClick={() => removeIdentifier(ident.id)} className="text-gray-400 hover:text-red-500 p-2">
                                                            <span className="material-symbols-outlined text-lg">delete</span>
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* 2. DATA SCOPE */}
                                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 h-fit">
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <span className="size-2 rounded-full bg-purple-500"></span>
                                            2. Datenumfang
                                        </h3>
                                        
                                        <div className="grid grid-cols-3 gap-2 mb-6">
                                            <button 
                                                onClick={() => toggleDataType('INVENTORY')}
                                                className={`p-3 rounded-lg border text-center transition-all ${
                                                    dataTypes.includes('INVENTORY')
                                                    ? 'border-green-500 bg-green-50 dark:bg-green-900/10 text-green-700' 
                                                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 text-gray-600'
                                                }`}
                                            >
                                                <span className="material-symbols-outlined block text-2xl mb-1">badge</span>
                                                <span className="text-xs font-bold">Bestand</span>
                                            </button>

                                            <button 
                                                onClick={() => toggleDataType('TRAFFIC')}
                                                className={`p-3 rounded-lg border text-center transition-all ${
                                                    dataTypes.includes('TRAFFIC')
                                                    ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10 text-orange-700' 
                                                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 text-gray-600'
                                                }`}
                                            >
                                                <span className="material-symbols-outlined block text-2xl mb-1">history</span>
                                                <span className="text-xs font-bold">Nutzung</span>
                                            </button>

                                            <button 
                                                onClick={() => toggleDataType('CONTENT')}
                                                className={`p-3 rounded-lg border text-center transition-all ${
                                                    dataTypes.includes('CONTENT')
                                                    ? 'border-red-500 bg-red-50 dark:bg-red-900/10 text-red-700' 
                                                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 text-gray-600'
                                                }`}
                                            >
                                                <span className="material-symbols-outlined block text-2xl mb-1">chat</span>
                                                <span className="text-xs font-bold">Inhalt</span>
                                            </button>
                                        </div>

                                        {/* TRAFFIC TIME */}
                                        {dataTypes.includes('TRAFFIC') && (
                                            <div className="animate-in fade-in slide-in-from-top-2 duration-300 border-t border-gray-100 dark:border-gray-800 pt-4 mb-4">
                                                <div className="text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-3">Zeitraum (Nutzungsdaten)</div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-[10px] text-gray-400 mb-1">Von (UTC)</label>
                                                        <input 
                                                            type="datetime-local" 
                                                            className="w-full text-xs border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-800"
                                                            value={timeFrom}
                                                            onChange={e => setTimeFrom(e.target.value)}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] text-gray-400 mb-1">Bis (UTC)</label>
                                                        <input 
                                                            type="datetime-local" 
                                                            className="w-full text-xs border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-800"
                                                            value={timeTo}
                                                            onChange={e => setTimeTo(e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* CONTENT DETAILS (NEW) */}
                                        {dataTypes.includes('CONTENT') && (
                                            <div className="animate-in fade-in slide-in-from-top-2 duration-300 border-t-2 border-red-100 dark:border-red-900/30 pt-4 mt-4">
                                                <div className="text-[10px] font-bold text-red-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <span className="material-symbols-outlined text-sm">lock</span>
                                                    Inhaltsdaten-Spezifikation
                                                </div>
                                                
                                                <div className="grid grid-cols-2 gap-2 mb-4">
                                                    {CONTENT_TYPES.map(ctype => (
                                                        <button
                                                            key={ctype.id}
                                                            onClick={() => toggleContentType(ctype.id)}
                                                            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                                                                selectedContentTypes.includes(ctype.id)
                                                                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                                                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600'
                                                            }`}
                                                        >
                                                            <span className={`material-symbols-outlined text-base ${selectedContentTypes.includes(ctype.id) ? 'fill' : ''}`}>{ctype.icon}</span>
                                                            {ctype.label}
                                                        </button>
                                                    ))}
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-[10px] text-gray-400 mb-1">Inhalte Von (UTC)</label>
                                                        <input 
                                                            type="datetime-local" 
                                                            className="w-full text-xs border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-800"
                                                            value={contentTimeFrom}
                                                            onChange={e => setContentTimeFrom(e.target.value)}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] text-gray-400 mb-1">Inhalte Bis (UTC)</label>
                                                        <input 
                                                            type="datetime-local" 
                                                            className="w-full text-xs border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-800"
                                                            value={contentTimeTo}
                                                            onChange={e => setContentTimeTo(e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* RIGHT COLUMN: LEGAL & ORDER & ACTIONS */}
                                <div className="space-y-6">
                                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 h-fit">
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <span className="size-2 rounded-full bg-purple-500"></span>
                                            3. Rechtliche Begründung
                                        </h3>
                                        
                                        <div className="mb-6">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Rechtsgrundlage(n) <span className="text-red-500">*</span></label>
                                            <div className="grid grid-cols-1 gap-2 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700 max-h-40 overflow-y-auto custom-scrollbar">
                                                {LEGAL_BASES.map(basis => (
                                                    <label key={basis.id} className="flex items-center gap-3 p-2 rounded cursor-pointer hover:bg-white dark:hover:bg-gray-700 transition-colors">
                                                        <input 
                                                            type="checkbox" 
                                                            className="rounded text-purple-600 focus:ring-purple-500 border-gray-300"
                                                            checked={selectedLegalBases.includes(basis.id)}
                                                            onChange={() => toggleLegalBasis(basis.id)}
                                                        />
                                                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{basis.label}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        {/* JUDICIAL ORDER (CONDITIONAL) */}
                                        {dataTypes.includes('CONTENT') && (
                                            <div className={`animate-in fade-in slide-in-from-top-2 duration-300 border-2 p-4 rounded-xl mb-6 transition-colors ${
                                                orderStatus === 'VERIFIED' 
                                                ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800' 
                                                : 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                                            }`}>
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className={`flex items-center gap-2 ${orderStatus === 'VERIFIED' ? 'text-green-800' : 'text-red-800'} dark:text-gray-200`}>
                                                        <span className="material-symbols-outlined">gavel</span>
                                                        <h3 className="text-sm font-black uppercase tracking-wide">Richterlicher Beschluss</h3>
                                                    </div>
                                                    {orderStatus === 'VERIFIED' && (
                                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1">
                                                            <span className="material-symbols-outlined text-sm">verified</span> Validiert
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-2 gap-3 mb-4">
                                                    <div className="col-span-2">
                                                        <label className="block text-[10px] font-bold opacity-70 uppercase tracking-widest mb-1.5">Beschluss-ID</label>
                                                        <input 
                                                            type="text" 
                                                            className={`w-full text-sm border rounded-lg p-2.5 bg-white dark:bg-gray-900 font-mono ${orderStatus === 'VERIFIED' ? 'border-green-200 text-green-800' : 'border-red-200'}`}
                                                            placeholder="AG-2024-..."
                                                            value={judicialOrder.id}
                                                            onChange={e => {
                                                                setJudicialOrder({...judicialOrder, id: e.target.value});
                                                                setOrderStatus('IDLE');
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="col-span-2">
                                                        <label className="block text-[10px] font-bold opacity-70 uppercase tracking-widest mb-1.5">Token / Passwort</label>
                                                        <input 
                                                            type="password" 
                                                            className={`w-full text-sm border rounded-lg p-2.5 bg-white dark:bg-gray-900 ${orderStatus === 'VERIFIED' ? 'border-green-200' : 'border-red-200'}`}
                                                            value={judicialOrder.password}
                                                            onChange={e => {
                                                                setJudicialOrder({...judicialOrder, password: e.target.value});
                                                                setOrderStatus('IDLE');
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <button 
                                                    onClick={verifyJudicialOrder}
                                                    disabled={orderStatus === 'VERIFIED' || orderStatus === 'VERIFYING'}
                                                    className={`w-full py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                                                        orderStatus === 'VERIFIED'
                                                        ? 'bg-green-600 text-white cursor-default shadow-sm'
                                                        : 'bg-red-600 text-white hover:bg-red-700 shadow-md'
                                                    }`}
                                                >
                                                    {orderStatus === 'VERIFYING' ? (
                                                        <><span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> PRÜFE...</>
                                                    ) : orderStatus === 'VERIFIED' ? (
                                                        <><span className="material-symbols-outlined text-sm">lock</span> BESCHLUSS SIGNIERT</>
                                                    ) : (
                                                        <><span className="material-symbols-outlined text-sm">sync</span> VALIDIEREN & LADEN</>
                                                    )}
                                                </button>
                                            </div>
                                        )}

                                        <div className="mb-4">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Sachverhalt / Begründung <span className="text-red-500">*</span></label>
                                            <textarea 
                                                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-white dark:bg-gray-800 min-h-[80px]"
                                                placeholder="Begründung der Erforderlichkeit..."
                                                value={reason}
                                                onChange={e => setReason(e.target.value)}
                                            ></textarea>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div>
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Dringlichkeit</label>
                                                <select 
                                                    className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-800"
                                                    value={urgency}
                                                    onChange={e => setUrgency(e.target.value)}
                                                >
                                                    <option value="Normal">Normal</option>
                                                    <option value="Eilt">Eilt</option>
                                                    <option value="Gefahr">Gefahr im Verzug</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Format</label>
                                                <select 
                                                    className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-800"
                                                    value={outputFormat}
                                                    onChange={e => setOutputFormat(e.target.value)}
                                                >
                                                    <option value="PDF">PDF</option>
                                                    <option value="XML">XML</option>
                                                    <option value="BOTH">PDF + XML</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-col gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                                            <button className="w-full py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 font-bold text-xs rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                ENTWURF SPEICHERN
                                            </button>
                                            <button 
                                                disabled={!isValid()}
                                                className={`w-full py-3 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 ${
                                                    isValid() 
                                                    ? 'bg-purple-600 text-white hover:bg-purple-700 hover:scale-[1.02]' 
                                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                }`}
                                            >
                                                <span className="material-symbols-outlined text-xl">send</span>
                                                ERSUCHEN ÜBERMITTELN
                                            </button>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                        <div className="size-24 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
                            <span className="material-symbols-outlined text-5xl opacity-30">apps</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-600 dark:text-gray-400 mb-2">Keine Applikation gewählt</h3>
                        <p className="font-medium text-sm max-w-xs leading-relaxed">Bitte wählen Sie in der linken Leiste einen Anbieter und die gewünschte Applikation aus, um das Ersuchen zu starten.</p>
                    </div>
                )}
            </div>

        </div>
    </div>
  );
};