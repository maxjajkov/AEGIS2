
export interface TrainingLesson {
    id: string;
    title: string;
    description: string;
    duration: string;
    type: 'INTERACTIVE' | 'VIDEO' | 'TEXT';
    isCompleted?: boolean;
}

export interface TrainingCourse {
    id: string;
    title: string;
    description: string;
    longDescription: string;
    learningObjectives: string[];
    category: 'BASIS' | 'PROCESS' | 'SYSTEM' | 'ADVANCED';
    duration: string;
    progress: number; // 0-100
    status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
    icon: string;
    lessons: TrainingLesson[]; // New field
}

export const TRAINING_MODULES: TrainingCourse[] = [
    // --- BASIS ---
    { 
        id: 'm1', 
        title: 'Grundlagen & Verhalten', 
        description: 'Einführung in das System, Dienstvorschriften und Datenschutzgrundlagen.',
        longDescription: 'Dieses Modul vermittelt das fundamentale Wissen für die Arbeit mit AEGIS. Neben der technischen Einführung liegt der Schwerpunkt auf den rechtlichen Rahmenbedingungen der Datenverarbeitung (DSG-NRW) und dem korrekten Verhalten im Umgang mit sensiblen polizeilichen Informationen.',
        learningObjectives: [
            'Grundlegende Systemarchitektur verstehen',
            'Datenschutzrichtlinien und Geheimhaltung',
            'Benutzerrollen und Berechtigungskonzepte',
            'Erste Hilfe bei Systemstörungen'
        ],
        category: 'BASIS', 
        duration: '45 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'verified_user',
        lessons: [
            { id: 'l1', title: 'Systemarchitektur', description: 'Überblick über die AEGIS Infrastruktur.', duration: '15 Min', type: 'TEXT' },
            { id: 'l2', title: 'Datenschutz-Grundlagen', description: 'Rechtliche Rahmenbedingungen.', duration: '30 Min', type: 'VIDEO' }
        ]
    },
    { 
        id: 'm2', 
        title: 'Erste Schritte in AEGIS', 
        description: 'Benutzeroberfläche, Navigation und persönliche Einstellungen.',
        longDescription: 'Lernen Sie die Benutzeroberfläche von AEGIS kennen. Wir führen Sie durch das Dashboard, die Menüstrukturen und zeigen Ihnen, wie Sie Ihren Arbeitsplatz effizient einrichten. Von der Widget-Konfiguration bis zu den persönlichen Benachrichtigungseinstellungen.',
        learningObjectives: [
            'Navigation im Dashboard',
            'Einstellung des Nutzerprofils',
            'Nutzung der globalen Suche',
            'Favoriten und Shortcuts verwalten'
        ],
        category: 'BASIS', 
        duration: '30 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'mouse',
        lessons: [
            { id: 'l1', title: 'Das Dashboard', description: 'Aufbau und Funktionen.', duration: '10 Min', type: 'VIDEO' },
            { id: 'l2', title: 'Benutzerprofil', description: 'Einstellungen anpassen.', duration: '20 Min', type: 'INTERACTIVE' }
        ]
    },
    { 
        id: 'm3', 
        title: 'Erhebungskontext & Datenschutz', 
        description: 'Rechtssichere Begründung von Abfragen und Protokollierung.',
        longDescription: 'Jede Datenabfrage in AEGIS muss einem dienstlichen Zweck dienen. Dieses Modul erklärt die rechtlichen Grundlagen (PolG NRW, StPO) und trainiert den korrekten Start einer Recherche aus dem Dashboard heraus.',
        learningObjectives: [
            'Verständnis der Zweckbindung (Datenschutz)',
            'Unterschiede der Erhebungsarten (Offen/Verdeckt)',
            'Korrekter Start einer Recherche vom Dashboard',
            'Ausfüllen des Erhebungsprotokolls'
        ],
        category: 'BASIS', 
        duration: '25 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'gavel',
        lessons: [
            { id: 'l1', title: 'Rechtliche Theorie', description: 'Wann darf ich abfragen?', duration: '10 Min', type: 'TEXT' },
            { id: 'l2', title: 'Simulation: Erhebungskontext', description: 'Interaktives Training: Protokollierung einer Recherche.', duration: '15 Min', type: 'INTERACTIVE' }
        ]
    },
    
    // --- VORGANGSBEARBEITUNG ---
    { 
        id: 'm4', 
        title: 'Anlage von Vorgängen', 
        description: 'Strukturierte Erfassung von Strafanzeigen und Verkehrsdelikten.',
        longDescription: 'Der Kern der Polizeiarbeit: Die korrekte Aktenanlage. Lernen Sie, wie Sie Vorgänge strukturiert erfassen, Delikte korrekt zuordnen und die Erstmaßnahmen rechtssicher dokumentieren.',
        learningObjectives: [
            'Anlegen neuer Vorgangsnummern',
            'Nutzung des Deliktskatalogs',
            'Erfassung von Tatzeit und Tatort',
            'Priorisierung und Statusverwaltung'
        ],
        category: 'PROCESS', 
        duration: '90 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'post_add',
        lessons: [
            { id: 'l1', title: 'Vorgangsarten', description: 'Unterscheidung und Auswahl.', duration: '20 Min', type: 'VIDEO' },
            { id: 'l2', title: 'Deliktskatalog', description: 'Korrekte Verschlüsselung.', duration: '30 Min', type: 'INTERACTIVE' },
            { id: 'l3', title: 'Aktenanlage', description: 'Der komplette Prozess.', duration: '40 Min', type: 'INTERACTIVE' }
        ]
    },
    { 
        id: 'm5', 
        title: 'Personen & Objekte', 
        description: 'Korrekte Erfassung und Verknüpfung von Entitäten im System.',
        longDescription: 'Erfahren Sie, wie Sie Personen, Fahrzeuge und andere Gegenstände im System anlegen und logisch miteinander verknüpfen. Eine saubere Datenbasis ist entscheidend für spätere Ermittlungserfolge.',
        learningObjectives: [
            'Erfassung von Personendaten (Beschuldigte, Zeugen)',
            'Erfassung von Sachen (KFZ, Asservate)',
            'Erstellung von Beziehungsnetzwerken',
            'Vermeidung von Dubletten'
        ],
        category: 'PROCESS', 
        duration: '75 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'group_add',
        lessons: [
            { id: 'l1', title: 'Erfassungssimulation', description: 'Interaktives Training: Personen und Sachen anlegen und verknüpfen.', duration: '30 Min', type: 'INTERACTIVE' },
            { id: 'l2', title: 'Dublettenprüfung', description: 'Vermeidung von Doppeldatensätzen.', duration: '15 Min', type: 'VIDEO' },
            { id: 'l3', title: 'Komplexe Beziehungen', description: 'Netzwerke visualisieren.', duration: '30 Min', type: 'TEXT' }
        ]
    },
    { 
        id: 'm6', 
        title: 'Berichtswesen & Dokumente', 
        description: 'Erstellung rechtssicherer Berichte und Nutzung von Vorlagen.',
        longDescription: 'Nutzen Sie den integrierten Editor für Strafanzeigen, Vermerke und Berichte. Dieses Modul zeigt Ihnen die Nutzung von Textbausteinen, die automatische Datenübernahme aus dem Vorgang und den Export für die StA.',
        learningObjectives: [
            'Nutzung des Rich-Text-Editors',
            'Verwendung von dynamischen Vorlagen',
            'Rechtssichere Formulierungen',
            'Digitale Signatur und Freigabe'
        ],
        category: 'PROCESS', 
        duration: '60 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'description',
        lessons: [
            { id: 'l1', title: 'Der Editor', description: 'Funktionen und Formatierung.', duration: '15 Min', type: 'INTERACTIVE' },
            { id: 'l2', title: 'Textbausteine', description: 'Effizientes Schreiben.', duration: '25 Min', type: 'INTERACTIVE' },
            { id: 'l3', title: 'Export & Signatur', description: 'Abschluss des Vorgangs.', duration: '20 Min', type: 'VIDEO' }
        ]
    },

    // --- RECHERCHE & SYSTEME ---
    { 
        id: 'm7', 
        title: 'Registerauskunft (Basis)', 
        description: 'Abfragen in EMA, ZEVIS und INPOL effizient durchführen.',
        longDescription: 'Grundlagen der Datenabfrage in den zentralen Registern. Wann darf ich abfragen? Wie interpretiere ich die Ergebnisse aus EWOIS, ZEVIS und INPOL? Dieses Modul klärt auf.',
        learningObjectives: [
            'Rechtliche Voraussetzungen für Abfragen',
            'Bedienung der EWO-Schnittstelle',
            'Fahrzeughalter-Abfragen (ZEVIS)',
            'Interpretation von Fahndungstreffern'
        ],
        category: 'SYSTEM', 
        duration: '45 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'search',
        lessons: [
            { id: 'l1', title: 'Register-Simulation', description: 'Interaktives Training: Abfragen in EMA, ZEVIS und INPOL durchführen.', duration: '30 Min', type: 'INTERACTIVE' },
            { id: 'l2', title: 'Treffer-Interpretation', description: 'Umgang mit Fahndungstreffern.', duration: '15 Min', type: 'TEXT' }
        ]
    },
    { 
        id: 'm8', 
        title: 'Datenaustausch & PIAV', 
        description: 'Übermittlung relevanter Informationen an LKA/BKA und Verbundsysteme.',
        longDescription: 'Der Polizeiliche Informations- und Analyseverbund (PIAV) ist das Herzstück der überregionalen Kriminalitätsbekämpfung. Lernen Sie, wie Sie relevante Sachverhalte markieren und für den Austausch freigeben.',
        learningObjectives: [
            'PIAV-Relevanzprüfung',
            'Erfassung von Modus Operandi',
            'Übermittlung an LKA/BKA',
            'Umgang mit Rückläufern und Treffern'
        ],
        category: 'SYSTEM', 
        duration: '60 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'hub',
        lessons: [
            { id: 'l1', title: 'PIAV Grundlagen', description: 'Das Verbundsystem verstehen.', duration: '20 Min', type: 'VIDEO' },
            { id: 'l2', title: 'Meldung erstellen', description: 'Sachverhalte übermitteln.', duration: '40 Min', type: 'INTERACTIVE' }
        ]
    },
    { 
        id: 'm9', 
        title: 'Geodaten & Lagebild', 
        description: 'Nutzung der Kartenmodule und Erstellung von Lagebildern.',
        longDescription: 'Visualisierung von Kriminalitätsschwerpunkten und Einsatzlagen. Nutzen Sie das GEOPOLIS Modul, um Bewegungsprofile zu erstellen oder Unfallhäufungsstellen zu identifizieren.',
        learningObjectives: [
            'Bedienung der Kartenansicht',
            'Filtern nach Delikten und Zeiträumen',
            'Erstellen von Heatmaps',
            'Routing und Einsatzplanung'
        ],
        category: 'SYSTEM', 
        duration: '45 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'map',
        lessons: [
            { id: 'l1', title: 'Kartenbedienung', description: 'Layer und Werkzeuge.', duration: '15 Min', type: 'INTERACTIVE' },
            { id: 'l2', title: 'Heatmaps & Analyse', description: 'Schwerpunkte erkennen.', duration: '30 Min', type: 'INTERACTIVE' }
        ]
    },

    // --- FORTGESCHRITTEN ---
    { 
        id: 'm10', 
        title: 'Komplexe Ermittlungen', 
        description: 'Verwaltung von OK-Verfahren, Täterstrukturen und Finanzermittlungen.',
        longDescription: 'Für spezialisierte Sachbearbeiter: Verwaltung umfangreicher Verfahren (Soko). Umgang mit verdeckten Maßnahmen, Finanzermittlungen und komplexen Täterstrukturen.',
        learningObjectives: [
            'Strukturierung von Großverfahren',
            'Verwaltung von TKÜ-Maßnahmen',
            'Finanzermittlung und Vermögensabschöpfung',
            'Zusammenarbeit in Ermittlungsgruppen'
        ],
        category: 'ADVANCED', 
        duration: '120 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'device_hub',
        lessons: [
            { id: 'l1', title: 'SoKo-Strukturen', description: 'Arbeiten in Ermittlungsgruppen.', duration: '40 Min', type: 'VIDEO' },
            { id: 'l2', title: 'Finanzermittlung', description: 'Vermögensabschöpfung.', duration: '40 Min', type: 'TEXT' },
            { id: 'l3', title: 'TKÜ-Verwaltung', description: 'Telekommunikationsüberwachung.', duration: '40 Min', type: 'INTERACTIVE' }
        ]
    },
    { 
        id: 'm11', 
        title: 'Cybercrime & Digitale Spuren', 
        description: 'Umgang mit digitalen Beweismitteln, IP-Adressen und TKÜ.',
        longDescription: 'Einführung in die Ermittlung im digitalen Raum. Sicherung digitaler Beweise, Auswertung von Logfiles und Umgang mit Kryptowährungen.',
        learningObjectives: [
            'Sicherung digitaler Beweismittel',
            'Grundlagen IP-Tracing und Provider-Auskunft',
            'Ermittlungen im Darknet (Basics)',
            'Zusammenarbeit mit der IT-Forensik'
        ],
        category: 'ADVANCED', 
        duration: '90 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'fingerprint',
        lessons: [
            { id: 'l1', title: 'Digitale Beweise', description: 'Sicherung und Hashwerte.', duration: '30 Min', type: 'INTERACTIVE' },
            { id: 'l2', title: 'IP-Tracing', description: 'Grundlagen der Netzwerkrecherche.', duration: '30 Min', type: 'INTERACTIVE' },
            { id: 'l3', title: 'Darknet & Crypto', description: 'Einführung.', duration: '30 Min', type: 'VIDEO' }
        ]
    },
    { 
        id: 'm12', 
        title: 'Führen in Krisenlagen', 
        description: 'Systemnutzung in BAO-Lagen und bei Großschadensereignissen.',
        longDescription: 'Besonderheiten der Systemnutzung in BAO-Lagen (Besondere Aufbauorganisation). Führungsorganisation, Kräfteverwaltung und Lagemeldungen bei Großschadenslagen.',
        learningObjectives: [
            'Umschalten in den BAO-Modus',
            'Kräfteverwaltung und Raumschutz',
            'Absetzen von Sofortmeldungen (WE)',
            'Zusammenarbeit mit dem Führungsstab'
        ],
        category: 'ADVANCED', 
        duration: '60 Min', 
        progress: 0, 
        status: 'OPEN', 
        icon: 'emergency',
        lessons: [
            { id: 'l1', title: 'BAO-Modus', description: 'Systemumstellung und Rechte.', duration: '20 Min', type: 'INTERACTIVE' },
            { id: 'l2', title: 'Lagemeldungen', description: 'Kommunikation mit dem Stab.', duration: '20 Min', type: 'INTERACTIVE' },
            { id: 'l3', title: 'Kräfteverwaltung', description: 'Ressourcenmanagement.', duration: '20 Min', type: 'VIDEO' }
        ]
    },
];
