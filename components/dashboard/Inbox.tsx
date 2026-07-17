
import React, { useState } from 'react';

// --- Types ---

interface StructuredField {
    id: string;
    label: string;
    value: string;
    section: 'Personalien' | 'Sachverhalt' | 'Metadaten' | 'Fahrzeugdaten' | 'Laborwerte';
    highlight?: boolean;
}

interface InboxItem {
    id: string;
    inputType: 'STRUCTURED_FORM' | 'DOCUMENT_SCAN' | 'HYBRID';
    sourceSystem: 'Online-Anhörung' | 'Bürgerportal' | 'beA-Postfach' | 'Justiz-Gateway' | 'LIMS (Labor)';
    title: string;
    referenceNumber: string; // Externes AZ
    receivedAt: string;
    priority: 'Normal' | 'Hoch' | 'Frist' | 'Sofort';
    status: 'ANALYZING' | 'READY' | 'PROCESSED';
    caseIdMatch?: string; // Zuordnung zu existierendem Vorgang
    caseTitleMatch?: string;
    matchConfidence: number;
    
    // Content Data
    summary: string;
    structuredContent?: StructuredField[]; // For forms
    rawContent?: string; // For documents
    pageCount?: number;
    attachments?: { name: string, type: string, size: string }[];
}

// --- Mock Data ---

