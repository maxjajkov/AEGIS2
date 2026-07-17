
import React, { useState } from 'react';
import { ZulassungsbescheinigungTeil1, CarData } from './ZulassungsbescheinigungTeil1';

// MOCK DATA
const MOCK_CAR_DATA: CarData = {
    amtlichesKennzeichen: 'K - XY 123',
    nachname: 'Jajkov',
    vorname: 'Max',
    adresse: 'Rheingasse 14',
    plzOrt: '53113 Bonn',
    erstzulassung: '15.03.2018',
    hsn: '0603',
    tsn: 'BKV00022',
    klasse: 'M1',
    aufbau: 'AC',
    fin: 'WVWZZZAUZJP123456',
    checkDigit: '3',
    marke: 'VOLKSWAGEN - VW',
    typ: 'GOLF VII',
    variante: 'AU / AC45...',
    herstellerKurz: 'VOLKSWAGEN',
    bezeichnungKlasse: 'FZ.Z.PERS.BEF.B. 8 SPL.',
    bezeichnungAufbau: 'KOMBI-LIMOUSINE',
    emissionEg: '715/2007*136/2014W',
    emissionKlasse: 'EURO 6;W;PI/CI; M, N1 I',
    kraftstoff: 'DIESEL',
    kraftstoffCode: '0002',
    emissionCode: '36W0',
    hubraum: '01968',
    achsen: '02',
    antriebsachsen: '01',
    leistung: '0110',
    drehzahl: '03500',
    speed: '216',
    laenge: '04255',
    breite: '01790',
    hoehe: '01452',
    masseLeer: '01355',
    tank: '-',
    stuetzlast: '00088',
    leistGewicht: '-',
    masseGesamt: '01860',
    masseGesamtNat: '01860',
    geraeuschStand: '072',
    geraeuschDrehzahl: '02375',
    geraeuschFahr: '069',
    anhLastGeb: '01600',
    anhLastUngeb: '00750',
    sitze: '005',
    stehplaetze: '-',
    reifen1: '205/55 R16 91V',
    reifen2: '205/55 R16 91V',
    reifen3: '',
    farbe: 'GRAU',
    farbeCode: '7',
    egTyp: 'e1*2001/116*0242*24',
    datumK: '12.01.2018',
    merkmal: 'K',
    nrBrief: 'WQ341047',
    bemerkungen: 'ZUSATZ: BEMERKUNGEN U. AUSNAHMEN* DATUM ZUR EMISSIONSKLASSE: 15.03.2018* MIT ANHÄNGERKUPPLUNG* REIFENFABRIKATSBINDUNG GEM. BETRIEBSERLAUBNIS BEACHTEN*',
    hu: '03/25',
    datumAusstellung: '20.03.2018'
};

type ViewSection = 'SHORT' | 'OWNER' | 'TECH' | 'ZB1' | 'ZB2' | 'INSURANCE';

