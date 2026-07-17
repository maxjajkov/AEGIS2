
import React, { useState } from 'react';
import { EmaSearch } from '../../research/EmaSearch';
import { ZevisSearch } from '../../research/ZevisSearch';
import { InpolSearch } from '../../research/InpolSearch';
import { ResearchContextData } from '../../../types';

interface TrainingRegistersProps {
    onExit: () => void;
}

const STEPS = [
    { id: 1, title: 'Recherche-Grundlagen', subtitle: 'Der Erhebungskontext' },
    { id: 2, title: 'EMA Abfrage', subtitle: 'Personen & Anschriften' },
    { id: 3, title: 'ZEVIS Abfrage', subtitle: 'Fahrzeuge & Halter' },
    { id: 4, title: 'INPOL Fahndung', subtitle: 'Polizeiliche Erkenntnisse' },
    { id: 5, title: 'Abschluss', subtitle: 'Zusammenfassung' },
];

// Mock Context for display purposes
const MOCK_CONTEXT: ResearchContextData = {
    anlass: 'Ermittlung',
    aktenzeichen: '2024-TRAINING-REG',
    grund: 'Aufenthaltsermittlung Beschuldigter',
    verantwortlicher: 'Anwärter',
    method: 'offen',
    timestamp: new Date().toLocaleTimeString()
};

