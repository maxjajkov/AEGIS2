
import React, { useState, useEffect } from 'react';

interface UserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onOpenSettings?: () => void; 
}

type StationContext = {
    station: string;
    unit: string;
    role: string;
    funcPhone: string;
    funcMail: string;
};

export const UserModal: React.FC<UserModalProps> = ({ isOpen, onClose, onOpenSettings }) => {
    const [context, setContext] = useState<StationContext>({
        station: 'Dienststelle 12 (Innenstadt)',
        unit: 'Dienstgruppe A',
        role: 'Level 4 (DGL)',
        funcPhone: '+49 211 870-1234',
        funcMail: 'poststelle.duesseldorf.pw-mitte@polizei.nrw.de'
    });

    const [view, setView] = useState<'PROFILE' | 'SWITCH_SELECT'>('PROFILE');
    const [switchState, setSwitchState] = useState<'IDLE' | 'CONFIRM' | 'LOADING' | 'SUCCESS'>('IDLE');
    const [pendingContext, setPendingContext] = useState<StationContext | null>(null);
    const [loadingStep, setLoadingStep] = useState(0);

    const heimDienststelle = 'Dienststelle 12 (Innenstadt)';

    const personalData = {
        name: 'Sebastian Müller',
        rank: 'Polizeihauptkommissar',
        id: 'NRW-1984229',
        cardId: 'D-8829102',
        persPhone: '+49 174 992281',
        persMail: 'sebastian.mueller@polizei.nrw.de'
    };

    const [expandSoko, setExpandSoko] = useState(false);
    const [expandHome, setExpandHome] = useState(false);

    const homeUnits = [
        { name: 'Dienstgruppe A', locked: false },
        { name: 'Dienstgruppe B', locked: true },
        { name: 'Dienstgruppe C', locked: true },
        { name: 'Dienstgruppe D', locked: true },
        { name: 'Dienstgruppe E', locked: true },
    ];

    const sokoUnits = [
        { name: 'Einsatzführung / Leitung', locked: true },
        { name: 'Hinweisbearbeitung', locked: true },
        { name: 'Ermittlungen', locked: false },
        { name: 'Spurenauswertung', locked: true },
        { name: 'Finanzermittlung', locked: true },
        { name: 'Operative Maßnahmen', locked: true }
    ];

    useEffect(() => {
        if (!isOpen) {
            setView('PROFILE');
            setSwitchState('IDLE');
            setPendingContext(null);
            setExpandHome(false);
            setExpandSoko(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (switchState === 'LOADING') {
            const steps = [
                'Verbindung zum IDM-Server...',
                'Prüfe Berechtigungszertifikate...',
                'Lade Funktionspostfach...',
                'Synchronisiere Vorgangszugriffe...',
                'Abschluss...'
            ];
            
            let currentStep = 0;
            const interval = setInterval(() => {
                if (currentStep >= steps.length) {
                    clearInterval(interval);
                    setSwitchState('SUCCESS');
                    setTimeout(() => {
                        if (pendingContext) setContext(pendingContext);
                        setView('PROFILE');
                        setSwitchState('IDLE');
                        setPendingContext(null);
                    }, 800);
                } else {
                    setLoadingStep(currentStep);
                    currentStep++;
                }
            }, 600);

            return () => clearInterval(interval);
        }
    }, [switchState, pendingContext]);

    if (!isOpen) return null;

    const handleSelectTarget = (station: string, unit: string, role: string, locked: boolean) => {
        if (locked) return;
        
        const isSoko = station.includes('SOKO');
        const newContext: StationContext = {
            station,
            unit,
            role,
            funcPhone: isSoko ? '+49 211 870-9988' : '+49 211 870-1234',
            funcMail: isSoko ? 'soko.rhein.ermittlungen@polizei.nrw.de' : 'poststelle.duesseldorf.pw-mitte@polizei.nrw.de'
        };

        setPendingContext(newContext);
        setSwitchState('CONFIRM');
    };

    const startSwitch = () => {
        setSwitchState('LOADING');
        setLoadingStep(0);
    };

    const handleSettingsClick = () => {
        if (onOpenSettings) {
            onOpenSettings();
        }
    };

    const renderLoadingScreen = () => {
        const loadingTexts = [
            'Authentifiziere...',
            'Validiere Rolle...',
            'Lade Funktionsdaten...',
            'Synchronisiere...',
            'Fertig'
        ];

        return (
            <div className="absolute inset-0 z-20 bg-white dark:bg-gray-900 flex flex-col items-center justify-center p-8 animate-in fade-in duration-300">
                {switchState === 'SUCCESS' ? (
                    <div className="flex flex-col items-center animate-in zoom-in duration-300">
                        <div className="size-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-4">
                            <span className="material-symbols-outlined text-5xl">check</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Anmeldung erfolgreich</h3>
                        <p className="text-sm text-gray-500 mt-2">Dienststelle gewechselt.</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center w-full max-w-xs">
                        <div className="relative size-16 mb-6">
                            <div className="absolute inset-0 rounded-full border-4 border-gray-100 dark:border-gray-800"></div>
                            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="material-symbols-outlined text-primary text-xl">shield</span>
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Dienststellenwechsel</h3>
                        <p className="text-xs text-primary font-mono mb-6">{pendingContext?.station}</p>
                        
                        <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden mb-2">
                            <div 
                                className="h-full bg-primary transition-all duration-500 ease-out" 
                                style={{ width: `${((loadingStep + 1) / 5) * 100}%` }}
                            ></div>
                        </div>
                        <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{loadingTexts[loadingStep]}</p>
                    </div>
                )}
            </div>
        );
    };

    const renderConfirmation = () => (
        <div className="absolute inset-0 z-20 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm flex flex-col items-center justify-center p-8 animate-in fade-in duration-200">
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl p-6">
                <div className="flex items-center gap-4 mb-4 text-orange-600">
                    <span className="material-symbols-outlined text-3xl">domain_add</span>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Kontext wechseln?</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                    Sie melden sich an der Dienststelle <strong>{context.station}</strong> ab und treten den Dienst bei <strong>{pendingContext?.station} ({pendingContext?.unit})</strong> an.
                </p>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg border border-orange-100 dark:border-orange-800 mb-6">
                    <p className="text-xs text-orange-800 dark:text-orange-300 flex gap-2">
                        <span className="material-symbols-outlined text-sm">warning</span>
                        Aktive Vorgangsbearbeitungen werden pausiert.
                    </p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => { setSwitchState('IDLE'); setPendingContext(null); }}
                        className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                        Abbrechen
                    </button>
                    <button 
                        onClick={startSwitch}
                        className="flex-1 py-2.5 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                    >
                        Wechseln
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200" onClick={onClose}>
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-5xl border border-gray-200 dark:border-gray-700 overflow-hidden flex h-[850px] relative" onClick={e => e.stopPropagation()}>
                
                {(switchState === 'LOADING' || switchState === 'SUCCESS') && renderLoadingScreen()}
                {switchState === 'CONFIRM' && renderConfirmation()}

                <div className="w-72 bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col shrink-0">
                    <div className="p-8 border-b border-gray-200 dark:border-gray-700 text-center bg-white dark:bg-gray-800/50">
                        <div className="size-24 mx-auto rounded-full p-1 bg-gradient-to-tr from-blue-500 to-indigo-600 shadow-lg mb-4">
                            <div className="size-full rounded-full border-2 border-white dark:border-gray-900 bg-gray-200 bg-cover bg-center" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBfcD3Vx5usyiaMr0xnXowKwe_SB33fFdMVViMyIlu-5TwS8SIgWtJwp5ueFaZ72scPVkGKwK5_kiK_VKJt0gaePOdGiW4QmWWiq0XRxJ54JH6P_jzxR63uUoAZ82lxmpMmzYCo6PoMCTg0ce_YM6L3VD7tjWxPwgj1ZgrfCs6kTtiqiAuAut7lhGqnOEZs51iZ6zjK0nghuPwCECQgX8zeoJOSstoe-50mh9_MnujtRLHGOW0Ou0PoZHX3uLKlqqytotDIzYoS-TMI")' }}></div>
                        </div>
                        <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wide leading-tight">{personalData.name}</h2>
                        <p className="text-xs text-primary font-bold mt-1">{personalData.rank}</p>
                        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-[10px] font-bold uppercase border border-green-200 dark:border-green-800">
                            <span className="size-2 rounded-full bg-green-500 animate-pulse"></span>
                            Im Dienst
                        </div>
                    </div>

                    <nav className="flex-1 p-4 space-y-2">
                        <button 
                            onClick={() => setView('PROFILE')}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${view === 'PROFILE' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm border border-gray-100 dark:border-gray-600' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        >
                            <span className="material-symbols-outlined text-xl">id_card</span>
                            Dienstausweis & Profil
                        </button>
                        <button 
                            onClick={() => setView('SWITCH_SELECT')}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${view === 'SWITCH_SELECT' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm border border-gray-100 dark:border-gray-600' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        >
                            <span className="material-symbols-outlined text-xl">domain_add</span>
                            Dienststellenwechsel
                        </button>
                    </nav>

                    <div className="p-6 border-t border-gray-200 dark:border-gray-700 space-y-3">
                        <button 
                            onClick={handleSettingsClick}
                            className="w-full flex items-center justify-center gap-2 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <span className="material-symbols-outlined text-base">settings</span> Einstellungen
                        </button>
                        <button className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">
                            <span className="material-symbols-outlined text-base">logout</span> Abmelden
                        </button>
                    </div>
                </div>

                <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 overflow-y-auto custom-scrollbar relative">
                    <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors z-10 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                        <span className="material-symbols-outlined text-2xl">close</span>
                    </button>

                    {view === 'PROFILE' && (
                        <div className="p-10 max-w-4xl mx-auto w-full">
                            <div className="mb-10">
                                <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Dienstausweis</h2>
                                <p className="text-base text-gray-500">Persönliche Daten und aktive Funktionszuweisung</p>
                            </div>

                            <section className="mb-10">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">person</span> Persönliche Stammdaten
                                </h3>
                                <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 grid grid-cols-3 gap-8">
                                    <div className="col-span-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Name</label>
                                        <p className="font-bold text-lg text-gray-900 dark:text-white">{personalData.name}</p>
                                    </div>
                                    <div className="col-span-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Dienstgrad</label>
                                        <p className="font-bold text-lg text-gray-900 dark:text-white">{personalData.rank}</p>
                                    </div>
                                    <div className="col-span-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Personalnummer</label>
                                        <p className="font-mono text-base text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700 inline-block">{personalData.id}</p>
                                    </div>
                                    <div className="col-span-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Ausweis-ID</label>
                                        <p className="font-mono text-base text-gray-700 dark:text-gray-300">{personalData.cardId}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Pers. Erreichbarkeit</label>
                                        <div className="flex gap-6">
                                            <p className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                <span className="material-symbols-outlined text-sm text-gray-400">smartphone</span> {personalData.persPhone}
                                            </p>
                                            <p className="text-base text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                                <span className="material-symbols-outlined text-sm text-gray-400">mail</span> {personalData.persMail}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-2">
                                        <span className="material-symbols-outlined text-sm">badge</span> Aktive Funktion
                                    </h3>
                                    <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase rounded-full border border-blue-100 dark:border-blue-800">
                                        Status: Angemeldet
                                    </span>
                                </div>
                                
                                <div className="bg-white dark:bg-gray-800 border-l-4 border-l-blue-500 border-y border-r border-gray-200 dark:border-gray-700 rounded-r-2xl p-8 shadow-sm">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="col-span-2 pb-6 border-b border-gray-100 dark:border-gray-700">
                                            <label className="block text-[10px] font-bold text-blue-400 uppercase tracking-wide mb-1">Dienststelle & Einheit</label>
                                            <p className="text-2xl font-black text-gray-900 dark:text-white leading-tight mb-1">{context.station}</p>
                                            <p className="text-lg font-medium text-gray-600 dark:text-gray-300">{context.unit}</p>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Rolle / Rechte</label>
                                            <p className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                                <span className="material-symbols-outlined text-base text-yellow-500">verified_user</span> 
                                                {context.role}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Globale Admin-Rechte</label>
                                            <p className="font-bold text-lg text-gray-400 italic">Keine zugewiesen</p>
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-3">Funktionale Erreichbarkeit (Dienststelle)</label>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700">
                                                    <div className="size-8 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-gray-400 shadow-sm">
                                                        <span className="material-symbols-outlined text-sm">call</span>
                                                    </div>
                                                    <span className="text-sm font-mono font-bold text-gray-800 dark:text-gray-200">{context.funcPhone}</span>
                                                </div>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700">
                                                    <div className="size-8 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-gray-400 shadow-sm">
                                                        <span className="material-symbols-outlined text-sm">mail</span>
                                                    </div>
                                                    <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate" title={context.funcMail}>{context.funcMail}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {view === 'SWITCH_SELECT' && (
                        <div className="p-10 h-full flex flex-col max-w-4xl mx-auto w-full">
                            <div className="mb-8 shrink-0">
                                <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Kontext wählen</h2>
                                <p className="text-base text-gray-500">Bitte wählen Sie den Bereich für die neue Sitzung.</p>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-8">
                                
                                <div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="material-symbols-outlined text-gray-400 text-sm">home_pin</span>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Stammdienststelle</h3>
                                    </div>
                                    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800 shadow-sm">
                                        <button 
                                            onClick={() => setExpandHome(!expandHome)}
                                            className="w-full flex items-center justify-between p-5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="size-12 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 flex items-center justify-center border-2 border-white dark:border-gray-600 shadow-sm">
                                                    <span className="material-symbols-outlined text-2xl">home_work</span>
                                                </div>
                                                <div className="text-left">
                                                    <span className="block text-lg font-bold text-gray-900 dark:text-white">Heimdienststelle</span>
                                                    <span className="block text-sm text-gray-500">{heimDienststelle}</span>
                                                </div>
                                            </div>
                                            <div className={`size-8 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 transition-transform duration-200 ${expandHome ? 'rotate-180 bg-gray-200 dark:bg-gray-600' : ''}`}>
                                                <span className="material-symbols-outlined text-gray-500">expand_more</span>
                                            </div>
                                        </button>

                                        {expandHome && (
                                            <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 p-3 space-y-1 animate-in slide-in-from-top-2 duration-200">
                                                <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dienstgruppe wählen:</p>
                                                {homeUnits.map(unit => (
                                                    <button
                                                        key={unit.name}
                                                        onClick={() => handleSelectTarget(heimDienststelle, unit.name, 'Level 4 (DGL)', unit.locked)}
                                                        disabled={unit.locked}
                                                        className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-colors ${
                                                            unit.locked 
                                                                ? 'text-gray-400 cursor-not-allowed opacity-60' 
                                                                : context.unit === unit.name && context.station === heimDienststelle
                                                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <span className={`size-2 rounded-full ${unit.locked ? 'bg-gray-300' : 'bg-green-500'}`}></span>
                                                            {unit.name}
                                                        </div>
                                                        {unit.locked ? (
                                                            <span className="material-symbols-outlined text-xs">lock</span>
                                                        ) : (
                                                            context.unit === unit.name && context.station === heimDienststelle && (
                                                                <span className="text-[10px] uppercase bg-green-100 px-2 py-0.5 rounded border border-green-200">Aktiv</span>
                                                            )
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="h-px bg-gray-100 dark:bg-gray-800 w-full my-2"></div>

                                <div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="material-symbols-outlined text-gray-400 text-sm">hub</span>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Weitere Zuweisungen / Abordnungen</h3>
                                    </div>
                                    
                                    <div className="rounded-2xl border border-blue-100 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-900/10 overflow-hidden shadow-sm">
                                        <button 
                                            onClick={() => setExpandSoko(!expandSoko)}
                                            className="w-full flex items-center justify-between p-5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="size-12 rounded-xl bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300 flex items-center justify-center border-2 border-white dark:border-gray-900 shadow-sm">
                                                    <span className="material-symbols-outlined text-2xl">local_police</span>
                                                </div>
                                                <div className="text-left">
                                                    <span className="block text-lg font-bold text-gray-900 dark:text-white">SOKO Rhein</span>
                                                    <span className="block text-sm text-gray-500">Sonderkommission (Temporär)</span>
                                                </div>
                                            </div>
                                            <div className={`size-8 rounded-full flex items-center justify-center bg-blue-100/50 dark:bg-blue-800/30 transition-transform duration-200 ${expandSoko ? 'rotate-180 bg-blue-100' : ''}`}>
                                                <span className="material-symbols-outlined text-blue-400">expand_more</span>
                                            </div>
                                        </button>
                                        
                                        {expandSoko && (
                                            <div className="border-t border-blue-100 dark:border-blue-900/30 bg-white dark:bg-gray-900/50 p-3 space-y-1 animate-in slide-in-from-top-2 duration-200">
                                                <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Bereich wählen:</p>
                                                {sokoUnits.map(unit => (
                                                    <button
                                                        key={unit.name}
                                                        onClick={() => handleSelectTarget('SOKO Rhein', unit.name, 'Level 2 (SB)', unit.locked)}
                                                        disabled={unit.locked}
                                                        className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-colors ${
                                                            unit.locked 
                                                                ? 'text-gray-400 cursor-not-allowed opacity-60' 
                                                                : context.unit === unit.name && context.station === 'SOKO Rhein'
                                                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 cursor-pointer'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <span className={`size-2 rounded-full ${unit.locked ? 'bg-gray-300' : 'bg-blue-400'}`}></span>
                                                            {unit.name}
                                                        </div>
                                                        {unit.locked ? (
                                                            <span className="material-symbols-outlined text-xs">lock</span>
                                                        ) : (
                                                            context.unit === unit.name && context.station === 'SOKO Rhein' && (
                                                                <span className="text-[10px] uppercase bg-blue-100 px-2 py-0.5 rounded border border-blue-200">Aktiv</span>
                                                            )
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
    