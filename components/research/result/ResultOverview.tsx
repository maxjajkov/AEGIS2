
import React from 'react';

export const ResultOverview: React.FC = () => {
    // Complex Mock Data for the Dashboard
    const person = {
        lastName: 'Jajkov',
        firstName: 'Max',
        birthName: '-',
        dob: '18.02.2002',
        age: 22,
        pob: 'Bonn',
        nationality: 'Deutsch',
        gender: 'Männlich',
        address: 'Rheingasse 14, 53113 Bonn',
        image: 'https://ui-avatars.com/api/?name=Max+Jajkov&background=0D8ABC&color=fff&size=128',
        phw: ['Gewalttätig', 'Tätlicher Angriff', 'BTM-Konsument'],
        warrants: [
            { type: 'Haftbefehl (U-Haft)', az: '120 Js 1928/23', authority: 'AG Bonn', reason: 'Gef. Körperverletzung', date: '14.04.2024' }
        ]
    };

    const systems = [
        { id: 'AEGIS', label: 'AEGIS', status: 'HIT', color: 'blue' },
        { id: 'INPOL', label: 'INPOL', status: 'HIT', color: 'red' },
        { id: 'ZEVIS', label: 'ZEVIS', status: 'HIT', color: 'orange' },
        { id: 'EMA', label: 'EMA', status: 'HIT', color: 'green' },
        { id: 'AZR', label: 'AZR', status: 'NO_HIT', color: 'gray' },
        { id: 'SIS', label: 'SIS', status: 'NO_HIT', color: 'gray' },
        { id: 'NWR', label: 'NWR', status: 'NO_HIT', color: 'gray' },
    ];

    const history = [
        { date: '14.04.2024', type: 'WARRANT', label: 'Haftbefehl erlassen', detail: 'AG Bonn (Fluchtgefahr)' },
        { date: '10.02.2024', type: 'CASE', label: 'Gefährliche Körperverletzung', detail: 'Schlägerei in Altstadt (Beschuldigter)' },
        { date: '15.11.2023', type: 'CASE', label: 'Verstoß BtMG', detail: 'Besitz von Kokain (Beschuldigter)' },
        { date: '01.08.2022', type: 'PRISON_IN', label: 'Haftantritt JVA Köln', detail: 'Jugendstrafe (1 Jahr 6 Monate)' },
        { date: '12.03.2021', type: 'ED', label: 'ED-Behandlung', detail: 'Lichtbild & Fingerabdrücke erfasst (Düsseldorf)' },
        { date: '05.01.2020', type: 'CASE', label: 'Raub', detail: 'Handtaschenraub (Beschuldigter)' },
    ];

    const stats = {
        cases_suspect: 12,
        cases_witness: 2,
        ed_status: 'Vorhanden (2021)',
        dna_status: 'Vorhanden'
    };

    const getSystemIcon = (status: string) => {
        if (status === 'HIT') return 'check_circle';
        if (status === 'NO_HIT') return 'remove_circle';
        return 'help';
    };

    return (
        <div className="flex-1 bg-[#f4f6f8] dark:bg-black/20 overflow-y-auto custom-scrollbar p-6">
            <div className="max-w-[1600px] mx-auto space-y-6">
                
                {/* 1. SYSTEM STATUS BAR */}
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs font-bold text-gray-500 uppercase tracking-wider px-2">
                        <span>Register-Status</span>
                        <div className="h-4 w-px bg-gray-300 dark:bg-gray-700"></div>
                    </div>
                    <div className="flex gap-2 flex-1 justify-end">
                        {systems.map(sys => (
                            <div 
                                key={sys.id} 
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                                    sys.status === 'HIT' 
                                    ? `bg-${sys.color}-50 border-${sys.color}-200 text-${sys.color}-700 dark:bg-${sys.color}-900/20 dark:border-${sys.color}-800`
                                    : 'bg-gray-50 border-gray-200 text-gray-400 opacity-70 dark:bg-gray-800 dark:border-gray-700'
                                }`}
                            >
                                <span className={`material-symbols-outlined text-sm ${sys.status === 'HIT' ? 'filled' : ''}`}>
                                    {getSystemIcon(sys.status)}
                                </span>
                                {sys.label}
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. HEADER & WARNINGS */}
                <div className="grid grid-cols-12 gap-6">
                    {/* Person Card */}
                    <div className="col-span-12 xl:col-span-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm flex gap-6 relative overflow-hidden">
                        {/* Background Watermark */}
                        <span className="material-symbols-outlined absolute -right-6 -top-6 text-[200px] text-gray-50 dark:text-gray-800 pointer-events-none">person</span>
                        
                        <div className="relative shrink-0">
                            <img src={person.image} alt="Mugshot" className="size-32 rounded-xl object-cover border-2 border-gray-100 dark:border-gray-700 shadow-sm" />
                            {person.warrants.length > 0 && (
                                <div className="absolute -bottom-3 -right-3 bg-red-600 text-white size-10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md animate-pulse">
                                    <span className="material-symbols-outlined font-bold">priority_high</span>
                                </div>
                            )}
                        </div>

                        <div className="flex-1 relative z-10">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-1">
                                        {person.lastName}, {person.firstName}
                                    </h1>
                                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 font-medium">
                                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-base">cake</span> {person.dob} ({person.age})</span>
                                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-base">location_on</span> {person.pob}</span>
                                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-base">flag</span> {person.nationality}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block text-[10px] font-bold text-gray-400 uppercase">INPOL-ID</span>
                                    <span className="font-mono text-sm font-bold text-gray-700 dark:text-gray-300">E-192293/21</span>
                                </div>
                            </div>

                            <div className="mt-6 flex flex-wrap gap-2">
                                {person.phw.map(flag => (
                                    <span key={flag} className="px-3 py-1 bg-red-50 text-red-700 border border-red-100 rounded-lg text-xs font-black uppercase flex items-center gap-1.5 dark:bg-red-900/20 dark:border-red-900 dark:text-red-400">
                                        <span className="material-symbols-outlined text-sm filled">warning</span> {flag}
                                    </span>
                                ))}
                                <span className="px-3 py-1 bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-xs font-bold uppercase flex items-center gap-1.5 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                                    <span className="material-symbols-outlined text-sm">fingerprint</span> ED: {stats.ed_status}
                                </span>
                                <span className="px-3 py-1 bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-xs font-bold uppercase flex items-center gap-1.5 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                                    <span className="material-symbols-outlined text-sm">science</span> DNA: {stats.dna_status}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats / Action Card */}
                    <div className="col-span-12 xl:col-span-4 flex flex-col gap-4">
                        {/* Warrant Box */}
                        {person.warrants.length > 0 && (
                            <div className="bg-red-600 text-white rounded-xl shadow-lg p-5 flex-1 relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagonal-striped-brick.png')] opacity-10"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-2xl animate-bounce">notification_important</span>
                                        <h3 className="text-lg font-black uppercase tracking-wider">Fahndungstreffer</h3>
                                    </div>
                                    {person.warrants.map((w, i) => (
                                        <div key={i} className="bg-white/10 rounded-lg p-3 border border-white/20 backdrop-blur-sm">
                                            <p className="font-bold text-sm">{w.type}</p>
                                            <p className="text-xs opacity-90 mt-1">{w.reason}</p>
                                            <div className="mt-2 flex justify-between text-[10px] font-mono opacity-80 uppercase">
                                                <span>{w.authority}</span>
                                                <span>{w.az}</span>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="mt-3 flex gap-2">
                                        <button className="flex-1 bg-white text-red-700 py-2 rounded-lg text-xs font-bold uppercase hover:bg-gray-100 transition-colors">
                                            Maßnahmen einleiten
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. MAIN CONTENT GRID */}
                <div className="grid grid-cols-12 gap-6">
                    
                    {/* LEFT COLUMN: Meldedaten & Dokumente */}
                    <div className="col-span-12 md:col-span-4 space-y-6">
                        {/* EMA Card */}
                        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
                            <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-green-50/50 dark:bg-green-900/10 flex justify-between items-center">
                                <span className="text-xs font-black text-green-800 dark:text-green-400 uppercase tracking-wider flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">person_pin</span> EMA / Meldedaten
                                </span>
                                <span className="material-symbols-outlined text-green-600 text-sm">check_circle</span>
                            </div>
                            <div className="p-5 space-y-4">
                                <div>
                                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Aktuelle Anschrift</label>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">{person.address}</p>
                                    <p className="text-xs text-gray-500">Seit: 15.08.2021 (Status: Hauptwohnung)</p>
                                </div>
                                <div className="h-px bg-gray-100 dark:bg-gray-800"></div>
                                <div>
                                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Ausweisdokumente</label>
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700">
                                            <div className="flex items-center gap-2">
                                                <span className="material-symbols-outlined text-gray-400 text-sm">badge</span>
                                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">BPA</span>
                                            </div>
                                            <span className="text-xs font-mono">L8229910K</span>
                                        </div>
                                        <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700">
                                            <div className="flex items-center gap-2">
                                                <span className="material-symbols-outlined text-gray-400 text-sm">book</span>
                                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Reisepass</span>
                                            </div>
                                            <span className="text-xs font-mono">C00918822</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ZEVIS Card */}
                        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
                            <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-orange-50/50 dark:bg-orange-900/10 flex justify-between items-center">
                                <span className="text-xs font-black text-orange-800 dark:text-orange-400 uppercase tracking-wider flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">commute</span> ZEVIS / Verkehr
                                </span>
                                <span className="material-symbols-outlined text-green-600 text-sm">check_circle</span>
                            </div>
                            <div className="p-5 space-y-4">
                                <div>
                                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Fahrerlaubnis</label>
                                    <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                                        <span className="bg-green-100 text-green-700 text-[10px] px-1.5 rounded">GÜLTIG</span>
                                        Klassen: B, BE, AM, L
                                    </div>
                                </div>
                                <div className="h-px bg-gray-100 dark:bg-gray-800"></div>
                                <div>
                                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2">Fahrzeughalter</label>
                                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center text-gray-400 shadow-sm">
                                                <span className="material-symbols-outlined text-sm">directions_car</span>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-900 dark:text-white">BN-MJ 202</p>
                                                <p className="text-[10px] text-gray-500">VW Golf VIII • Grau</p>
                                            </div>
                                        </div>
                                        <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold uppercase">Versichert</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Kriminalakte & Historie */}
                    <div className="col-span-12 md:col-span-8 space-y-6">
                        
                        {/* INPOL / AEGIS Card */}
                        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
                            <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-blue-50/50 dark:bg-blue-900/10 flex justify-between items-center">
                                <span className="text-xs font-black text-blue-800 dark:text-blue-400 uppercase tracking-wider flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">folder_shared</span> Kriminalakte (INPOL / AEGIS)
                                </span>
                                <div className="flex gap-2">
                                    <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">{stats.cases_suspect} x Beschuldigter</span>
                                </div>
                            </div>
                            
                            <div className="p-0">
                                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                    <table className="w-full text-left text-sm border-collapse">
                                        <thead className="bg-gray-50 dark:bg-gray-800/50 sticky top-0 z-10 border-b border-gray-100 dark:border-gray-700">
                                            <tr>
                                                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest w-24">Datum</th>
                                                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Delikt / Ereignis</th>
                                                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Rolle / Detail</th>
                                                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest w-10"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                            {history.map((entry, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                                                    <td className="px-6 py-3 text-xs font-mono text-gray-500">{entry.date}</td>
                                                    <td className="px-6 py-3">
                                                        <div className="flex items-center gap-2">
                                                            {entry.type === 'WARRANT' && <span className="material-symbols-outlined text-red-500 text-sm">warning</span>}
                                                            {entry.type === 'PRISON_IN' && <span className="material-symbols-outlined text-gray-500 text-sm">lock</span>}
                                                            {entry.type === 'ED' && <span className="material-symbols-outlined text-blue-500 text-sm">fingerprint</span>}
                                                            <span className={`text-xs font-bold ${entry.type === 'WARRANT' ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                                                                {entry.label}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3 text-xs text-gray-600 dark:text-gray-400">{entry.detail}</td>
                                                    <td className="px-6 py-3 text-right">
                                                        <span className="material-symbols-outlined text-gray-300 group-hover:text-primary text-base cursor-pointer">open_in_new</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Additional Info Grid */}
                        <div className="grid grid-cols-2 gap-6">
                            {/* ED-Behandlung */}
                            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm hover:border-blue-300 transition-colors cursor-pointer group">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="size-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400">
                                        <span className="material-symbols-outlined">fingerprint</span>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-900 dark:text-white">ED-Behandlung</h4>
                                        <p className="text-xs text-gray-500">12.03.2021 (Düsseldorf)</p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 leading-snug">
                                    Lichtbilder (Front/Profil), Fingerabdrücke und DNA-Probe vorhanden.
                                </p>
                                <div className="mt-3 flex gap-2">
                                    <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded">Fast-ID fähig</span>
                                </div>
                            </div>

                            {/* Haftdaten */}
                            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm hover:border-red-300 transition-colors cursor-pointer group">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="size-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-500">
                                        <span className="material-symbols-outlined">fence</span>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-900 dark:text-white">Haftdaten</h4>
                                        <p className="text-xs text-gray-500">Letzte Entlassung: 30.01.2023</p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 leading-snug">
                                    JVA Köln (Jugendstrafe). Keine aktuellen Führungsaufsichtsweisungen bekannt.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};
