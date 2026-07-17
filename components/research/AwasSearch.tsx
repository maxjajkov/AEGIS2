
import React, { useState } from 'react';

type LogicOperator = 'AND' | 'OR' | 'NOT' | 'XOR';
type ComparisonOperator = 'EQUALS' | 'CONTAINS' | 'STARTS_WITH' | 'ENDS_WITH' | 'GREATER' | 'LESS' | 'BETWEEN' | 'IN_LIST' | 'IS_EMPTY' | 'IS_NOT_EMPTY';
type FieldType = 'PERSON' | 'VEHICLE' | 'CASE' | 'LOCATION' | 'COMMUNICATION' | 'FINANCE' | 'CYBER';

interface QueryFilter {
    id: string;
    logic: LogicOperator;
    entity: FieldType;
    field: string;
    operator: ComparisonOperator;
    value: string;
}

export const AwasSearch: React.FC = () => {
    // State for Query Builder
    const [filters, setFilters] = useState<QueryFilter[]>([
        { id: '1', logic: 'AND', entity: 'PERSON', field: 'lastName_phonetic', operator: 'EQUALS', value: '' }
    ]);
    
    // State for Loop/Recursion Settings
    const [recursionDepth, setRecursionDepth] = useState(2);
    const [enableFuzzy, setEnableFuzzy] = useState(true);
    const [includeArchived, setIncludeArchived] = useState(false);
    const [maxResults, setMaxResults] = useState(500);

    // Dictionaries for Dropdowns
    const ENTITIES: Record<FieldType, string> = {
        PERSON: 'Person / Subjekt',
        VEHICLE: 'Fahrzeug (KFZ)',
        CASE: 'Vorgang / Akte',
        LOCATION: 'Ort / Anschrift / Geo',
        COMMUNICATION: 'Telekommunikation (TK)',
        FINANCE: 'Finanzen / Assets',
        CYBER: 'Cyber / IT-Spuren'
    };

    const FIELDS: Record<FieldType, { key: string, label: string }[]> = {
        PERSON: [
            { key: 'lastName', label: 'Nachname (Exakt)' },
            { key: 'lastName_phonetic', label: 'Nachname (Phonetisch/Kölner)' },
            { key: 'firstName', label: 'Vorname' },
            { key: 'birthName', label: 'Geburtsname' },
            { key: 'alias', label: 'Alias / Spitzname / Künstlername' },
            { key: 'dob', label: 'Geburtsdatum' },
            { key: 'pob', label: 'Geburtsort' },
            { key: 'nationality', label: 'Staatsangehörigkeit (ISO)' },
            { key: 'passportId', label: 'Pass-/Ausweisnummer' },
            { key: 'driverId', label: 'Fahrerlaubnis-Nr.' },
            { key: 'role', label: 'Rolle im Vorgang' },
            { key: 'warning', label: 'PHW / Gefahrenhinweis' },
            { key: 'physical', label: 'Körperl. Merkmale / Tattoos' },
            { key: 'dna_pattern', label: 'DNA-Muster (Hash)' }
        ],
        VEHICLE: [
            { key: 'plate', label: 'Amtl. Kennzeichen (Aktuell)' },
            { key: 'plate_hist', label: 'Kennzeichen (Historisch)' },
            { key: 'vin', label: 'FIN / Fahrgestellnummer' },
            { key: 'hsn_tsn', label: 'HSN / TSN Code' },
            { key: 'model', label: 'Hersteller / Handelsname' },
            { key: 'color', label: 'Farbe (R-Code)' },
            { key: 'owner', label: 'Halter (Name)' },
            { key: 'user', label: 'Berechtigter Nutzer' },
            { key: 'insurance', label: 'Versicherungsstatus' },
            { key: 'special_usage', label: 'Nutzungsart (Taxi/Mietwagen)' }
        ],
        CASE: [
            { key: 'number', label: 'Aktenzeichen (Vorgang)' },
            { key: 'delict', label: 'Delikt / Straftatbestand' },
            { key: 'delict_group', label: 'Deliktsgruppe (PKS)' },
            { key: 'modus_operandi', label: 'Modus Operandi (MO)' },
            { key: 'date_crime', label: 'Tatzeit' },
            { key: 'date_report', label: 'Anzeigezeit' },
            { key: 'status', label: 'Bearbeitungsstand' },
            { key: 'damage_value', label: 'Schadenshöhe (EUR)' },
            { key: 'priority', label: 'Priorität' },
            { key: 'unit', label: 'Sachbearbeitende Dienststelle' }
        ],
        LOCATION: [
            { key: 'city', label: 'Stadt / Gemeinde' },
            { key: 'zip', label: 'Postleitzahl' },
            { key: 'street', label: 'Straße' },
            { key: 'district', label: 'Stadtteil / Ortsteil' },
            { key: 'geo_radius', label: 'Geokoordinate (Radius-Suche)' },
            { key: 'grid_sector', label: 'Planquadrat / Sektor' },
            { key: 'location_type', label: 'Art der Örtlichkeit (z.B. Park)' },
            { key: 'land_registry', label: 'Flurstück / Gemarkung' }
        ],
        COMMUNICATION: [
            { key: 'phone', label: 'Rufnummer (MSISDN)' },
            { key: 'imei', label: 'IMEI (Gerätenummer)' },
            { key: 'imsi', label: 'IMSI (SIM-Karte)' },
            { key: 'cell_id', label: 'Funkzelle (Cell-ID)' },
            { key: 'email', label: 'E-Mail Adresse' },
            { key: 'subscriber', label: 'Anschlussinhaber' },
            { key: 'connection_time', label: 'Verbindungszeitpunkt' },
            { key: 'duration', label: 'Gesprächsdauer' }
        ],
        FINANCE: [
            { key: 'iban', label: 'IBAN / Kontonummer' },
            { key: 'bic', label: 'BIC / Bankleitzahl' },
            { key: 'account_holder', label: 'Kontoinhaber' },
            { key: 'transaction_ref', label: 'Verwendungszweck (Regex)' },
            { key: 'amount', label: 'Betrag' },
            { key: 'card_number', label: 'Kreditkartennummer (PAN)' },
            { key: 'crypto_wallet', label: 'Wallet-Adresse (BTC/ETH/etc.)' },
            { key: 'tax_id', label: 'Steuer-ID' }
        ],
        CYBER: [
            { key: 'ip_v4', label: 'IP-Adresse (IPv4)' },
            { key: 'ip_v6', label: 'IP-Adresse (IPv6)' },
            { key: 'mac_address', label: 'MAC-Adresse' },
            { key: 'username', label: 'Benutzername / Handle' },
            { key: 'platform_id', label: 'Plattform-ID (GUID)' },
            { key: 'hash_file', label: 'Datei-Hash (MD5/SHA256)' },
            { key: 'user_agent', label: 'User-Agent String' }
        ]
    };

    const OPERATORS: Record<ComparisonOperator, string> = {
        EQUALS: 'ist genau (=)',
        CONTAINS: 'enthält (LIKE %...%)',
        STARTS_WITH: 'beginnt mit (Starts With)',
        ENDS_WITH: 'endet auf (Ends With)',
        GREATER: 'größer als (>)',
        LESS: 'kleiner als (<)',
        BETWEEN: 'zwischen / Zeitraum (<->)',
        IN_LIST: 'ist in Liste / Batch (IN ...)',
        IS_EMPTY: 'ist leer (NULL)',
        IS_NOT_EMPTY: 'ist nicht leer (NOT NULL)'
    };

    // Actions
    const addFilter = () => {
        setFilters([...filters, { 
            id: Date.now().toString(), 
            logic: 'AND', 
            entity: 'PERSON', 
            field: 'lastName', 
            operator: 'EQUALS', 
            value: '' 
        }]);
    };

    const removeFilter = (id: string) => {
        if (filters.length > 1) {
            setFilters(filters.filter(f => f.id !== id));
        }
    };

    const updateFilter = (id: string, key: keyof QueryFilter, value: any) => {
        setFilters(filters.map(f => {
            if (f.id === id) {
                // Reset field if entity changes
                if (key === 'entity' && value !== f.entity) {
                    return { ...f, entity: value, field: FIELDS[value as FieldType][0].key, value: '' };
                }
                return { ...f, [key]: value };
            }
            return f;
        }));
    };

    return (
        <div className="flex flex-col h-full w-full bg-gray-50 dark:bg-black/20">
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                <div className="max-w-[1600px] mx-auto">
                    
                    {/* Header */}
                    <div className="mb-8 flex items-center gap-4">
                        <div className="size-12 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white text-2xl">analytics</span>
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-none">AEGIS-AWAS</h2>
                            <p className="text-sm text-gray-500 mt-1">Auswerte- und Analysesystem (Complex Query)</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-8">
                        
                        {/* LEFT COLUMN: Query Builder (Widened) */}
                        <div className="col-span-12 lg:col-span-9 space-y-6">
                            
                            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center">
                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Abfrage-Logik & Parameter</h3>
                                    <button 
                                        onClick={addFilter}
                                        className="text-xs font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded transition-colors flex items-center gap-1"
                                    >
                                        <span className="material-symbols-outlined text-base">add_circle</span> BEDINGUNG HINZUFÜGEN
                                    </button>
                                </div>
                                
                                <div className="p-6 space-y-3">
                                    {filters.map((filter, index) => (
                                        <div key={filter.id} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-200">
                                            {/* Logic Gate */}
                                            <div className="w-24 shrink-0">
                                                {index === 0 ? (
                                                    <div className="flex items-center justify-center h-10 w-full bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">START</span>
                                                    </div>
                                                ) : (
                                                    <select 
                                                        value={filter.logic}
                                                        onChange={(e) => updateFilter(filter.id, 'logic', e.target.value)}
                                                        className="w-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 border-indigo-100 dark:border-indigo-800 rounded-lg py-2.5 px-2 text-center cursor-pointer hover:bg-indigo-100 focus:ring-2 focus:ring-indigo-500/50"
                                                    >
                                                        <option value="AND">UND </option>
                                                        <option value="OR">ODER </option>
                                                        <option value="NOT">NICHT </option>
                                                        <option value="XOR">XOR</option>
                                                    </select>
                                                )}
                                            </div>

                                            {/* Entity Type */}
                                            <div className="w-48 shrink-0">
                                                <select 
                                                    value={filter.entity}
                                                    onChange={(e) => updateFilter(filter.id, 'entity', e.target.value)}
                                                    className="w-full text-sm font-bold border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-primary/20"
                                                >
                                                    {Object.keys(ENTITIES).map(key => (
                                                        <option key={key} value={key}>{ENTITIES[key as FieldType]}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Field (Wider) */}
                                            <div className="w-64 shrink-0">
                                                <select 
                                                    value={filter.field}
                                                    onChange={(e) => updateFilter(filter.id, 'field', e.target.value)}
                                                    className="w-full text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-primary/20"
                                                >
                                                    {FIELDS[filter.entity].map(f => (
                                                        <option key={f.key} value={f.key}>{f.label}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Operator (Widened to w-60 to avoid overlap) */}
                                            <div className="w-60 shrink-0">
                                                <select 
                                                    value={filter.operator}
                                                    onChange={(e) => updateFilter(filter.id, 'operator', e.target.value)}
                                                    className="w-full text-xs font-mono font-medium bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20"
                                                >
                                                    {Object.keys(OPERATORS).map(op => (
                                                        <option key={op} value={op}>{OPERATORS[op as ComparisonOperator]}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Value */}
                                            <div className="flex-1">
                                                <input 
                                                    type="text" 
                                                    disabled={filter.operator === 'IS_EMPTY' || filter.operator === 'IS_NOT_EMPTY'}
                                                    value={filter.value}
                                                    onChange={(e) => updateFilter(filter.id, 'value', e.target.value)}
                                                    className={`w-full text-sm font-bold border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:bg-gray-100 disabled:text-gray-400 ${filter.operator === 'IN_LIST' ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200' : ''}`}
                                                    placeholder={filter.operator === 'BETWEEN' ? 'Wert1;Wert2' : filter.operator === 'IN_LIST' ? 'Wert1; Wert2; Wert3...' : 'Wert eingeben...'}
                                                />
                                                {filter.operator === 'IN_LIST' && (
                                                    <p className="text-[9px] text-yellow-600 dark:text-yellow-400 mt-1 pl-1">
                                                        Mehrere Werte mit Semikolon trennen (Batch-Suche)
                                                    </p>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <button 
                                                onClick={() => removeFilter(filter.id)}
                                                disabled={filters.length === 1}
                                                className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-0"
                                                title="Filter entfernen"
                                            >
                                                <span className="material-symbols-outlined text-lg">delete</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Query Preview (SQL-like) */}
                            <div className="bg-slate-900 rounded-xl p-5 font-mono text-xs text-green-400 overflow-x-auto shadow-inner border border-slate-800">
                                <span className="text-purple-400 font-bold">SELECT</span> <span className="text-white">*</span> <span className="text-purple-400 font-bold">FROM</span> <span className="text-blue-300">AEGIS_MASTER_INDEX</span> <span className="text-purple-400 font-bold">WHERE</span><br/>
                                <div className="mt-2 pl-4 border-l-2 border-slate-700 space-y-1">
                                    {filters.map((f, i) => (
                                        <div key={f.id} className="whitespace-nowrap">
                                            {i > 0 && <span className="text-yellow-400 font-bold mr-2">{f.logic}</span>}
                                            <span className="text-cyan-300">{f.entity}</span>
                                            <span className="text-gray-500">.</span>
                                            <span className="text-blue-300">{f.field}</span> 
                                            <span className="text-white mx-2 font-bold">
                                                {f.operator === 'EQUALS' ? '=' : 
                                                 f.operator === 'CONTAINS' ? 'LIKE' : 
                                                 f.operator === 'GREATER' ? '>' : 
                                                 f.operator === 'IN_LIST' ? 'IN' :
                                                 f.operator}
                                            </span>
                                            {f.operator !== 'IS_EMPTY' && f.operator !== 'IS_NOT_EMPTY' && (
                                                <span className="text-orange-300">
                                                    {f.operator === 'IN_LIST' 
                                                        ? `(${f.value.split(';').map(v => `'${v.trim()}'`).join(', ')})`
                                                        : `'${f.value}'`
                                                    }
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-2 pt-2 border-t border-slate-800 text-gray-500">
                                    <span className="text-purple-400 font-bold">LIMIT</span> {maxResults}
                                </div>
                            </div>

                        </div>

                        {/* RIGHT COLUMN: Settings & Actions (Narrower) */}
                        <div className="col-span-12 lg:col-span-3 space-y-6">
                            
                            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-100 dark:border-gray-800 pb-2">Konfiguration</h3>
                                
                                <div className="space-y-6">
                                    {/* Recursion Depth */}
                                    <div>
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Schleifensuche (Tiefe)</label>
                                            <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs font-bold">{recursionDepth} Ebenen</span>
                                        </div>
                                        <input 
                                            type="range" 
                                            min="0" 
                                            max="5" 
                                            step="1"
                                            value={recursionDepth}
                                            onChange={(e) => setRecursionDepth(parseInt(e.target.value))}
                                            className="w-full accent-indigo-600 cursor-pointer h-2 bg-gray-200 rounded-lg appearance-none"
                                        />
                                        <p className="text-[10px] text-gray-400 mt-2 leading-tight">
                                            0 = Nur Direkttreffer.<br/>
                                            >1 = Verfolgt Beziehungen rekursiv (z.B. Halter -> andere KFZ -> Mitfahrer).
                                        </p>
                                    </div>

                                    {/* Result Limit */}
                                    <div>
                                        <label className="text-sm font-bold text-gray-700 dark:text-gray-300 block mb-2">Max. Trefferanzahl</label>
                                        <select 
                                            value={maxResults}
                                            onChange={(e) => setMaxResults(parseInt(e.target.value))}
                                            className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-white dark:bg-gray-900"
                                        >
                                            <option value="100">100 (Schnell)</option>
                                            <option value="500">500 (Standard)</option>
                                            <option value="2000">2000 (Umfangreich)</option>
                                            <option value="10000">10.000 (Maximal)</option>
                                        </select>
                                    </div>

                                    {/* Toggles */}
                                    <div className="space-y-3 pt-2">
                                        <label className="flex items-start gap-3 cursor-pointer group">
                                            <input 
                                                type="checkbox" 
                                                className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                                checked={enableFuzzy}
                                                onChange={(e) => setEnableFuzzy(e.target.checked)}
                                            />
                                            <div>
                                                <span className="block text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 transition-colors">Unscharfe Suche</span>
                                                <span className="block text-[10px] text-gray-500">Phonetisch / Tippfehler</span>
                                            </div>
                                        </label>
                                        
                                        <label className="flex items-start gap-3 cursor-pointer group">
                                            <input 
                                                type="checkbox" 
                                                className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                                checked={includeArchived}
                                                onChange={(e) => setIncludeArchived(e.target.checked)}
                                            />
                                            <div>
                                                <span className="block text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 transition-colors">Archivbestände</span>
                                                <span className="block text-[10px] text-gray-500">Inkl. Altsysteme (längere Dauer)</span>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900 p-5 rounded-xl shadow-sm">
                                <div className="flex items-start gap-3 mb-5">
                                    <span className="material-symbols-outlined text-indigo-600 text-2xl">info</span>
                                    <p className="text-xs text-indigo-800 dark:text-indigo-300 font-medium leading-relaxed">
                                        Die Auswertung komplexer Suchmuster kann je nach Tiefe und Datenmenge mehrere Minuten in Anspruch nehmen.
                                    </p>
                                </div>
                                <button className="w-full py-4 bg-indigo-600 text-white font-black rounded-xl shadow-lg hover:bg-indigo-700 hover:shadow-indigo-500/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined">play_circle</span>
                                    AUSWERTUNG STARTEN
                                </button>
                                <button 
                                    className="w-full mt-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-xs"
                                    onClick={() => setFilters([{ id: '1', logic: 'AND', entity: 'PERSON', field: 'lastName_phonetic', operator: 'EQUALS', value: '' }])}
                                >
                                    ZURÜCKSETZEN
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
