
import React, { useState, Suspense, lazy } from 'react';
import { TRAINING_MODULES, TrainingCourse } from '../../data/TrainingModules';

// Lazy load modules
const TrainingPersonsAndObjects = lazy(() => import('./training/TrainingPersonsAndObjects').then(m => ({ default: m.TrainingPersonsAndObjects })));
const TrainingRegisters = lazy(() => import('./training/TrainingRegisters').then(m => ({ default: m.TrainingRegisters })));
const TrainingContext = lazy(() => import('./training/TrainingContext').then(m => ({ default: m.TrainingContext })));
const TrainingSandbox = lazy(() => import('./training/TrainingSandbox').then(m => ({ default: m.TrainingSandbox })));
const TrainingAI = lazy(() => import('./training/TrainingAI').then(m => ({ default: m.TrainingAI })));

export const TrainingModule: React.FC = () => {
    const [selectedModule, setSelectedModule] = useState<TrainingCourse | null>(null);
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
    const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
    const [showAI, setShowAI] = useState(false);

    const getStatusStyle = (status: TrainingCourse['status']) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800';
            case 'IN_PROGRESS': return 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
            case 'OPEN': return 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-blue-300';
        }
    };

    const getProgressColor = (status: TrainingCourse['status']) => {
        if (status === 'COMPLETED') return 'bg-green-500';
        if (status === 'IN_PROGRESS') return 'bg-blue-600';
        return 'bg-gray-300';
    };

    const startLesson = (moduleId: string, lessonId: string) => {
        // Mapping logic: Map specific module+lesson combinations to the existing components
        // In a real app, this would dynamically load lesson content.
        
        // M3 - L2 -> TrainingContext
        if (moduleId === 'm3' && lessonId === 'l2') {
            setActiveSessionId(moduleId);
            setActiveLessonId(lessonId);
            setSelectedModule(null);
            return;
        }

        // M5 - L1 -> TrainingPersonsAndObjects
        if (moduleId === 'm5' && lessonId === 'l1') {
            setActiveSessionId(moduleId);
            setActiveLessonId(lessonId);
            setSelectedModule(null);
            return;
        }

        // M7 - L1 -> TrainingRegisters
        if (moduleId === 'm7' && lessonId === 'l1') {
            setActiveSessionId(moduleId);
            setActiveLessonId(lessonId);
            setSelectedModule(null);
            return;
        }

        alert(`Die Lektion ${lessonId} im Modul ${moduleId} steht in der Demo noch nicht zur Verfügung.`);
    };

    const handleExit = () => {
        setActiveSessionId(null);
        setActiveLessonId(null);
    };

    const startSandbox = () => {
        setActiveSessionId('sandbox');
        setActiveLessonId(null);
    };

    // Active Sessions (Routing based on moduleId + lessonId logic above)
    if (activeSessionId === 'm5' && activeLessonId === 'l1') {
        return (
            <Suspense fallback={<div className="flex items-center justify-center h-full">Lade Modul...</div>}>
                <TrainingPersonsAndObjects onExit={handleExit} />
            </Suspense>
        );
    }

    if (activeSessionId === 'm7' && activeLessonId === 'l1') {
        return (
            <Suspense fallback={<div className="flex items-center justify-center h-full">Lade Register-Training...</div>}>
                <TrainingRegisters onExit={handleExit} />
            </Suspense>
        );
    }

    if (activeSessionId === 'm3' && activeLessonId === 'l2') {
        return (
            <Suspense fallback={<div className="flex items-center justify-center h-full">Lade Kontext-Training...</div>}>
                <TrainingContext onExit={handleExit} />
            </Suspense>
        );
    }

    if (activeSessionId === 'sandbox') {
        return (
            <Suspense fallback={<div className="flex items-center justify-center h-full">Lade Sandbox...</div>}>
                <TrainingSandbox onExit={handleExit} />
            </Suspense>
        );
    }

    return (
        <div className="flex h-full w-full bg-[#f8fafc] dark:bg-black/20 overflow-hidden font-sans relative">
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    
                    {/* Header Banner */}
                    <div className="bg-white dark:bg-gray-900 border-l-4 border-l-blue-600 border-y border-r border-gray-200 dark:border-gray-700 rounded-r-xl p-8 shadow-sm flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">
                                Landesamt für Ausbildung & Fortbildung
                            </h1>
                            <p className="text-gray-500 max-w-2xl text-sm leading-relaxed">
                                Willkommen im zentralen Lernbereich. Hier finden Sie alle verpflichtenden und optionalen Module zur Bedienung von AEGIS. 
                                Alle Inhalte stehen Ihnen jederzeit zur Wiederholung zur Verfügung.
                            </p>
                        </div>
                        <div className="hidden md:flex size-16 bg-blue-50 dark:bg-blue-900/20 rounded-full items-center justify-center text-blue-600 dark:text-blue-400">
                            <span className="material-symbols-outlined text-3xl">school</span>
                        </div>
                    </div>

                    {/* Tools & Sandbox Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        {/* Sandbox Card */}
                        <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6 flex flex-col sm:flex-row items-center gap-6 shadow-sm hover:border-gray-300 transition-colors">
                            <div className="size-16 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-400 shrink-0 shadow-sm border border-gray-200 dark:border-gray-700">
                                <span className="material-symbols-outlined text-3xl">science</span>
                            </div>
                            
                            <div className="flex-1 text-center sm:text-left">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                                    Freie Sandbox
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                    Simulationsumgebung ohne Speicherfunktion zum freien Üben von Abläufen.
                                </p>
                                <button 
                                    onClick={startSandbox}
                                    className="w-full sm:w-auto px-5 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-lg">add_circle_outline</span>
                                    Vorgang simulieren
                                </button>
                            </div>
                        </div>

                        {/* AI Tool Card */}
                        <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-900 border border-indigo-100 dark:border-indigo-800 rounded-xl p-6 flex flex-col sm:flex-row items-center gap-6 shadow-sm hover:border-indigo-300 transition-colors">
                            <div className="size-16 bg-indigo-600 rounded-full flex items-center justify-center text-white shrink-0 shadow-lg shadow-indigo-500/20">
                                <span className="material-symbols-outlined text-3xl">auto_awesome</span>
                            </div>
                            
                            <div className="flex-1 text-center sm:text-left">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                                    Trainings-KI
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                    Interaktiver Assistent für Fragen zur Bedienung, Rechtsgrundlagen und Prozessen.
                                </p>
                                <button 
                                    onClick={() => setShowAI(true)}
                                    className="w-full sm:w-auto px-5 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-lg">chat</span>
                                    Assistent öffnen
                                </button>
                            </div>
                        </div>

                    </div>

                    <div className="h-px bg-gray-200 dark:bg-gray-700 w-full"></div>

                    <div className="flex items-center gap-2 mb-2">
                        <span className="material-symbols-outlined text-gray-400">library_books</span>
                        <h2 className="text-sm font-black text-gray-500 uppercase tracking-widest">Lernmodule</h2>
                    </div>

                    {/* Module Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                        {TRAINING_MODULES.map((module) => (
                            <div 
                                key={module.id} 
                                onClick={() => setSelectedModule(module)}
                                className={`flex flex-col p-6 rounded-2xl border transition-all duration-200 relative group hover:shadow-lg cursor-pointer ${getStatusStyle(module.status)}`}
                            >
                                {/* Status Icon Top Right */}
                                <div className="absolute top-4 right-4">
                                    {module.status === 'COMPLETED' && <span className="material-symbols-outlined text-green-500">check_circle</span>}
                                    {module.status === 'IN_PROGRESS' && <span className="material-symbols-outlined text-blue-500 animate-pulse">pending</span>}
                                    {module.status === 'OPEN' && <span className="material-symbols-outlined text-gray-300">play_circle</span>}
                                </div>

                                <div className="size-14 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl flex items-center justify-center mb-4 text-2xl shadow-sm border border-gray-100 dark:border-gray-600">
                                    <span className="material-symbols-outlined">{module.icon}</span>
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{module.category}</span>
                                        <span className="text-[10px] font-bold opacity-40">• {module.duration}</span>
                                        <span className="text-[10px] font-bold opacity-40">• {module.lessons.length} Lektionen</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                                        {module.title}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-snug">
                                        {module.description}
                                    </p>
                                </div>

                                <div className="mt-6">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase">Fortschritt</span>
                                        <span className="text-xs font-bold font-mono">{module.progress}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full transition-all duration-500 ${getProgressColor(module.status)}`} 
                                            style={{ width: `${module.progress}%` }}
                                        ></div>
                                    </div>
                                    
                                    <div className="mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                                        <button 
                                            onClick={(e) => { 
                                                e.stopPropagation(); 
                                                setSelectedModule(module); 
                                            }}
                                            className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors bg-blue-600 text-white hover:bg-blue-700 shadow-md"
                                        >
                                            MODUL ÖFFNEN
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* Bottom Spacer */}
                    <div className="h-12"></div>
                </div>
            </div>

            {/* AI MODAL */}
            {showAI && (
                <Suspense fallback={null}>
                    <TrainingAI onClose={() => setShowAI(false)} />
                </Suspense>
            )}

            {/* MODULE INFO MODAL (WITH LESSONS) */}
            {selectedModule && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
                    onClick={() => setSelectedModule(null)}
                >
                    <div 
                        className="bg-white dark:bg-gray-900 w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 relative flex items-end p-6 shrink-0">
                            <button 
                                onClick={() => setSelectedModule(null)}
                                className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
                            >
                                <span className="material-symbols-outlined text-2xl">close</span>
                            </button>
                            <div className="flex items-center gap-4 text-white">
                                <div className="size-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-3xl border border-white/30 shadow-lg">
                                    <span className="material-symbols-outlined">{selectedModule.icon}</span>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-blue-100 text-xs font-bold uppercase tracking-widest mb-1">
                                        <span>{selectedModule.category}</span>
                                        <span>•</span>
                                        <span>{selectedModule.duration}</span>
                                        <span>•</span>
                                        <span>{selectedModule.lessons.length} Lektionen</span>
                                    </div>
                                    <h2 className="text-2xl font-black leading-none">{selectedModule.title}</h2>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-0">
                            <div className="p-8 pb-4">
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide mb-2">Beschreibung</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                                            {selectedModule.longDescription}
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide mb-3">Lernziele</h3>
                                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {selectedModule.learningObjectives.map((obj, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                                                    <span className="material-symbols-outlined text-green-500 text-base mt-0.5">check_circle</span>
                                                    <span>{obj}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            
                            {/* LESSONS LIST */}
                            <div className="bg-gray-50 dark:bg-gray-800/50 p-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide mb-4 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-base">format_list_numbered</span>
                                    Lektionen
                                </h3>
                                <div className="space-y-3">
                                    {selectedModule.lessons.map((lesson, idx) => (
                                        <div key={lesson.id} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition-colors group">
                                            <div className="size-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm font-bold text-gray-500 border border-gray-200 dark:border-gray-700">
                                                {idx + 1}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">{lesson.title}</h4>
                                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 uppercase tracking-wide">
                                                        {lesson.type === 'INTERACTIVE' ? 'Simulation' : lesson.type === 'VIDEO' ? 'Video' : 'Text'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{lesson.description}</p>
                                            </div>
                                            <div className="text-xs font-medium text-gray-400 mr-4">
                                                {lesson.duration}
                                            </div>
                                            <button 
                                                onClick={() => startLesson(selectedModule.id, lesson.id)}
                                                className="size-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md hover:bg-blue-700 hover:scale-110 transition-all active:scale-95"
                                                title="Lektion starten"
                                            >
                                                <span className="material-symbols-outlined">play_arrow</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-end shrink-0">
                            <button 
                                onClick={() => setSelectedModule(null)}
                                className="px-5 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                            >
                                Schließen
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