export const ResultZevisCar: React.FC = () => {
    const [activeSection, setActiveSection] = useState<ViewSection>('SHORT');
    const d = MOCK_CAR_DATA;

    const NavButton = ({ id, label, icon }: { id: ViewSection, label: string, icon: string }) => (
        <button
            onClick={() => setActiveSection(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-lg transition-all ${
                activeSection === id 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 border border-transparent hover:border-gray-200'
            }`}
        >
            <span className="material-symbols-outlined text-lg">{icon}</span>
            {label}
        </button>
    );

    // Fix: Made children optional to resolve Property 'children' is missing error
    const ModernInfoCard = ({ title, icon, children }: { title: string, icon: string, children?: React.ReactNode }) => (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden mb-6">
            <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400">{icon}</span>
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">{title}</h3>
            </div>
            <div className="p-5">
                {children}
            </div>
        </div>
    );

    const KeyValueRow = ({ label, value }: { label: string, value: string }) => (
        <div className="flex justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
            <span className="text-xs font-bold text-gray-500 uppercase">{label}</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white text-right">{value}</span>
        </div>
    );

    return (
        <div className="flex-1 bg-[#f4f6f8] dark:bg-black/20 overflow-hidden flex flex-col">
            
            {/* Header / Context */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-8 py-4 shrink-0 shadow-sm z-10">
                <div className="flex justify-between items-center max-w-7xl mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="size-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            <span className="material-symbols-outlined text-2xl">directions_car</span>
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-black text-gray-900 dark:text-white font-mono tracking-tight">{d.amtlichesKennzeichen}</h1>
                                <span className="px-2 py-0.5 bg-green-100 text-green-800 text-[10px] font-bold rounded uppercase border border-green-200">Aktiv</span>
                            </div>
                            <p className="text-xs text-gray-500 font-medium">{d.marke} • {d.typ}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">pin</span>
                            {d.fin}
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Layout */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8 relative">
                    
                    {/* Content Column */}
                    <div className="col-span-12 lg:col-span-9 space-y-6">
                        
                        {activeSection === 'SHORT' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                {/* Top Stats */}
                                <div className="grid grid-cols-3 gap-6 mb-6">
                                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Halter</p>
                                        <p className="text-lg font-bold text-gray-900 dark:text-white truncate">{d.nachname}, {d.vorname}</p>
                                        <p className="text-xs text-gray-500 truncate">{d.plzOrt}</p>
                                    </div>
                                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                                        <div className="flex items-center gap-2 text-green-600 font-bold">
                                            <span className="material-symbols-outlined text-lg">check_circle</span>
                                            Versichert
                                        </div>
                                        <p className="text-xs text-gray-500">HUK Coburg • V-Nr. 992812</p>
                                    </div>
                                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Fahndung</p>
                                        <div className="flex items-center gap-2 text-gray-400 font-bold">
                                            <span className="material-symbols-outlined text-lg">search_off</span>
                                            Negativ
                                        </div>
                                        <p className="text-xs text-gray-500">Abfrage: INPOL/SIS (Heute)</p>
                                    </div>
                                </div>

                                <ModernInfoCard title="Technische Eckdaten" icon="build">
                                    <div className="grid grid-cols-2 gap-x-12 gap-y-1">
                                        <KeyValueRow label="Hersteller" value={d.herstellerKurz} />
                                        <KeyValueRow label="Modell" value={d.typ} />
                                        <KeyValueRow label="HSN / TSN" value={`${d.hsn} / ${d.tsn.substring(0,3)}`} />
                                        <KeyValueRow label="Erstzulassung" value={d.erstzulassung} />
                                        <KeyValueRow label="Kraftstoff" value={d.kraftstoff} />
                                        <KeyValueRow label="Leistung" value={`${d.leistung} kW`} />
                                        <KeyValueRow label="Farbe" value={d.farbe} />
                                        <KeyValueRow label="Nächste HU" value={d.hu} />
                                    </div>
                                </ModernInfoCard>

                                <div className="mt-8">
                                    <div className="flex items-center gap-2 mb-4 px-1">
                                        <span className="material-symbols-outlined text-gray-400">description</span>
                                        <h3 className="text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Dokumentenvorschau: Zulassungsbescheinigung Teil I</h3>
                                    </div>
                                    <ZulassungsbescheinigungTeil1 data={d} />
                                </div>
                            </div>
                        )}

                        {activeSection === 'ZB1' && (
                            <div className="animate-in zoom-in-95 duration-200">
                                <ZulassungsbescheinigungTeil1 data={d} />
                            </div>
                        )}

                        {/* Placeholder for other sections */}
                        {!['SHORT', 'ZB1'].includes(activeSection) && (
                            <div className="flex flex-col items-center justify-center h-96 bg-white dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl text-gray-400">
                                <span className="material-symbols-outlined text-6xl mb-4 opacity-20">construction</span>
                                <h3 className="text-lg font-bold text-gray-600 dark:text-gray-300">In Entwicklung</h3>
                                <p className="text-sm">Die Ansicht "{activeSection}" ist noch nicht implementiert.</p>
                            </div>
                        )}

                    </div>

                    {/* Right Navigation Column (Floating) */}
                    <div className="col-span-12 lg:col-span-3">
                        <div className="sticky top-4 space-y-2">
                            <NavButton id="SHORT" label="Kurzauskunft" icon="dashboard" />
                            <NavButton id="OWNER" label="Halterdaten" icon="person" />
                            <NavButton id="TECH" label="Technische Daten" icon="build" />
                            <div className="h-px bg-gray-200 dark:bg-gray-700 my-2 mx-4"></div>
                            <NavButton id="ZB1" label="Zulassungsbesch. I" icon="description" />
                            <NavButton id="ZB2" label="Zulassungsbesch. II" icon="article" />
                            <NavButton id="INSURANCE" label="Versicherung" icon="security" />
                            
                            <div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                                <button className="w-full py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white rounded-lg font-bold text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined">print</span>
                                    Druckansicht
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};