export const TrainingRegisters: React.FC<TrainingRegistersProps> = ({ onExit }) => {
    const [currentStep, setCurrentStep] = useState(1);

    const progress = (currentStep / STEPS.length) * 100;

    const handleNext = () => {
        if (currentStep < STEPS.length) {
            setCurrentStep(currentStep + 1);
        } else {
            onExit();
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-white dark:bg-gray-900 absolute inset-0 z-50 animate-in fade-in zoom-in-95 duration-300">
            {/* Header / Progress */}
            <div className="h-20 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-8 bg-white dark:bg-gray-900 shrink-0 z-30 relative shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="size-10 bg-purple-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
                        <span className="material-symbols-outlined">search</span>
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">
                            Training: Registerauskunft
                        </h2>
                        <p className="text-xs text-gray-500 font-bold mt-1">
                            Schritt {currentStep} von {STEPS.length}: <span className="text-purple-600">{STEPS[currentStep - 1].title}</span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4 w-1/3">
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-600 transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
                    </div>
                    <button onClick={onExit} className="text-gray-400 hover:text-red-500 transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-hidden flex relative">
                
                {/* Left: Instructions */}
                <div className="w-[350px] shrink-0 border-r border-gray-200 dark:border-gray-800 p-6 flex flex-col bg-white dark:bg-gray-900 overflow-y-auto shadow-[4px_0_24px_rgba(0,0,0,0.05)] z-20 relative">
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">
                                {STEPS[currentStep - 1].title}
                            </h1>
                            <h3 className="text-sm text-purple-600 font-bold uppercase tracking-wide">
                                {STEPS[currentStep - 1].subtitle}
                            </h3>
                        </div>
                        
                        <div className="prose dark:prose-invert text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-4">
                            {currentStep === 1 && (
                                <>
                                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border border-purple-100 dark:border-purple-800">
                                        <p className="font-bold text-purple-800 dark:text-purple-300 mb-2">Grundsatz:</p>
                                        <p className="text-xs">
                                            Jede Abfrage hinterlässt Spuren. Sie müssen vor jeder Recherche einen rechtlichen Anlass (z.B. Aktenzeichen) angeben.
                                        </p>
                                    </div>
                                    <p>
                                        Im rechten Bereich sehen Sie die <strong>aktive Protokollierung</strong>. In der echten Anwendung würden Sie hier zunächst ein Modal ausfüllen. Für dieses Training haben wir einen Übungskontext (Ermittlung) vorinstalliert.
                                    </p>
                                    <ul className="list-disc pl-4 space-y-2 mt-4 text-xs font-medium">
                                        <li>Prüfen Sie immer Ihre Zuständigkeit.</li>
                                        <li>Unterscheiden Sie zwischen Gefahr im Verzug (Verdeckt) und normaler Ermittlung (Offen/Teilverdeckt).</li>
                                    </ul>
                                </>
                            )}
                            {currentStep === 2 && (
                                <>
                                    <p>
                                        Das <strong>Einwohnermeldeamt (EMA)</strong> ist oft die erste Anlaufstelle zur Personenfeststellung.
                                    </p>
                                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border-l-4 border-green-500 shadow-sm">
                                        <p className="font-bold text-green-800 dark:text-green-300 mb-2 uppercase text-xs tracking-wider">Ihre Aufgabe</p>
                                        <ul className="list-disc pl-4 space-y-1 text-green-700 dark:text-green-400 font-medium">
                                            <li>Suchen Sie nach "Müller".</li>
                                            <li>Nutzen Sie die phonetische Suche bei unsicherer Schreibweise.</li>
                                            <li>Wechseln Sie oben auf den Reiter "Dokument", um nach Ausweisnummern zu suchen.</li>
                                        </ul>
                                    </div>
                                </>
                            )}
                            {currentStep === 3 && (
                                <>
                                    <p>
                                        Das <strong>Zentrale Verkehrsinformationssystem (ZEVIS)</strong> liefert Halterdaten und technische KFZ-Infos.
                                    </p>
                                    <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border-l-4 border-orange-500 shadow-sm">
                                        <p className="font-bold text-orange-800 dark:text-orange-300 mb-2 uppercase text-xs tracking-wider">Ihre Aufgabe</p>
                                        <ul className="list-disc pl-4 space-y-1 text-orange-700 dark:text-orange-400 font-medium">
                                            <li>Geben Sie ein Kennzeichen ein (z.B. K-XY 123).</li>
                                            <li>Achten Sie auf die Unterscheidung zwischen "Halter" (Eigentümer) und "Fahrer" (bei Kontrollen).</li>
                                        </ul>
                                    </div>
                                </>
                            )}
                            {currentStep === 4 && (
                                <>
                                    <p>
                                        <strong>INPOL</strong> ist das zentrale Fahndungssystem der deutschen Polizei. Hier prüfen Sie auf Haftbefehle, Ausschreibungen und Vorstrafen.
                                    </p>
                                    <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl border-l-4 border-red-500 shadow-sm">
                                        <p className="font-bold text-red-800 dark:text-red-300 mb-2 uppercase text-xs tracking-wider">Wichtig</p>
                                        <p className="text-red-700 dark:text-red-400 font-medium text-xs">
                                            Ein "Treffer" in INPOL erfordert meist sofortiges Handeln (z.B. Festnahme oder Meldung an ausschreibende Behörde).
                                        </p>
                                    </div>
                                </>
                            )}
                            {currentStep === 5 && (
                                <>
                                    <div className="flex flex-col items-center py-6 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800">
                                        <span className="material-symbols-outlined text-5xl text-green-500 mb-2">emoji_events</span>
                                        <p className="text-center font-black text-green-700 dark:text-green-400">Modul erfolgreich absolviert!</p>
                                    </div>
                                    <p>
                                        Sie kennen nun die drei wichtigsten Systeme für den täglichen Dienst.
                                        In der echten Anwendung können Sie Ergebnisse direkt in den Vorgang übernehmen.
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Simulation Area */}
                <div className="flex-1 bg-gray-100 dark:bg-black/20 flex flex-col overflow-hidden relative">
                    
                    {/* TRAINING BANNER */}
                    <div className="bg-purple-600 text-white px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest shadow-md z-20">
                        <span className="material-symbols-outlined text-base">school</span>
                        SIMULATION - REGISTERZUGRIFF OHNE ECHTDATEN
                    </div>

                    {/* Context Bar Mock */}
                    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-2 flex items-center justify-between shadow-sm z-10 shrink-0">
                         <div className="flex items-center gap-4 text-xs">
                             <div className="flex items-center gap-1.5 text-gray-500">
                                 <span className="material-symbols-outlined text-sm">gavel</span>
                                 <span className="font-bold">Anlass:</span> {MOCK_CONTEXT.anlass}
                             </div>
                             <div className="h-4 w-px bg-gray-300 dark:bg-gray-700"></div>
                             <div className="flex items-center gap-1.5 text-gray-500">
                                 <span className="material-symbols-outlined text-sm">folder</span>
                                 <span className="font-bold">AZ:</span> {MOCK_CONTEXT.aktenzeichen}
                             </div>
                         </div>
                         <div className="text-[10px] font-mono text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded border border-green-200 dark:border-green-800">
                             PROTOKOLL AKTIV
                         </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-0 relative">
                        
                        {currentStep === 1 && (
                            <div className="h-full flex flex-col items-center justify-center text-center p-12">
                                <div className="size-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg mb-6">
                                    <span className="material-symbols-outlined text-6xl text-purple-500">policy</span>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300">Register-Ausbildung</h2>
                                <p className="text-gray-500 max-w-lg mt-2">
                                    Hier lernen Sie die Abfragemasken der zentralen Auskunftssysteme kennen, ohne echte Daten abzurufen.
                                </p>
                            </div>
                        )}

                        {currentStep === 2 && (
                            <div className="h-full w-full">
                                <EmaSearch />
                            </div>
                        )}

                        {currentStep === 3 && (
                             <div className="h-full w-full">
                                <ZevisSearch />
                             </div>
                        )}

                        {currentStep === 4 && (
                            <div className="h-full w-full">
                                <InpolSearch />
                            </div>
                        )}

                        {currentStep === 5 && (
                            <div className="h-full flex flex-col items-center justify-center text-center p-12 relative overflow-hidden">
                                 <div className="relative z-10">
                                    <div className="size-32 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border-4 border-white animate-in zoom-in duration-500">
                                        <span className="material-symbols-outlined text-6xl">check_circle</span>
                                    </div>
                                    <h2 className="text-3xl font-black text-gray-900 dark:text-white">Training beendet</h2>
                                    <p className="text-gray-500 mt-2">Sie sind nun berechtigt, echte Abfragen im System durchzuführen.</p>
                                 </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Navigation */}
            <div className="h-20 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-8 flex items-center justify-between shrink-0 z-30 relative shadow-[0_-4px_24px_rgba(0,0,0,0.05)]">
                <button 
                    onClick={handleBack}
                    disabled={currentStep === 1}
                    className="px-6 py-3 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-30 transition-colors"
                >
                    Zurück
                </button>
                <button 
                    onClick={handleNext}
                    className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-purple-700 transition-all flex items-center gap-2"
                >
                    {currentStep === STEPS.length ? 'Abschließen' : 'Weiter'}
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </button>
            </div>
        </div>
    );
};
