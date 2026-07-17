
import React, { useState } from 'react';

interface PersonalSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    isTabletMode?: boolean;
    onTabletModeChange?: (val: boolean) => void;
}

type SettingsTab = 'GENERAL' | 'APPEARANCE' | 'NOTIFICATIONS' | 'SECURITY' | 'SHORTCUTS' | 'SIGNATURE' | 'ACCOUNT';

export const PersonalSettingsModal: React.FC<PersonalSettingsModalProps> = ({ 
    isOpen, 
    onClose,
    isTabletMode = false,
    onTabletModeChange
}) => {
    const [activeTab, setActiveTab] = useState<SettingsTab>('GENERAL');

    if (!isOpen) return null;

    const SectionTitle = ({ title, desc }: { title: string, desc: string }) => (
        <div className="mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
            <p className="text-sm text-gray-500">{desc}</p>
        </div>
    );

    const Toggle = ({ label, desc, checked, onChange }: { label: string, desc?: string, checked?: boolean, onChange?: (val: boolean) => void }) => (
        <div className="flex items-center justify-between py-3">
            <div>
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{label}</p>
                {desc && <p className="text-xs text-gray-500">{desc}</p>}
            </div>
            <button 
                onClick={() => onChange?.(!checked)}
                className={`w-11 h-6 rounded-full transition-colors relative ${checked ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
                <div className={`absolute top-1 size-4 bg-white rounded-full transition-transform ${checked ? 'left-6' : 'left-1'}`}></div>
            </button>
        </div>
    );

    const Select = ({ label, options, value }: { label: string, options: string[], value: string }) => (
        <div className="py-3">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
            <select className="w-full text-sm border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg p-2.5" defaultValue={value}>
                {options.map(opt => <option key={opt}>{opt}</option>)}
            </select>
        </div>
    );

    const NavButton = ({ id, icon, label }: { id: SettingsTab, icon: string, label: string }) => (
        <button 
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${
                activeTab === id 
                ? 'bg-primary text-white shadow-md' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
        >
            <span className="material-symbols-outlined text-lg">{icon}</span>
            {label}
        </button>
    );

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 w-full max-w-6xl h-[85vh] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex overflow-hidden animate-in zoom-in-95 duration-200">
                
                <div className="w-72 bg-gray-50 dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 flex flex-col p-4 shrink-0">
                    <div className="mb-8 px-2 pt-2">
                        <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-gray-400">settings</span>
                            Einstellungen
                        </h2>
                    </div>
                    
                    <nav className="space-y-1 flex-1 overflow-y-auto custom-scrollbar pr-2">
                        <NavButton id="GENERAL" icon="tune" label="Allgemein" />
                        <NavButton id="ACCOUNT" icon="account_circle" label="Mein Konto" />
                        <NavButton id="APPEARANCE" icon="palette" label="Darstellung & Design" />
                        <NavButton id="NOTIFICATIONS" icon="notifications" label="Benachrichtigungen" />
                        <div className="my-4 h-px bg-gray-200 dark:bg-gray-700 mx-2"></div>
                        <NavButton id="SECURITY" icon="security" label="Sicherheit & Sitzung" />
                        <NavButton id="SIGNATURE" icon="ink_pen" label="Digitale Signatur" />
                        <NavButton id="SHORTCUTS" icon="keyboard" label="Tastenkürzel" />
                    </nav>

                    <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-400 text-center">
                        AEGIS Client v4.4.0 <br/> Build 20240415
                    </div>
                </div>

                <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-gray-900">
                    <div className="h-16 px-8 flex items-center justify-between border-b border-gray-100 dark:border-gray-800 shrink-0">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span>Einstellungen</span>
                            <span className="material-symbols-outlined text-xs">chevron_right</span>
                            <span className="font-bold text-primary">
                                {activeTab === 'GENERAL' && 'Allgemein'}
                                {activeTab === 'ACCOUNT' && 'Mein Konto'}
                                {activeTab === 'APPEARANCE' && 'Darstellung'}
                                {activeTab === 'NOTIFICATIONS' && 'Benachrichtigungen'}
                                {activeTab === 'SECURITY' && 'Sicherheit'}
                                {activeTab === 'SIGNATURE' && 'Signatur'}
                                {activeTab === 'SHORTCUTS' && 'Tastenkürzel'}
                            </span>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={onClose} className="px-4 py-2 text-gray-500 hover:text-gray-900 dark:hover:text-white font-bold text-sm transition-colors">Schließen</button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                        <div className="max-w-3xl">
                            
                            {activeTab === 'GENERAL' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <section>
                                        <SectionTitle title="Systemverhalten" desc="Grundlegende Einstellungen zur Anwendung." />
                                        <div className="space-y-2">
                                            <Select label="Sprache" options={['Deutsch (Standard)', 'Englisch (Interface Only)']} value="Deutsch (Standard)" />
                                            <Select label="Startseite" options={['Dashboard (Meine Vorgänge)', 'Alle Vorgänge', 'Letzte Ansicht']} value="Dashboard (Meine Vorgänge)" />
                                            <Toggle label="Automatische Speicherung" desc="Entwürfe alle 2 Minuten speichern" checked={true} />
                                            <Toggle 
                                                label="Tablett-Modus" 
                                                desc="Kompaktansicht: Blendet die rechte Seitenleiste aus für mehr Arbeitsfläche." 
                                                checked={isTabletMode} 
                                                onChange={onTabletModeChange}
                                            />
                                            <Toggle label="Browser-Benachrichtigungen" desc="Systemmeldungen auch anzeigen, wenn der Browser im Hintergrund ist" checked={false} />
                                        </div>
                                    </section>
                                    <section>
                                        <SectionTitle title="Regionaleinstellungen" desc="Datums- und Zeitformate." />
                                        <div className="grid grid-cols-2 gap-4">
                                            <Select label="Datumsformat" options={['DD.MM.YYYY', 'YYYY-MM-DD']} value="DD.MM.YYYY" />
                                            <Select label="Zeitzone" options={['Europe/Berlin (GMT+1)', 'UTC']} value="Europe/Berlin (GMT+1)" />
                                        </div>
                                    </section>
                                </div>
                            )}

                            {activeTab === 'APPEARANCE' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <section>
                                        <SectionTitle title="Erscheinungsbild" desc="Passen Sie das Design an Ihre Umgebung an." />
                                        <div className="grid grid-cols-3 gap-4 mb-6">
                                            <button className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-primary bg-primary/5">
                                                <div className="w-full h-20 bg-gray-100 rounded-lg border border-gray-200"></div>
                                                <span className="text-xs font-bold text-primary">System (Auto)</span>
                                            </button>
                                            <button className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-transparent hover:border-gray-200">
                                                <div className="w-full h-20 bg-white rounded-lg border border-gray-200 shadow-sm"></div>
                                                <span className="text-xs font-bold text-gray-500">Hell</span>
                                            </button>
                                            <button className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-transparent hover:border-gray-200">
                                                <div className="w-full h-20 bg-gray-900 rounded-lg border border-gray-700 shadow-sm"></div>
                                                <span className="text-xs font-bold text-gray-500">Dunkel</span>
                                            </button>
                                        </div>
                                        <Toggle label="Hoher Kontrast" desc="Erhöht die Lesbarkeit von Texten und Grenzen" checked={false} />
                                        <Toggle label="Animationen reduzieren" desc="Verzichtet auf weiche Übergänge für mehr Performance" checked={false} />
                                    </section>
                                    <section>
                                        <SectionTitle title="Listenansichten" desc="Darstellung von Tabellen und Listen." />
                                        <Select label="Zeilendichte" options={['Kompakt', 'Normal', 'Gemütlich']} value="Normal" />
                                        <Select label="Vorschau in Listen" options={['Keine', '3 Zeilen', '5 Zeilen']} value="3 Zeilen" />
                                    </section>
                                </div>
                            )}

                            {activeTab === 'NOTIFICATIONS' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <section>
                                        <SectionTitle title="Benachrichtigungskanäle" desc="Wo möchten Sie informiert werden?" />
                                        <Toggle label="In-App Benachrichtigungen" desc="Popups und Glocken-Symbol" checked={true} />
                                        <Toggle label="E-Mail Benachrichtigungen" desc="An poststelle...polizei.nrw.de" checked={true} />
                                        <Toggle label="Desktop Push (Browser)" desc="Erfordert Browser-Berechtigung" checked={false} />
                                    </section>
                                    <section>
                                        <SectionTitle title="Ereignisse" desc="Wann sollen wir Sie stören?" />
                                        <div className="space-y-1">
                                            <Toggle label="Zuweisung neuer Vorgänge" checked={true} />
                                            <Toggle label="Eingang neuer Dokumente / Post" checked={true} />
                                            <Toggle label="Fristen & Wiedervorlagen" checked={true} />
                                            <Toggle label="Genehmigungen (DGL)" checked={true} />
                                            <Toggle label="Statusänderungen durch Andere" checked={false} />
                                        </div>
                                    </section>
                                </div>
                            )}

                            {activeTab === 'SECURITY' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <section>
                                        <SectionTitle title="Sitzungssicherheit" desc="Automatische Abmeldung und Sperrung." />
                                        <Select label="Bildschirmsperre nach Inaktivität" options={['5 Minuten', '10 Minuten', '15 Minuten', 'Nie (Nicht empfohlen)']} value="10 Minuten" />
                                        <Toggle label="Automatische Abmeldung beim Schließen des Tabs" checked={true} />
                                    </section>
                                    <section>
                                        <SectionTitle title="Audit & Protokoll" desc="Ihre letzten Anmeldungen." />
                                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden text-xs">
                                            <div className="grid grid-cols-3 p-3 font-bold bg-gray-100 dark:bg-gray-700 text-gray-500">
                                                <span>Zeitpunkt</span>
                                                <span>IP / Standort</span>
                                                <span>Status</span>
                                            </div>
                                            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                                                <div className="grid grid-cols-3 p-3">
                                                    <span>Gerade eben</span>
                                                    <span>Internes Netz (LAN)</span>
                                                    <span className="text-green-600 font-bold">Aktiv</span>
                                                </div>
                                                <div className="grid grid-cols-3 p-3">
                                                    <span>Heute, 05:55 Uhr</span>
                                                    <span>Internes Netz (LAN)</span>
                                                    <span className="text-gray-500">Erfolgreich</span>
                                                </div>
                                                <div className="grid grid-cols-3 p-3">
                                                    <span>Gestern, 13:40 Uhr</span>
                                                    <span>VPN Client 12</span>
                                                    <span className="text-gray-500">Erfolgreich</span>
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </div>
                            )}

                            {activeTab === 'SHORTCUTS' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <SectionTitle title="Tastenkombinationen" desc="Effizienteres Arbeiten mit Hotkeys." />
                                    <div className="grid grid-cols-2 gap-4">
                                        {[
                                            { label: 'Neuer Vorgang', keys: ['Ctrl', 'Alt', 'N'] },
                                            { label: 'Speichern', keys: ['Ctrl', 'S'] },
                                            { label: 'Suchen', keys: ['Ctrl', 'F'] },
                                            { label: 'Drucken', keys: ['Ctrl', 'P'] },
                                            { label: 'Verzeichnis öffnen', keys: ['Ctrl', 'D'] },
                                            { label: 'Recherche starten', keys: ['Ctrl', 'Shift', 'F'] },
                                            { label: 'Zwischenablage einfügen', keys: ['Ctrl', 'V'] },
                                            { label: 'Hilfe aufrufen', keys: ['F1'] },
                                        ].map((sc, idx) => (
                                            <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                                                <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{sc.label}</span>
                                                <div className="flex gap-1">
                                                    {sc.keys.map(k => (
                                                        <kbd key={k} className="px-2 py-1 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded text-xs font-mono font-bold text-gray-500 shadow-sm">{k}</kbd>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900 rounded-lg text-sm text-blue-800 dark:text-blue-300">
                                        <p className="flex items-center gap-2">
                                            <span className="material-symbols-outlined text-lg">info</span>
                                            Tastenkürzel können in dieser Version nicht angepasst werden.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {(activeTab === 'ACCOUNT' || activeTab === 'SIGNATURE') && (
                                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                                    <span className="material-symbols-outlined text-6xl mb-4 text-gray-200 dark:text-gray-700">construction</span>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">In Arbeit</h3>
                                    <p className="text-sm">Dieser Einstellungsbereich wird derzeit überarbeitet.</p>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
