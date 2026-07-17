
import React from 'react';

interface AboutAegisProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AboutAegis: React.FC<AboutAegisProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300" onClick={onClose}>
            <div 
                className="bg-white dark:bg-gray-900 w-full max-w-4xl rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex relative"
                onClick={e => e.stopPropagation()}
            >
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                
                {/* Close Button */}
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-full transition-colors z-10"
                >
                    <span className="material-symbols-outlined text-xl">close</span>
                </button>

                {/* Left Side: Brand & Hero */}
                <div className="w-1/3 bg-gray-50 dark:bg-gray-950/50 border-r border-gray-200 dark:border-gray-800 p-8 flex flex-col justify-between relative overflow-hidden">
                    {/* Abstract Pattern */}
                    <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                    <div>
                        <div className="size-20 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 mb-6">
                            <span className="material-symbols-outlined text-white text-5xl">shield</span>
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-none mb-1">
                            AEGIS
                        </h1>
                        <p className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Polizei NRW</p>
                    </div>

                    <div className="space-y-6 z-10">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Version</p>
                            <p className="text-lg font-mono font-bold text-gray-700 dark:text-gray-300">4.5.3 <span className="text-xs text-gray-400 font-normal">Build 20240415</span></p>
                        </div>
                        
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Systemstatus</p>
                            <div className="flex items-center gap-2 bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
                                <span className="relative flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                </span>
                                <span className="text-xs font-bold text-green-700 dark:text-green-400">Voll funktionsfähig</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="text-[9px] text-gray-400 font-medium">
                        &copy; 2024 Landesamt für Zentrale Polizeiliche Dienste NRW (LZPD)
                    </div>
                </div>

                {/* Right Side: Content */}
                <div className="flex-1 p-10 overflow-y-auto max-h-[600px] custom-scrollbar">
                    
                    <section className="mb-8">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Über das System</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            Das <strong>Amtliche Ermittlungs- und Gefahrenabwehr-Informationssystem (AEGIS)</strong> ist die zentrale Plattform für die digitale Vorgangsbearbeitung der Polizei NRW. 
                            Es vereint Fallmanagement, georeferenzierte Lagebilder, forensische Auswertetools und Schnittstellen zu nationalen und internationalen Registern in einer einheitlichen Oberfläche.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-100 dark:border-gray-800 pb-2">Kernmodule</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex gap-3 items-start">
                                <div className="mt-0.5 text-blue-500"><span className="material-symbols-outlined text-xl">folder_shared</span></div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">Vorgangsverwaltung</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">Digitale Akte, Fristen & Wiedervorlage</p>
                                </div>
                            </div>
                            <div className="flex gap-3 items-start">
                                <div className="mt-0.5 text-purple-500"><span className="material-symbols-outlined text-xl">hub</span></div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">PIAV & Analyse</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">Polizeilicher Informationsverbund</p>
                                </div>
                            </div>
                            <div className="flex gap-3 items-start">
                                <div className="mt-0.5 text-green-500"><span className="material-symbols-outlined text-xl">travel_explore</span></div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">Zentrale Recherche</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">ZEVIS, INPOL, EMA, AZR, SIS</p>
                                </div>
                            </div>
                            <div className="flex gap-3 items-start">
                                <div className="mt-0.5 text-orange-500"><span className="material-symbols-outlined text-xl">map</span></div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">GEOPOLIS V</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">3D-Lagebild & Einsatzplanung</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-100 dark:border-gray-800 pb-2">Technische Hinweise</h3>
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-xs font-mono text-gray-600 dark:text-gray-400 space-y-1">
                            <div className="flex justify-between">
                                <span>Client-ID:</span>
                                <span>CL-NRW-12-99281</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Gateway:</span>
                                <span>CN-SECURE-GW-04</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Verschlüsselung:</span>
                                <span className="text-green-600 font-bold">TLS 1.3 / AES-256 (E2E)</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Lizenz:</span>
                                <span>Behördenlizenz (Unlimited)</span>
                            </div>
                        </div>
                    </section>

                </div>
            </div>
        </div>
    );
};
