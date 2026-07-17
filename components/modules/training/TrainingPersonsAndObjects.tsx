
import React, { useState } from 'react';
import { Person, Item, Case, Connection, CaseView } from '../../../types';
import { PersonDetail } from '../../entities/PersonDetail';
import { ItemDetail } from '../../entities/ItemDetail';
import { Sidebar } from '../../layout/Sidebar';

interface TrainingPersonsAndObjectsProps {
    onExit: () => void;
}

const STEPS = [
    { id: 1, title: 'Einführung', subtitle: 'Stammdatenqualität' },
    { id: 2, title: 'Personen erfassen', subtitle: 'Die Maske "Person"' },
    { id: 3, title: 'Sachen erfassen', subtitle: 'Kategorisierung' },
    { id: 4, title: 'Verknüpfungen', subtitle: 'Logische Beziehungen' },
    { id: 5, title: 'Abschluss', subtitle: 'Zusammenfassung' },
];

// Mock Case base structure
const BASE_MOCK_CASE: Case = {
    id: 'training-case',
    number: '2024-TRAINING-001',
    delict: 'Übungsvorgang (Diebstahl aus KFZ)',
    delictIcon: 'school',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'Anwärter',
    priority: 'Normal',
    lastUpdate: 'Heute',
    location: { street: 'Musterstraße 1', zip: '12345', city: 'Musterstadt' },
    people: [], items: [], locations: [], institutions: [], events: [], evidence: [], traces: [], documents: [], connections: [], seizures: []
};