const MOCK_INBOX: InboxItem[] = [
    {
        id: 'in-001',
        inputType: 'STRUCTURED_FORM',
        sourceSystem: 'Online-Anhörung',
        title: 'Rücklauf Anhörung (OWi)',
        referenceNumber: 'AH-2024-99812',
        receivedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        priority: 'Normal',
        status: 'READY',
        caseIdMatch: '2024-NRW-DE-1234-567-003',
        caseTitleMatch: 'Verkehrsunfallflucht',
        matchConfidence: 100,
        summary: 'Betroffener gibt den Verstoß nicht zu. Benennt Fahrer zum Tatzeitpunkt.',
        structuredContent: [
            { id: 'f1', section: 'Metadaten', label: 'Antwort-ID', value: 'AH-2024-99812' },
            { id: 'f2', section: 'Metadaten', label: 'Zeitstempel', value: '15.04.2024, 09:12 Uhr' },
            { id: 'f3', section: 'Personalien', label: 'Name', value: 'Müller' },
            { id: 'f4', section: 'Personalien', label: 'Vorname', value: 'Klaus' },
            { id: 'f5', section: 'Sachverhalt', label: 'Angabe zur Sache', value: 'Verstoß wird NICHT zugegeben.' },
            { id: 'f6', section: 'Sachverhalt', label: 'Begründung', value: 'Das Fahrzeug wurde zum Tatzeitpunkt von meinem Sohn genutzt. Ich befand mich im Urlaub.', highlight: true },
            { id: 'f7', section: 'Fahrzeugdaten', label: 'Kennzeichen', value: 'D-XY 123' },
            { id: 'f8', section: 'Fahrzeugdaten', label: 'Benannter Fahrer', value: 'Kevin Müller, wohnhaft bei mir.' }
        ]
    },
    {
        id: 'in-004',
        inputType: 'STRUCTURED_FORM',
        sourceSystem: 'LIMS (Labor)',
        title: 'Toxikologisches Gutachten',
        referenceNumber: 'TOX-D-22-991',
        receivedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
        priority: 'Hoch',
        status: 'READY',
        caseIdMatch: '2024-NRW-DE-1234-567-005',
        caseTitleMatch: 'Körperverletzung / BTM',
        matchConfidence: 100,
        summary: 'Ergebnis der Blutprobenanalyse liegt vor. Positive Befunde.',
        structuredContent: [
            { id: 'l1', section: 'Metadaten', label: 'Proben-ID', value: 'B-29910-A' },
            { id: 'l2', section: 'Personalien', label: 'Proband', value: 'Kowalski, Jan' },
            { id: 'l3', section: 'Laborwerte', label: 'Ethanol (Blutalkohol)', value: '1.82 Promille', highlight: true },
            { id: 'l4', section: 'Laborwerte', label: 'Cannabinoide (THC)', value: 'Positiv (12 ng/ml)', highlight: true },
            { id: 'l5', section: 'Laborwerte', label: 'Kokain', value: 'Negativ' },
            { id: 'l6', section: 'Metadaten', label: 'Gutachter', value: 'Dr. rer. nat. Brinkmann' }
        ]
    },
    {
        id: 'in-002',
        inputType: 'DOCUMENT_SCAN',
        sourceSystem: 'beA-Postfach',
        title: 'Akteneinsichtsgesuch',
        referenceNumber: 'K-2024-992-AZ',
        receivedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        priority: 'Frist',
        status: 'READY',
        caseIdMatch: '2024-NRW-DE-1234-567-004',
        caseTitleMatch: 'Betrug (Enkeltrick)',
        matchConfidence: 98,
        summary: 'RA Dr. König beantragt Akteneinsicht und zeigt Mandat an.',
        rawContent: `KANZLEI KÖNIG & PARTNER
Rechtsanwälte - Fachanwälte für Strafrecht
Königsallee 1, 40212 Düsseldorf

An die
Polizei Düsseldorf
Dienststelle 12
z.H. Sachbearbeitung

Datum: 15.04.2024

In der Strafsache gegen
Max Mustermann, geb. 01.01.1990
wegen Körperverletzung

Aktenzeichen: 2024-NRW-DE-1234-567-004

Sehr geehrte Damen und Herren,

hiermit zeige ich die anwaltliche Vertretung des Herrn Max Mustermann an. Die ordnungsgemäße Bevollmächtigung wird anwaltlich versichert.

Namens und im Auftrag meines Mandanten beantrage ich hiermit Akteneinsicht in die Ermittlungsakte. Ich bitte um Übersendung der Akte an meine Kanzleiadresse oder um Gewährung der elektronischen Akteneinsicht.

Des Weiteren wird beantragt, von weiteren Vorladungen oder Anhörungsbögen an den Mandanten direkt abzusehen und jegliche Korrespondenz ausschließlich über meine Kanzlei zu führen.

Mit freundlichen Grüßen,

Dr. König
Rechtsanwalt`,
        pageCount: 2,
        attachments: [{ name: 'Vollmacht.pdf', type: 'PDF', size: '1.2 MB' }]
    },
    {
        id: 'in-003',
        inputType: 'HYBRID',
        sourceSystem: 'Bürgerportal',
        title: 'Multimedia-Upload (Zeuge)',
        referenceNumber: 'UP-22910',
        receivedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        priority: 'Normal',
        status: 'READY',
        caseIdMatch: '2024-NRW-DE-1234-567-007',
        caseTitleMatch: 'Sachbeschädigung KFZ',
        matchConfidence: 92,
        summary: 'Nachträglicher Upload von Beweisfotos durch den Geschädigten.',
        structuredContent: [
            { id: 'u1', section: 'Metadaten', label: 'Upload-ID', value: 'UP-22910' },
            { id: 'u2', section: 'Personalien', label: 'Uploader', value: 'Schmidt, Torsten (Geschädigter)' },
            { id: 'u3', section: 'Sachverhalt', label: 'Kommentar', value: 'Hier sind die Fotos vom Schaden, die ich gestern Abend noch gemacht habe.' },
        ],
        attachments: [
            { name: 'Schaden_Hinten_Links.jpg', type: 'JPG', size: '3.4 MB' },
            { name: 'Täter_Weglaufend.jpg', type: 'JPG', size: '2.1 MB' },
            { name: 'Lackschaden_Detail.jpg', type: 'JPG', size: '4.0 MB' }
        ]
    }
];

// --- Components ---

