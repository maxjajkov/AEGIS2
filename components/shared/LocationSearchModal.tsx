
import React, { useState, useEffect, useRef } from 'react';
import { Location } from '../../types';
import { LOCATION_REGISTRY, GeoLocation } from '../../data/locationRegistry';
import { MiniMap } from './MiniMap';

interface LocationResult extends Partial<Location> {
    displayName: string;
    lat?: number;
    lng?: number;
    label?: string;
    district?: string;
    type?: 'STREET' | 'POI' | 'OFFICE';
    _isLabelMatch?: boolean; 
}

interface LocationSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (location: LocationResult) => void;
    initialQuery?: string;
}

export const LocationSearchModal: React.FC<LocationSearchModalProps> = ({ isOpen, onClose, onSelect, initialQuery }) => {
    const [activeTab, setActiveTab] = useState<Location['captureMode']>('address');
    const [searchQuery, setSearchQuery] = useState(initialQuery || '');
    const [results, setResults] = useState<LocationResult[]>([]);
    const [previewLoc, setPreviewLoc] = useState<{lat: number, lng: number, label: string} | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Coordinate States
    const [lat, setLat] = useState('');
    const [lng, setLng] = useState('');

    // Network States
    const [roadType, setRoadType] = useState<Location['roadType']>('BAB');
    const [roadNum, setRoadNum] = useState('');
    const [km, setKm] = useState('');

    // Internet States
    const [url, setUrl] = useState('');
    const [platform, setPlatform] = useState('');

    useEffect(() => {
        if (isOpen) {
            setSearchQuery(initialQuery || '');
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen, initialQuery]);

    // Normalisiert Straßennamen für besseres Matching (str. -> straße)
    const normalizeStreet = (name: string) => {
        if (!name) return '';
        return name.toLowerCase()
            .replace(/str\.$/, 'straße')
            .replace(/str$/, 'straße')
            .replace(/strasse$/, 'straße')
            .trim();
    };

    // Intelligente Suchlogik
    useEffect(() => {
        if (activeTab === 'address') {
            if (searchQuery.length > 1) {
                const queryLower = searchQuery.toLowerCase().trim();
                
                // Robustes Parsing: Prüfen, ob das letzte Segment eine Hausnummer ist
                const parts = searchQuery.trim().split(/\s+/);
                const lastPart = parts[parts.length - 1];
                
                // Ist das letzte Teil eine Zahl (oder Zahl+Buchstabe wie 5a)?
                const isLastPartNumber = parts.length > 1 && /^\d+[a-zA-Z]?$/.test(lastPart);
                
                let textPartNormalized = '';
                let numPart = NaN;

                if (isLastPartNumber) {
                    // "Bolkerstr 5" -> Text: "Bolkerstr", Nummer: 5
                    const textRaw = parts.slice(0, -1).join(' ');
                    textPartNormalized = normalizeStreet(textRaw);
                    numPart = parseInt(lastPart);
                } else {
                    // "Bolkerstr" -> Text: "Bolkerstr", Nummer: NaN
                    textPartNormalized = normalizeStreet(searchQuery);
                }

                const hasNumberInput = !isNaN(numPart);

                let finalResults: any[] = [];

                // 1. Finde Basistreffer im Register
                const matchedBases = LOCATION_REGISTRY.filter(loc => {
                    const streetNorm = normalizeStreet(loc.street);
                    const labelNorm = loc.label ? loc.label.toLowerCase() : '';
                    
                    // Wir suchen entweder nach der Straße (ohne Nummer) oder nach dem Label
                    return streetNorm.includes(textPartNormalized) || labelNorm.includes(queryLower);
                });

                matchedBases.forEach(base => {
                    const isLabelMatch = base.label && base.label.toLowerCase().includes(queryLower);

                    // CASE A: User tippt eine Zahl -> Wir schlagen Adressen im Umkreis vor
                    if (hasNumberInput && base.type === 'STREET') {
                        // Fallbacks, falls im Register keine Grenzen definiert sind
                        const minH = base.minHouseNumber || 1;
                        const maxH = base.maxHouseNumber || 500;

                        // Generiere Nummern im Umkreis (10 Nummern)
                        const startNum = Math.max(minH, numPart - 5);
                        const endNum = Math.min(maxH, numPart + 5);

                        for (let i = startNum; i <= endNum; i++) {
                            const diff = Math.abs(i - numPart);
                            
                            // Prüfen, ob an dieser generierten Hausnummer ein POI im Register liegt
                            const poiAtThisAddr = LOCATION_REGISTRY.find(p => 
                                p.type !== 'STREET' && 
                                normalizeStreet(p.street) === normalizeStreet(base.street) && 
                                p.houseNumber === i.toString()
                            );

                            finalResults.push({
                                ...base,
                                houseNumber: i.toString(),
                                captureMode: 'address' as const,
                                // Immer Adress-Format als Hauptname
                                displayName: `${base.street} ${i}, ${base.zip} ${base.city}`,
                                label: poiAtThisAddr?.label || '', 
                                lat: poiAtThisAddr?.lat || base.lat, // Nimm exakte POI Koordinate wenn vorhanden
                                lng: poiAtThisAddr?.lng || base.lng,
                                _diff: diff,
                                _isLabelMatch: false
                            });
                        }
                    } 
                    // CASE B: Direkter Treffer (Objekt oder Straße ohne Nummer)
                    else {
                        const hNum = base.houseNumber || '';
                        // Wenn der User eine Nummer getippt hat, vergleichen wir sie mit der Hausnummer des POIs
                        const diff = hasNumberInput && hNum ? Math.abs(parseInt(hNum) - numPart) : 0;
                        
                        // Nur anzeigen, wenn wir nicht gerade spezifisch nach Hausnummern suchen, 
                        // ODER wenn es ein POI ist, der genau passt
                        if (!hasNumberInput || (hasNumberInput && diff < 5)) {
                            finalResults.push({
                                ...base,
                                captureMode: 'address' as const,
                                displayName: hNum 
                                    ? `${base.street} ${hNum}, ${base.zip} ${base.city}`
                                    : `${base.street}, ${base.zip} ${base.city}`,
                                _diff: diff,
                                _isLabelMatch: isLabelMatch
                            });
                        }
                    }
                });

                // Sortierung: 
                // 1. Explizite Objektsuche (LabelMatch) ganz nach oben
                // 2. Dann nach numerischer Nähe zur Eingabe
                finalResults.sort((a, b) => {
                    if (a._isLabelMatch !== b._isLabelMatch) return a._isLabelMatch ? -1 : 1;
                    return a._diff - b._diff;
                });

                // Dubletten bereinigen (selbe Adresse)
                const uniqueResults = finalResults.filter((v, i, a) => 
                    a.findIndex(t => t.displayName === v.displayName) === i
                );
                
                const topResults = uniqueResults.slice(0, 15);
                setResults(topResults);
                
                if (topResults.length > 0) {
                    setPreviewLoc({ 
                        lat: topResults[0].lat!, 
                        lng: topResults[0].lng!, 
                        label: topResults[0].label || topResults[0].street! 
                    });
                }
            } else {
                setResults([]);
            }
        }
    }, [searchQuery, activeTab]);

    const handleSelectAddress = (res: LocationResult) => {
        onSelect({
            ...res,
            name: res.displayName
        });
        onClose();
    };

    const handleSelectCoordinate = () => {
        if (!lat || !lng) return;
        onSelect({
            captureMode: 'coordinate',
            xCoord: lat, yCoord: lng,
            displayName: `Koord: ${lat} / ${lng}`,
            name: `Koordinate ${lat}, ${lng}`,
            lat: parseFloat(lat), lng: parseFloat(lng)
        });
        onClose();
    };

    const handleSelectNetwork = () => {
        if (!roadNum) return;
        onSelect({
            captureMode: 'network',
            roadType, roadNumber: roadNum, kilometer: km,
            displayName: `${roadType} ${roadNum}, km ${km || '0.0'}`,
            name: `${roadType} ${roadNum}`
        });
        onClose();
    };

    const handleSelectInternet = () => {
        if (!url) return;
        onSelect({
            captureMode: 'internet',
            url, platform,
            displayName: `Internet: ${platform ? platform + ' - ' : ''}${url}`,
            name: platform ? `${platform} (${url})` : url
        });
        onClose();
    };

    if (!isOpen) return null;

    const TabButton = ({ id, label, icon }: { id: Location['captureMode'], label: string, icon: string }) => (
        <button 
            onClick={() => { setActiveTab(id); setResults([]); }}
            className={`flex-1 flex flex-col items-center gap-1 py-4 border-b-2 transition-all ${activeTab === id ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
        >
            <span className="material-symbols-outlined text-2xl">{icon}</span>
            <span className="text-[11px] font-black uppercase tracking-widest">{label}</span>
        </button>
    );

    const showMap = activeTab !== 'internet';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-7xl border border-gray-200 dark:border-gray-700 flex flex-col h-[85vh] animate-in zoom-in-95 duration-200 overflow-hidden">
                
                <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-4">
                        <div className="size-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-3xl">map</span>
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Standorterfassung</h2>
                            <p className="text-sm text-gray-500">Registernormierte Suche für Adresse und Objekt.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-gray-600">
                        <span className="material-symbols-outlined text-3xl">close</span>
                    </button>
                </div>

                <div className="flex shrink-0 bg-white dark:bg-gray-900 shadow-sm z-10">
                    <TabButton id="address" label="Adresse / Objekt" icon="home" />
                    <TabButton id="network" label="Straßennetz" icon="add_road" />
                    <TabButton id="coordinate" label="Koordinaten" icon="explore" />
                    <TabButton id="internet" label="Internet" icon="language" />
                </div>
                
                <div className="flex-1 flex overflow-hidden bg-gray-50/20 dark:bg-gray-950/20">
                    <div className={`${showMap ? 'w-1/2' : 'w-full'} flex flex-col overflow-y-auto custom-scrollbar p-10 border-r border-gray-100 dark:border-gray-800`}>
                        {activeTab === 'address' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-5 top-4.5 text-gray-400 text-2xl">search</span>
                                    <input 
                                        ref={inputRef}
                                        type="text" 
                                        className="w-full pl-14 pr-6 py-4 bg-white dark:bg-gray-800 border-2 border-primary/20 rounded-2xl focus:ring-8 focus:ring-primary/5 focus:border-primary outline-none text-xl shadow-sm transition-all"
                                        placeholder="z.B. Bolkerstr. 5 oder Polizeipräsidium..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Ergebnisse (Georegister)</h3>
                                    {results.map((res, i) => (
                                        <button 
                                            key={i} 
                                            onMouseEnter={() => setPreviewLoc({ lat: res.lat!, lng: res.lng!, label: res.label || res.street! })}
                                            onClick={() => handleSelectAddress(res)}
                                            className="w-full text-left p-5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl hover:border-primary hover:shadow-lg transition-all flex items-center justify-between group"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="size-10 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors">
                                                    <span className="material-symbols-outlined">{res.type === 'STREET' ? 'place' : 'stars'}</span>
                                                </div>
                                                <div>
                                                    <span className="block font-black text-base text-gray-900 dark:text-white group-hover:text-primary transition-colors">{res.displayName}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[11px] text-gray-400 uppercase font-black tracking-widest">{res.district}</span>
                                                        {res.label && (
                                                            <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 rounded font-bold uppercase border border-blue-100">
                                                                {res.label}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="material-symbols-outlined text-gray-300 group-hover:text-primary group-hover:translate-x-1 transition-all text-2xl">chevron_right</span>
                                        </button>
                                    ))}
                                    {searchQuery.length > 1 && results.length === 0 && (
                                        <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                                            <span className="material-symbols-outlined text-5xl text-gray-200 mb-4">location_off</span>
                                            <p className="text-gray-400 font-bold">Keine Treffer gefunden.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'coordinate' && (
                            <div className="space-y-8 py-10 max-w-2xl mx-auto w-full">
                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="block text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Latitude (Lat)</label>
                                        <input type="text" value={lat} onChange={e => setLat(e.target.value)} className="w-full p-5 bg-white dark:bg-gray-800 border-2 border-gray-100 rounded-2xl font-mono text-center text-2xl focus:border-primary outline-none transition-all" placeholder="51.227..." />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Longitude (Lng)</label>
                                        <input type="text" value={lng} onChange={e => setLng(e.target.value)} className="w-full p-5 bg-white dark:bg-gray-800 border-2 border-gray-100 rounded-2xl font-mono text-center text-2xl focus:border-primary outline-none transition-all" placeholder="6.773..." />
                                    </div>
                                </div>
                                <button onClick={handleSelectCoordinate} className="w-full py-5 bg-primary text-white font-black text-lg rounded-2xl shadow-xl shadow-primary/30 hover:opacity-95 transition-all">LOKALISIERUNG ÜBERNEHMEN</button>
                            </div>
                        )}

                        {activeTab === 'network' && (
                            <div className="space-y-8 py-10 max-w-2xl mx-auto w-full animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="grid grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest ml-2">Klasse</label>
                                        <select value={roadType} onChange={e => setRoadType(e.target.value as any)} className="w-full p-4 bg-white dark:bg-gray-800 border-2 border-gray-100 rounded-2xl font-black text-sm focus:border-primary outline-none">
                                            <option value="BAB">BAB</option>
                                            <option value="B">B (Bund)</option>
                                            <option value="L">L (Land)</option>
                                            <option value="K">K (Kreis)</option>
                                        </select>
                                    </div>
                                    <div className="col-span-2 space-y-2">
                                        <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest ml-2">Nummer</label>
                                        <input type="text" value={roadNum} onChange={e => setRoadNum(e.target.value)} className="w-full p-4 border-2 border-gray-100 dark:bg-gray-800 rounded-2xl font-black text-lg focus:border-primary outline-none" placeholder="z.B. 40" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest ml-2">Kilometer / Stationierung</label>
                                    <input type="text" value={km} onChange={e => setKm(e.target.value)} className="w-full p-4 border-2 border-gray-100 dark:bg-gray-800 rounded-2xl font-mono text-lg focus:border-primary outline-none" placeholder="z.B. 12,5" />
                                </div>
                                <button onClick={handleSelectNetwork} className="w-full py-5 bg-primary text-white font-black text-lg rounded-2xl shadow-xl transition-all">SPEICHERN</button>
                            </div>
                        )}

                        {activeTab === 'internet' && (
                            <div className="space-y-8 py-10 max-w-3xl mx-auto w-full animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest ml-2">Plattform / Provider</label>
                                    <input type="text" value={platform} onChange={e => setPlatform(e.target.value)} className="w-full p-5 border-2 border-gray-100 dark:bg-gray-800 rounded-2xl font-bold text-lg focus:border-primary outline-none" placeholder="z.B. Facebook, Telegram, WhatsApp..." />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest ml-2">URL / Identifier / IP</label>
                                    <input type="text" value={url} onChange={e => setUrl(e.target.value)} className="w-full p-5 border-2 border-gray-100 dark:bg-gray-800 rounded-2xl font-mono text-lg focus:border-primary outline-none" placeholder="https://www.facebook.com/..." />
                                </div>
                                <button onClick={handleSelectInternet} className="w-full py-5 bg-primary text-white font-black text-lg rounded-2xl shadow-xl">VIRTUELLE LOKALISIERUNG ÜBERNEHMEN</button>
                            </div>
                        )}
                    </div>

                    {showMap && (
                        <div className="w-1/2 relative bg-gray-100 dark:bg-gray-950 border-l border-gray-200 dark:border-gray-700 flex flex-col">
                            {previewLoc ? (
                                <div className="flex-1 relative">
                                    <MiniMap 
                                        lat={previewLoc.lat} 
                                        lng={previewLoc.lng} 
                                        label={previewLoc.label} 
                                        interactive={true}
                                        zoom={16}
                                    />
                                    <div className="absolute bottom-6 left-6 right-6 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-2xl z-[1000] animate-in slide-in-from-bottom-4">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <span className="text-[10px] font-black text-primary uppercase tracking-widest block mb-1">Vorschau Georegister</span>
                                                <h4 className="text-sm font-black text-gray-900 dark:text-white leading-tight">{previewLoc.label}</h4>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-[9px] font-mono text-gray-500 block">{previewLoc.lat.toFixed(5)}</span>
                                                <span className="text-[9px] font-mono text-gray-500 block">{previewLoc.lng.toFixed(5)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 p-12 text-center">
                                    <span className="material-symbols-outlined text-6xl opacity-20 mb-4">map</span>
                                    <p className="text-lg font-black text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-tight">Vorschau</p>
                                    <p className="text-sm">Geben Sie eine Adresse ein, um die Karte zu laden.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                
                <div className="px-8 py-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 text-[10px] text-gray-400 font-bold uppercase tracking-[0.3em] flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-6">
                        <span>Quelle: ALKIS NRW / Georegister 2024</span>
                    </div>
                    <span className="flex items-center gap-2"><span className="size-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span> Verbund-Server: Online</span>
                </div>
            </div>
        </div>
    );
};