export const TrainingPersonsAndObjects: React.FC<TrainingPersonsAndObjectsProps> = ({ onExit }) => {
    const [currentStep, setCurrentStep] = useState(1);
    
    // Real Data State for the Training
    const [person, setPerson] = useState<Person>({
        id: 'training-p1',
        firstName: '',
        lastName: '',
        role: 'Beschuldigter',
        roleShort: 'B',
        roleColor: 'red',
        status: 'Offen',
        address: '',
        collectionMethod: 'offen'
    });

    const [item, setItem] = useState<Item>({
        id: 'training-i1',
        name: '',
        category: 'Fahrzeug',
        categoryShort: 'F',
        categoryColor: 'blue',
        type: '',
        description: '',
        status: 'Sichergestellt',
        collectionMethod: 'offen'
    });

    const [connections, setConnections] = useState<Connection[]>([]);

    // Dynamically build the case object so the Sidebar reflects the current state
    const currentCaseData: Case = {
        ...BASE_MOCK_CASE,
        people: currentStep >= 2 ? [person] : [], // Show person in sidebar list starting from step 2
        items: currentStep >= 3 ? [item] : [],   // Show item in sidebar list starting from step 3
        connections: connections
    };

    // Determine which view is "active" in the sidebar based on the step
    const getActiveView = (): CaseView => {
        if (currentStep === 2) return { type: 'person', id: person.id };
        if (currentStep === 3) return { type: 'item', id: item.id };
        if (currentStep === 4) return { type: 'person', id: person.id };
        return { type: 'base' };
    };

    const progress = (currentStep / STEPS.length) * 100;

    const canProceed = () => {
        if (currentStep === 1) return true;
        if (currentStep === 2) return person.lastName.length > 0 && person.firstName.length > 0;
        if (currentStep === 3) return item.name.length > 0;
        if (currentStep === 4) return connections.length > 0;
        return true;
    };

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

    // Auto-fill helpers
    const autoFillPerson = () => {
        setPerson({ ...person, firstName: 'Max', lastName: 'Mustermann', birthDate: '1980-01-01', address: 'Musterweg 1, Köln' });
    };

    const autoFillItem = () => {
        setItem({ ...item, name: 'VW Golf', type: 'Golf VIII', serialNumber: 'WVWZZZ...', description: 'Fluchtfahrzeug', value: '15000' });
    };

    const handleAddConnection = (fromId: string, toId: string, type: string) => {
        const newConn: Connection = {
            id: `conn-${Date.now()}`,
            fromId,
            toId,
            type
        };
        setConnections([...connections, newConn]);
    };

    return (
        <div className="flex flex-col h-full w-full bg-white dark:bg-gray-900 absolute inset-0 z-50 animate-in fade-in zoom-in-95 duration-300">
            {/* Header / Progress */}
            <div className="h-20 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-8 bg-white dark:bg-gray-900 shrink-0 z-30 relative shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="size-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <span className="material-symbols-outlined">school</span>
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">
                            Training: Personen & Objekte
                        </h2>
                        <p className="text-xs text-gray-500 font-bold mt-1">
                            Schritt {currentStep} von {STEPS.length}: <span className="text-blue-600">{STEPS[currentStep - 1].title}</span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4 w-1/3">
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
                    </div>
                    <button onClick={onExit} className="text-gray-400 hover:text-red-500 transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-hidden flex relative">
                
                {/* Left: Instructions - HIGHLIGHTED & NARROWER */}
                <div className="w-[350px] shrink-0 border-r border-gray-200 dark:border-gray-800 p-6 flex flex-col bg-white dark:bg-gray-900 overflow-y-auto shadow-[4px_0_24px_rgba(0,0,0,0.05)] z-20 relative">
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">
                                {STEPS[currentStep - 1].title}
                            </h1>
                            <h3 className="text-sm text-blue-600 font-bold uppercase tracking-wide">
                                {STEPS[currentStep - 1].subtitle}
                            </h3>
                        </div>
                        
                        <div className="prose dark:prose-invert text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-4">
                            {currentStep === 1 && (
                                <>
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                                        <p className="font-bold text-blue-800 dark:text-blue-300 mb-2">Lernziel:</p>
                                        <p className="text-xs">
                                            Die korrekte Erfassung von Personen und Objekten ist das Fundament erfolgreicher Polizeiarbeit.
                                            Vorgänge in AEGIS basieren auf einer sauberen Trennung von Entitäten.
                                        </p>
                                    </div>
                                    <ul className="list-disc pl-4 space-y-2 mt-4 text-xs font-medium">
                                        <li>Vermeiden Sie Dubletten durch vorherige Suche.</li>
                                        <li>Nutzen Sie Katalogwerte für Staatsangehörigkeiten und Fahrzeugmarken.</li>
                                        <li>Verknüpfen Sie Objekte logisch (z.B. Person ist Halter von Fahrzeug).</li>
                                    </ul>
                                </>
                            )}
                            {currentStep === 2 && (
                                <>
                                    <p>
                                        Rechts sehen Sie nun die echte Arbeitsumgebung inklusive der <strong>Vorgangs-Sidebar</strong> (links im Simulationsbereich).
                                    </p>
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border-l-4 border-blue-500 shadow-sm">
                                        <p className="font-bold text-blue-800 dark:text-blue-300 mb-2 uppercase text-xs tracking-wider">Ihre Aufgabe</p>
                                        <ul className="list-disc pl-4 space-y-1 text-blue-700 dark:text-blue-400 font-medium">
                                            <li>Geben Sie einen Nachnamen ein.</li>
                                            <li>Geben Sie einen Vornamen ein.</li>
                                            <li><i>Beobachten Sie, wie die Person auch in der Sidebar erscheint.</i></li>
                                        </ul>
                                    </div>
                                    <button onClick={autoFillPerson} className="text-xs font-bold text-gray-400 underline hover:text-primary flex items-center gap-1 mt-2">
                                        <span className="material-symbols-outlined text-sm">auto_fix</span>
                                        Demo: Daten automatisch ausfüllen
                                    </button>
                                </>
                            )}
                            {currentStep === 3 && (
                                <>
                                    <p>
                                        Nun erfassen wir einen Gegenstand. Die Ansicht hat zur Sach-Erfassung gewechselt.
                                    </p>
                                    <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border-l-4 border-orange-500 shadow-sm">
                                        <p className="font-bold text-orange-800 dark:text-orange-300 mb-2 uppercase text-xs tracking-wider">Ihre Aufgabe</p>
                                        <ul className="list-disc pl-4 space-y-1 text-orange-700 dark:text-orange-400 font-medium">
                                            <li>Geben Sie eine Bezeichnung ein (z.B. VW Golf).</li>
                                            <li>Wählen Sie die Kategorie "Fahrzeug".</li>
                                        </ul>
                                    </div>
                                    <button onClick={autoFillItem} className="text-xs font-bold text-gray-400 underline hover:text-primary flex items-center gap-1 mt-2">
                                        <span className="material-symbols-outlined text-sm">auto_fix</span>
                                        Demo: Daten automatisch ausfüllen
                                    </button>
                                </>
                            )}
                            {currentStep === 4 && (
                                <>
                                    <p>
                                        Nun verbinden wir die beiden Objekte. In der echten Anwendung könnten Sie Objekte auch per Drag & Drop aus der Sidebar in den Bereich "Beziehungen" ziehen.
                                    </p>
                                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border-l-4 border-purple-500 shadow-sm">
                                        <p className="font-bold text-purple-800 dark:text-purple-300 mb-2 uppercase text-xs tracking-wider">Ihre Aufgabe</p>
                                        <p className="text-purple-700 dark:text-purple-400 font-medium">
                                            Klicken Sie rechts unten im Bereich "Verknüpfungen" auf <strong>"NEUE VERKNÜPFUNG"</strong> und verbinden Sie die Person als "Halter" mit dem Fahrzeug.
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
                                        Sie haben gelernt, wie man Stammdaten anlegt und verknüpft. Diese Schritte sind identisch zur realen Vorgangsbearbeitung.
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Simulation Area (Real Components + Sidebar + Warning Banner) */}
                <div className="flex-1 bg-gray-100 dark:bg-black/20 flex flex-col overflow-hidden relative">
                    
                    {/* TRAINING ENVIRONMENT BANNER */}
                    <div className="bg-yellow-400 text-yellow-900 px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest shadow-md z-20">
                        <span className="material-symbols-outlined text-base">school</span>
                        ACHTUNG: SCHULUNGSUMGEBUNG - KEINE ECHTDATEN VERWENDEN
                    </div>

                    <div className="flex-1 flex overflow-hidden relative">
                        {/* THE REAL SIDEBAR */}
                        <Sidebar 
                            caseData={currentCaseData} 
                            activeView={getActiveView()}
                            onNavigate={() => {}} // Disabled navigation in training
                            onAddElement={() => {}} // Disabled adding in training
                        />

                        {/* The Active Workspace */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-[#f8fafc] dark:bg-gray-900/50">
                            
                            {currentStep === 1 && (
                                <div className="h-full flex flex-col items-center justify-center text-center p-12">
                                    <div className="size-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg mb-6">
                                        <span className="material-symbols-outlined text-6xl text-blue-500">monitor_heart</span>
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300">Willkommen in der Simulation</h2>
                                    <p className="text-gray-500 max-w-lg mt-2">
                                        Im rechten Bereich wird nun die echte Arbeitsumgebung simuliert. 
                                        Die Sidebar links zeigt Ihnen den Akteninhalt an, während Sie Daten eingeben.
                                    </p>
                                </div>
                            )}

                            {currentStep === 2 && (
                                <PersonDetail 
                                    person={person} 
                                    caseData={currentCaseData}
                                    availablePeople={[]}
                                    availableItems={[]}
                                    availableInstitutions={[]}
                                    connections={[]}
                                    onUpdate={setPerson}
                                    onUpdateCase={() => {}} // No-op in training
                                />
                            )}

                            {currentStep === 3 && (
                                <ItemDetail 
                                    item={item}
                                    caseData={currentCaseData}
                                    availablePeople={[]}
                                    availableItems={[]}
                                    availableInstitutions={[]}
                                    connections={[]}
                                    onUpdate={setItem}
                                    onUpdateCase={() => {}}
                                />
                            )}

                            {currentStep === 4 && (
                                <PersonDetail 
                                    person={person} 
                                    caseData={currentCaseData}
                                    availablePeople={[]}
                                    availableItems={[item]} // Item is now available for linking!
                                    availableInstitutions={[]}
                                    connections={connections}
                                    onUpdate={setPerson}
                                    onUpdateCase={() => {}}
                                    onAddConnection={handleAddConnection}
                                />
                            )}

                            {currentStep === 5 && (
                                <div className="h-full flex flex-col items-center justify-center text-center p-12 relative overflow-hidden">
                                     <div className="relative z-10">
                                        <div className="size-32 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border-4 border-white animate-in zoom-in duration-500">
                                            <span className="material-symbols-outlined text-6xl">done_all</span>
                                        </div>
                                        <h2 className="text-3xl font-black text-gray-900 dark:text-white">Ausbildung abgeschlossen</h2>
                                        <p className="text-gray-500 mt-2">Ihre Eingaben wurden vom Trainingsserver validiert.</p>
                                     </div>
                                </div>
                            )}
                        </div>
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
                    disabled={!canProceed()}
                    className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                    {currentStep === STEPS.length ? 'Abschließen' : 'Weiter'}
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </button>
            </div>
        </div>
    );
};