const DigitalStamp: React.FC<{ date: string, id: string, source: string }> = ({ date, id, source }) => {
    return (
        <div className="flex gap-3 items-center select-none pointer-events-none p-3 border border-red-200 dark:border-red-900/30 rounded bg-red-50/10 w-fit">
            {/* Data Matrix Simulation */}
            <div className="size-12 bg-white p-0.5 border border-gray-200 shadow-sm grid grid-cols-6 grid-rows-6 gap-[1px]">
                {[...Array(36)].map((_, i) => (
                    <div key={i} className={`bg-black ${Math.random() > 0.4 ? 'opacity-100' : 'opacity-0'}`}></div>
                ))}
            </div>
            <div className="flex flex-col justify-between h-12">
                <div className="text-[9px] font-black uppercase text-red-600 tracking-widest leading-none">
                    Eingangssignatur
                </div>
                <div className="font-mono text-xs text-gray-900 font-bold leading-tight">
                    {new Date(date).toLocaleDateString('de-DE')}
                    <br/>
                    {new Date(date).toLocaleTimeString('de-DE')}
                </div>
                <div className="text-[8px] text-gray-400 font-mono leading-none">
                    Vorgang: {id}<br/>
                    System: {source}
                </div>
            </div>
        </div>
    );
};

export const Inbox: React.FC = () => {
    const [selectedItemId, setSelectedItemId] = useState<string | null>(MOCK_INBOX[0].id);
    const [items, setItems] = useState<InboxItem[]>(MOCK_INBOX);
    const [activeTab, setActiveTab] = useState<'ALL' | 'JUSTIZ' | 'BURGER' | 'OWI'>('ALL');
    
    const selectedItem = items.find(i => i.id === selectedItemId);

    const handleProcess = () => {
        if (!selectedItem) return;
        // Logic to process the whole object
        // In a real app, this would trigger an API call to merge the data into the case
        setItems(prev => prev.filter(i => i.id !== selectedItem.id));
        setSelectedItemId(null);
    };

    const getFilteredItems = () => {
        switch(activeTab) {
            case 'JUSTIZ': return items.filter(i => i.sourceSystem === 'Justiz-Gateway' || i.sourceSystem === 'beA-Postfach');
            case 'BURGER': return items.filter(i => i.sourceSystem === 'Bürgerportal');
            case 'OWI': return items.filter(i => i.sourceSystem === 'Online-Anhörung');
            default: return items;
        }
    };

    const getRelativeTime = (isoString: string) => {
        const date = new Date(isoString);
        const now = new Date();
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
        if (diffInMinutes < 60) return `Vor ${diffInMinutes} Min`;
        return `${Math.floor(diffInMinutes / 60)} Std`;
    };

    // --- Detail Views ---

    const renderStructuredView = (item: InboxItem) => {
        const sections = item.structuredContent?.reduce((acc, field) => {
            if (!acc[field.section]) acc[field.section] = [];
            acc[field.section].push(field);
            return acc;
        }, {} as Record<string, StructuredField[]>) || {};

        return (
            <div className="w-full max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                {/* Header */}
                <div className="bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-start">
                    <div className="flex gap-4">
                        <div className="size-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
                            <span className="material-symbols-outlined text-2xl">dns</span>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-none">{item.title}</h2>
                                {item.priority === 'Hoch' && <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Eilt</span>}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span className="font-bold">{item.sourceSystem}</span>
                                <span>•</span>
                                <span className="font-mono bg-gray-100 dark:bg-gray-700 px-1.5 rounded">{item.referenceNumber}</span>
                            </div>
                        </div>
                    </div>
                    {/* Digital Stamp visible in Structured View too for context */}
                    <div className="opacity-70 scale-90 origin-top-right">
                        <DigitalStamp date={item.receivedAt} id={item.id} source="DIGITAL" />
                    </div>
                </div>

                {/* Content Grid */}
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-gray-50/50 dark:bg-gray-900/50">
                    {Object.entries(sections).map(([sectionName, fields]) => (
                        <div key={sectionName} className="space-y-3">
                            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-2 mb-3 flex items-center gap-2">
                                <span className="material-symbols-outlined text-sm">
                                    {sectionName === 'Personalien' ? 'person' : sectionName === 'Fahrzeugdaten' ? 'directions_car' : sectionName === 'Laborwerte' ? 'science' : 'info'}
                                </span>
                                {sectionName}
                            </h3>
                            <div className="space-y-2">
                                {fields.map((field) => (
                                    <div 
                                        key={field.id} 
                                        className="flex items-start gap-3 p-3 rounded-lg border bg-white dark:bg-gray-800 border-transparent hover:border-gray-300 transition-all"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[10px] font-bold text-gray-500 uppercase mb-0.5">{field.label}</div>
                                            <div className={`text-sm font-medium leading-relaxed ${field.highlight ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                                                {field.value}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* Attachments Section if present */}
                    {item.attachments && item.attachments.length > 0 && (
                        <div className="col-span-full mt-4">
                            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-2 mb-3 flex items-center gap-2">
                                <span className="material-symbols-outlined text-sm">attach_file</span>
                                Anhänge ({item.attachments.length})
                            </h3>
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {item.attachments.map((att, i) => (
                                    <div key={i} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl min-w-[200px] hover:shadow-md transition-shadow cursor-pointer">
                                        <div className="size-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-500 font-bold text-xs uppercase">
                                            {att.type}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white truncate" title={att.name}>{att.name}</div>
                                            <div className="text-[10px] text-gray-500">{att.size}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Action */}
                <div className="bg-white dark:bg-gray-800 p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center sticky bottom-0 z-10">
                    <div className="text-xs text-gray-500">
                        Datensatz vollständig validiert
                    </div>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-xs font-bold transition-colors">
                            ALS IRRLÄUFER ABLEHNEN
                        </button>
                        <button 
                            onClick={handleProcess}
                            className="px-6 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary/90 transition-all flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">save_alt</span>
                            OBJEKT ÜBERNEHMEN
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const renderDocumentView = (item: InboxItem) => (
        <div className="w-full h-full max-w-[210mm] mx-auto bg-white dark:bg-gray-800 shadow-lg flex flex-col animate-in fade-in zoom-in-95 duration-300 relative print-page border border-gray-200 dark:border-gray-700">
            {/* Header / Stamp Area */}
            <div className="p-8 pb-4 flex justify-end shrink-0">
                <DigitalStamp date={item.receivedAt} id={item.id} source={item.sourceSystem} />
            </div>

            <div className="px-[20mm] py-[10mm] flex-1 font-sans text-gray-800 text-sm leading-relaxed whitespace-pre-wrap overflow-y-auto custom-scrollbar">
                {item.rawContent}
                
                {item.attachments && (
                    <div className="mt-12 pt-6 border-t border-gray-300">
                        <h4 className="text-xs font-bold uppercase text-gray-500 mb-3">Anlagenverzeichnis</h4>
                        <ul className="space-y-1">
                            {item.attachments.map((att, i) => (
                                <li key={i} className="flex items-center gap-2 text-xs">
                                    <span className="material-symbols-outlined text-gray-400 text-sm">description</span>
                                    <span className="font-bold">{att.name}</span>
                                    <span className="text-gray-500">({att.size})</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                
                <div className="h-40"></div> {/* Spacer */}
            </div>

            {/* Document Toolbar */}
            <div className="p-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <div className="text-xs text-gray-500">Seite 1 von {item.pageCount}</div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-bold shadow-sm hover:bg-gray-100">Vorschau</button>
                    <button onClick={handleProcess} className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold shadow-md hover:bg-primary/90 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">topic</span> ZU VORGANG HINZUFÜGEN
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
            {/* Header */}
            <div className="px-6 pt-4 pb-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-10">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                            <span className="material-symbols-outlined text-primary text-2xl">mark_email_unread</span>
                            Nachrichten & Updates
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5 ml-9">
                            Zentrale Stelle für eingehende Kommunikation zu <span className="font-bold text-gray-700 dark:text-gray-300">bestehenden</span> Vorgängen.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg border border-blue-100 dark:border-blue-800">
                        <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-lg">info</span>
                        <span className="text-[10px] text-blue-800 dark:text-blue-300 font-medium">Neue Anzeigen finden Sie unter <strong>Offene Vorgänge</strong>.</span>
                    </div>
                </div>
                
                {/* Tabs */}
                <div className="flex gap-1">
                    <button 
                        onClick={() => setActiveTab('ALL')}
                        className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors ${activeTab === 'ALL' ? 'bg-gray-100 dark:bg-gray-800 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Alle
                    </button>
                    <button 
                        onClick={() => setActiveTab('JUSTIZ')}
                        className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors ${activeTab === 'JUSTIZ' ? 'bg-gray-100 dark:bg-gray-800 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Justiz / Behörden
                    </button>
                    <button 
                        onClick={() => setActiveTab('OWI')}
                        className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors ${activeTab === 'OWI' ? 'bg-gray-100 dark:bg-gray-800 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Anhörungen
                    </button>
                    <button 
                        onClick={() => setActiveTab('BURGER')}
                        className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors ${activeTab === 'BURGER' ? 'bg-gray-100 dark:bg-gray-800 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Bürger-Uploads
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* LEFT: Inbox List */}
                <div className="w-[350px] flex flex-col border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                    <div className="p-2 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Vorgangsnummer, Name..." 
                            className="flex-1 text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/20"
                        />
                        <button className="p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 hover:text-primary">
                            <span className="material-symbols-outlined text-lg">sort</span>
                        </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {getFilteredItems().length === 0 ? (
                            <div className="text-center py-20 px-6 text-gray-400">
                                <span className="material-symbols-outlined text-4xl mb-2 opacity-30">inbox</span>
                                <p className="text-xs">Keine Nachrichten in dieser Ansicht.</p>
                            </div>
                        ) : (
                            getFilteredItems().map(item => (
                                <div 
                                    key={item.id}
                                    onClick={() => setSelectedItemId(item.id)}
                                    className={`p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-gray-800 relative group ${selectedItemId === item.id ? 'bg-blue-50 dark:bg-blue-900/10' : ''}`}
                                >
                                    {selectedItemId === item.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
                                    
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="flex items-center gap-2">
                                            {item.inputType === 'STRUCTURED_FORM' ? (
                                                <span className="size-5 rounded bg-green-100 text-green-700 flex items-center justify-center text-[10px]" title="Strukturierter Datensatz">
                                                    <span className="material-symbols-outlined text-sm">assignment</span>
                                                </span>
                                            ) : item.inputType === 'HYBRID' ? (
                                                <span className="size-5 rounded bg-orange-100 text-orange-700 flex items-center justify-center text-[10px]" title="Hybrid / Anhang">
                                                    <span className="material-symbols-outlined text-sm">attach_file</span>
                                                </span>
                                            ) : (
                                                <span className="size-5 rounded bg-gray-100 text-gray-500 flex items-center justify-center text-[10px]" title="Dokument / Scan">
                                                    <span className="material-symbols-outlined text-sm">description</span>
                                                </span>
                                            )}
                                            <span className="text-[10px] font-bold uppercase text-gray-500 tracking-wider truncate max-w-[120px]">{item.sourceSystem}</span>
                                        </div>
                                        <span className={`text-[10px] font-mono ${item.priority === 'Frist' || item.priority === 'Hoch' ? 'text-red-600 font-bold' : 'text-gray-400'}`}>{getRelativeTime(item.receivedAt)}</span>
                                    </div>
                                    
                                    <h3 className={`text-sm mb-1 leading-tight ${selectedItemId === item.id ? 'font-bold text-primary' : 'font-semibold text-gray-900 dark:text-white'}`}>
                                        {item.title}
                                    </h3>
                                    
                                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">{item.summary}</p>
                                    
                                    {item.caseIdMatch && (
                                        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-[10px] text-gray-600 dark:text-gray-400 w-fit">
                                            <span className="material-symbols-outlined text-xs">folder_open</span>
                                            <span className="truncate max-w-[150px]">{item.caseTitleMatch}</span>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* CENTER: Main Content Area */}
                <div className="flex-1 bg-gray-100 dark:bg-black/20 overflow-hidden flex flex-col relative">
                    {selectedItem ? (
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 flex justify-center">
                            {selectedItem.inputType === 'STRUCTURED_FORM' || selectedItem.inputType === 'HYBRID' 
                                ? renderStructuredView(selectedItem) 
                                : renderDocumentView(selectedItem)
                            }
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                            <span className="material-symbols-outlined text-6xl mb-4 opacity-20">mark_email_unread</span>
                            <p className="text-sm font-medium">Wählen Sie eine Nachricht zur Bearbeitung</p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
