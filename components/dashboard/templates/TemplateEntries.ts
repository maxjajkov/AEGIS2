
export interface FileEntry {
    id: string;
    parentId: string | null;
    type: 'FILE' | 'FOLDER';
    title: string;
    description?: string;
    author?: string;
    date: string; 
    size?: string;
    sizeBytes?: number;
    fileExtension?: 'PDF' | 'DOCX' | 'XLSX' | 'PNG' | 'JPG' | 'TXT';
    isFavorite?: boolean;
    content?: any; 
}

export const FILESYSTEM_DATA: FileEntry[] = [
    // --- ROOT LEVEL FOLDERS ---
    { id: 'f1', parentId: null, type: 'FOLDER', title: '01_Dienstanweisungen', date: '10.01.2024', author: 'Ltr. Direktion' },
    { id: 'f2', parentId: null, type: 'FOLDER', title: '02_Formulare_Vordrucke', date: '15.03.2024', author: 'Verwaltung' },
    { id: 'f3', parentId: null, type: 'FOLDER', title: '03_Einsatz_Checklisten', date: '20.02.2024', author: 'Führungsstelle' },
    { id: 'f4', parentId: null, type: 'FOLDER', title: '04_Karten_Lagepläne', date: '05.11.2023', author: 'Lagezentrum' },
    { id: 'f5', parentId: null, type: 'FOLDER', title: '05_IT_Anleitungen', date: '01.12.2023', author: 'IT-Support' },
    { id: 'f6', parentId: null, type: 'FOLDER', title: '06_Recht_Gesetze', date: '10.02.2024', author: 'Rechtsamt' },
    { id: 'f7', parentId: null, type: 'FOLDER', title: '07_Fortbildung', date: '05.04.2024', author: 'Aus- u. Fortbildung' },
    { id: 'f8', parentId: null, type: 'FOLDER', title: '08_Pressearbeit', date: '12.01.2024', author: 'Pressestelle' },
    { id: 'f99', parentId: null, type: 'FOLDER', title: '99_Archiv', date: '01.01.2024', author: 'System' },

    // --- ROOT LEVEL FILES ---
    { 
        id: 'root_1', parentId: null, type: 'FILE', title: 'Telefonliste_Wache_Intern_v24.pdf', 
        date: '10.04.2024', size: '245 KB', sizeBytes: 245000, fileExtension: 'PDF', 
        author: 'Geschäftszimmer', isFavorite: true,
        content: {
            header: 'Interne Telefonliste - Dienststelle 12',
            body: 'Wachleitung: -100\nDienstgruppenleiter: -110\nGeschäftszimmer: -120\nKriminalwache: -130\nAsservatenstelle: -140\nIT-Support: -999\n\nNotfallnummern:\nLagedienst: -112\nEinsatzleitstelle: -110\nKTU-Bereitschaft: -555',
            footer: 'Stand: April 2024 - Nur für den internen Dienstgebrauch.'
        }
    },
    { 
        id: 'root_2', parentId: null, type: 'FILE', title: 'Dienstplan_April_Final.xlsx', 
        date: '28.03.2024', size: '45 KB', sizeBytes: 45000, fileExtension: 'XLSX', 
        author: 'DGL Müller', isFavorite: true,
        content: {
            columns: ['Name', 'Funktion', 'Schicht', 'Status', 'Telefon'],
            rows: [
                ['Müller, P.', 'DGL', 'Früh', 'Anwesend', '-110'],
                ['Schmidt, A.', 'Streife', 'Früh', 'Einsatz', 'Funk 12-1'],
                ['Hansen, T.', 'Streife', 'Früh', 'Anwesend', 'Funk 12-2'],
                ['Wagner, K.', 'Wache', 'Spät', 'Abwesend', '-100'],
                ['Becker, J.', 'Streife', 'Spät', 'Bereitschaft', 'Home'],
                ['Zimmermann, L.', 'KTU', 'Tag', 'Labor', '-140']
            ]
        }
    },

    // --- 01 DIENSTANWEISUNGEN ---
    { 
        id: 'da_1', parentId: 'f1', type: 'FILE', title: 'Erlass_Trageversuch_Bodycam.pdf', 
        date: '15.01.2024', size: '1.2 MB', sizeBytes: 1200000, fileExtension: 'PDF', 
        author: 'IM NRW',
        content: {
            header: 'Erlass des Innenministeriums NRW',
            body: 'Betreff: Ausweitung des Trageversuchs von Körperkameras (Bodycams).\n\nAb dem 01.02.2024 wird der Trageversuch auf alle Dienstgruppen der Direktion GE ausgeweitet. Die Kameras sind bei allen gefahrengeneigten Einsätzen zu aktivieren. Die Datenschutzbestimmungen gem. § 15c PolG NRW sind strikt zu beachten.\n\nBesonderes Augenmerk liegt auf der Dokumentation von Deeskalationsverläufen.',
            footer: 'Gezeichnet: Innenminister NRW'
        }
    },
    { 
        id: 'da_3', parentId: 'f1', type: 'FILE', title: 'DA_Gewahrsam_2024.pdf', 
        date: '05.01.2024', size: '3.5 MB', sizeBytes: 3500000, fileExtension: 'PDF', 
        author: 'Ltr. GE',
        content: {
            header: 'Dienstanweisung Nr. 04/2024',
            body: 'Standard Operating Procedures (SOP) für den Gewahrsamsdienst.\n\n1. Zuführung: Jede Person ist nach Waffen und gefährlichen Gegenständen zu durchsuchen.\n2. Dokumentation: Alle Kontrollen sind im Gewahrsamsbuch digital zu erfassen.\n3. Medizinische Versorgung: Bei Anzeichen von Bewusstlosigkeit oder starker Alkoholisierung ist ein Arzt hinzuzuziehen.\n4. Verpflegung: Zweimal täglich.',
            footer: 'Ersatz für DA 12/2022'
        }
    },
    { 
        id: 'da_4', parentId: 'f1', type: 'FILE', title: 'Umgang_mit_Presse_V2.pdf', 
        date: '12.02.2024', size: '890 KB', sizeBytes: 890000, fileExtension: 'PDF', 
        author: 'Pressestelle',
        content: {
            header: 'Handreichung: Medienarbeit vor Ort',
            body: '1. Zuständigkeit: Medienauskünfte erfolgen primär durch den Pressesprecher.\n2. Vor Ort: Beamte geben keine wertenden Stellungnahmen ab.\n3. Absperrung: Pressevertretern ist innerhalb der Absperrung kein Zutritt zu gewähren, sofern dadurch Spuren gefährdet werden.',
            footer: 'Revision: Feb 2024'
        }
    },

    // --- 02 FORMULARE (Vordrucke) ---
    { 
        id: 'form_1', parentId: 'f2', type: 'FILE', title: 'Antrag_Sonderurlaub.docx', 
        date: '10.05.2023', size: '24 KB', sizeBytes: 24000, fileExtension: 'DOCX', 
        author: 'Personalstelle',
        content: "ANTREGSFORMULAR SONDERURLAUB\n\nPersonalien:\nName:\nVorname:\nAmtsbezeichnung:\nPersonalnummer:\n\nZeitraum:\nVon:\nBis:\n\nGrund:\n[ ] Eheschließung\n[ ] Geburt\n[ ] Wohnungswechsel\n[ ] Sonstiges:\n\nGenehmigt durch DGL:\nDatum/Unterschrift"
    },
    { 
        id: 'form_2', parentId: 'f2', type: 'FILE', title: 'KFZ_Schadensmeldung.xlsx', 
        date: '20.01.2024', size: '112 KB', sizeBytes: 112000, fileExtension: 'XLSX', 
        author: 'Fuhrparkmanagement',
        content: {
            columns: ['Datum', 'Fahrzeug (NRW-)', 'Art des Schadens', 'Vorgang-ID', 'Reparaturstatus'],
            rows: [
                ['01.01.2024', '4-1234', 'Lackschaden Tür links', '2024-0001', 'Abgeschlossen'],
                ['12.01.2024', '4-5566', 'Steinschlag Frontscheibe', '2024-0412', 'In Arbeit'],
                ['05.02.2024', '4-9988', 'Defekt Blaulichtbalken', '2024-1102', 'Ausstehend']
            ]
        }
    },
    { 
        id: 'form_3', parentId: 'f2', type: 'FILE', title: 'Belehrung_Beschuldigter_Mehrsprachig.pdf', 
        date: '03.03.2024', size: '2.4 MB', sizeBytes: 2400000, fileExtension: 'PDF', 
        author: 'Justiziariat',
        content: {
            header: 'Rechtsbehelfsbelehrung gem. § 136 StPO',
            body: 'Sie haben das Recht, zu der Beschuldigung zu schweigen oder sich hierzu zu äußern. Es steht Ihnen frei, jederzeit einen Verteidiger hinzuzuziehen.\n\nEnglish: You have the right to remain silent...\nTurkish: Haklarınız...',
            footer: 'Formblatt 12-NRW'
        }
    },

    // --- 03 EINSATZ CHECKLISTEN ---
    { 
        id: 'check_1', parentId: 'f3', type: 'FILE', title: 'Erster_Angriff_Tötungsdelikt.pdf', 
        date: '15.11.2023', size: '150 KB', sizeBytes: 150000, fileExtension: 'PDF', 
        author: 'Kriminalwache', isFavorite: true,
        content: {
            header: 'Checkliste: Erster Angriff bei Tötungsdelikten',
            body: '[ ] Tatort absperren (Großräumig)\n[ ] Notarzt/Rettungsdienst (Lebensrettung vor Spurenerhalt)\n[ ] Zeugen trennen und Personalien feststellen\n[ ] Tatortberechtigte Liste führen\n[ ] Kriminalwache/KK 11 verständigen\n[ ] Keine Gegenstände berühren oder verändern\n[ ] Witterungsschutz gewährleisten (falls nötig)',
            footer: 'Herausgegeben vom LKA NRW'
        }
    },
    { 
        id: 'check_2', parentId: 'f3', type: 'FILE', title: 'Häusliche_Gewalt_Einsatzablauf.pdf', 
        date: '01.01.2024', size: '190 KB', sizeBytes: 190000, fileExtension: 'PDF', 
        author: 'Opferschutz',
        content: {
            header: 'Checkliste: Häusliche Gewalt (§ 34a PolG)',
            body: '1. Trennung der Parteien vor Ort.\n2. Gefährderansprache und Belehrung.\n3. Prüfung Wohnungsverweisung (10 Tage).\n4. Aushändigung Informationsmaterial für Opfer.\n5. Dokumentation der Verletzungen (Fotos).',
            footer: 'Präventionsleitfaden NRW'
        }
    },
    { 
        id: 'check_3', parentId: 'f3', type: 'FILE', title: 'Sprengstoffverdacht_Radien.txt', 
        date: '12.05.2023', size: '3 KB', sizeBytes: 3000, fileExtension: 'TXT', 
        author: 'EOD / USBV',
        content: "EVAKUIERUNGSRADIEN BEI BOMBENFUNDEN:\n\nKofferbombe: 100m (offen), 50m (verbaut)\nHandgranate: 50m\nPKW-Bombe: 500m\nLKW-Bombe: 1500m\n\nHinweis: Funkverbot im Radius von 50m!"
    },

    // --- 04 KARTEN & LAGEPLÄNE ---
    { 
        id: 'map_1', parentId: 'f4', type: 'FILE', title: 'Reviergrenzen_Nord_2024.png', 
        date: '01.01.2024', size: '5.6 MB', sizeBytes: 5600000, fileExtension: 'PNG', 
        author: 'Lagezentrum',
        content: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Autobahn_A_40_Duisburg.jpg/640px-Autobahn_A_40_Duisburg.jpg'
    },
    { 
        id: 'map_2', parentId: 'f4', type: 'FILE', title: 'Lageplan_Stadion_Besuchersektor.jpg', 
        date: '15.02.2024', size: '4.2 MB', sizeBytes: 4200000, fileExtension: 'JPG', 
        author: 'Einsatzplanung',
        content: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Plan_stade_de_france.png/640px-Plan_stade_de_france.png'
    },
    { 
        id: 'map_3', parentId: 'f4', type: 'FILE', title: 'Anfahrtsskizze_PP_Zentrale.pdf', 
        date: '10.10.2023', size: '1.1 MB', sizeBytes: 1100000, fileExtension: 'PDF', 
        author: 'Infrastruktur',
        content: {
            header: 'Wegbeschreibung zum Polizeipräsidium',
            body: 'Besucheranfahrt über Tor 2 (Westseite). Parkplätze für Dienst-KFZ in der Tiefgarage Ebene -1. Anmeldung an der Pforte Nord zwingend erforderlich.',
            footer: 'Zentrale Dienste'
        }
    },

    // --- 05 IT ANLEITUNGEN ---
    { 
        id: 'it_1', parentId: 'f5', type: 'FILE', title: 'AEGIS_Schnellanleitung_Search.pdf', 
        date: '01.03.2024', size: '2.2 MB', sizeBytes: 2200000, fileExtension: 'PDF', 
        author: 'IT-Training',
        content: {
            header: 'Bedienungsanleitung AEGIS Recherche',
            body: '1. Kontext wählen: Ohne Rechtsgrundlage keine Suche.\n2. Parameter eingeben: Nutzen Sie Platzhalter (%) für Teilnamen.\n3. Ergebnisvalidierung: Gleichen Sie Treffer mit Meldedaten ab.',
            footer: 'Helpdesk 55-999'
        }
    },
    { 
        id: 'it_2', parentId: 'f5', type: 'FILE', title: 'Diensthandy_Einrichtung_Android.docx', 
        date: '12.12.2023', size: '450 KB', sizeBytes: 450000, fileExtension: 'DOCX', 
        author: 'Telekommunikation',
        content: "SETUP DIENSTHANDY NRW\n\n1. Gerät starten\n2. Mit 'Polizei-BYOD' WLAN verbinden\n3. Workspace-Profil laden\n4. App 'Police-App' autorisieren per Token-Verfahren.\n\nHinweis: Private Apps sind nur im privaten Profil gestattet."
    },
    { 
        id: 'it_3', parentId: 'f5', type: 'FILE', title: 'Passwort_Richtlinien.txt', 
        date: '10.01.2024', size: '2 KB', sizeBytes: 2000, fileExtension: 'TXT', 
        author: 'IT-Sicherheit',
        content: "RICHTLINIE FÜR PASSWÖRTER (AEGIS SYSTEM)\n\n1. Mindestens 12 Zeichen\n2. Groß-/Kleinschreibung, Zahlen, Sonderzeichen\n3. Wechsel alle 90 Tage zwingend\n4. Keine alten Passwörter wiederverwenden\n5. Sperre nach 3 Fehlversuchen\n\nHinweis: Passwörter niemals schriftlich hinterlegen!"
    },

    // --- 06 RECHT & GESETZE ---
    { 
        id: 'law_1', parentId: 'f6', type: 'FILE', title: 'StPO_Auszug_Ermittlungen.pdf', 
        date: '01.01.2024', size: '3.1 MB', sizeBytes: 3100000, fileExtension: 'PDF', 
        author: 'Bund',
        content: {
            header: 'Strafprozessordnung (Auszug)',
            body: '§ 94 Sicherstellung und Beschlagnahme von Beweisgegenständen.\n§ 102 Durchsuchung bei Beschuldigten.\n§ 163 Aufgabengebiet der Polizei im Strafverfahren.',
            footer: 'Gesetzesstand 2024'
        }
    },
    { 
        id: 'law_2', parentId: 'f6', type: 'FILE', title: 'PolG_NRW_Gefahrenabwehr.pdf', 
        date: '15.02.2024', size: '2.8 MB', sizeBytes: 2800000, fileExtension: 'PDF', 
        author: 'Land NRW',
        content: {
            header: 'Polizeigesetz NRW',
            body: '§ 8 Allgemeine Befugnisse.\n§ 12 Befragung und Datenerhebung.\n§ 34 Gewahrsam.\n§ 43 Sicherstellung zum Schutz des Eigentümers.',
            footer: 'PolG Fassung 2024'
        }
    },

    // --- 07 FORTBILDUNG ---
    { 
        id: 'edu_1', parentId: 'f7', type: 'FILE', title: 'Schulung_Eigensicherung_2024.pdf', 
        date: '05.04.2024', size: '5.2 MB', sizeBytes: 5200000, fileExtension: 'PDF', 
        author: 'Fortbildungsinstitut',
        content: {
            header: 'Fortbildungsunterlagen: Eigensicherung im Außendienst',
            body: 'Schwerpunkte:\n- Kommunikation in Stresssituationen\n- Annäherung an Fahrzeuge\n- Sicherungstechniken bei Personenkontrollen\n- Deeskalationstraining.',
            footer: 'LAFP NRW'
        }
    },
    { 
        id: 'edu_2', parentId: 'f7', type: 'FILE', title: 'Termine_Schießtraining_Q2.xlsx', 
        date: '01.04.2024', size: '15 KB', sizeBytes: 15000, fileExtension: 'XLSX', 
        author: 'Schießlehrer',
        content: {
            columns: ['Woche', 'Dienstgruppe', 'Tag', 'Uhrzeit', 'Ort'],
            rows: [
                ['KW 14', 'DG A', 'Montag', '08:00 - 12:00', 'Raum Schießstand 1'],
                ['KW 14', 'DG B', 'Dienstag', '13:00 - 17:00', 'Raum Schießstand 1'],
                ['KW 15', 'DG C', 'Mittwoch', '08:00 - 12:00', 'Außenanlage Wald'],
                ['KW 16', 'DG D', 'Donnerstag', '08:00 - 12:00', 'Raum Schießstand 2']
            ]
        }
    },

    // --- 99 ARCHIV (Nested Folders) ---
    { id: 'arch_2023', parentId: 'f99', type: 'FOLDER', title: 'Archiv_2023', date: '01.01.2024', author: 'System' },
    { 
        id: 'arch_1', parentId: 'arch_2023', type: 'FILE', title: 'Jahresbericht_2023_Entwurf.pdf', 
        date: '31.12.2023', size: '12.4 MB', sizeBytes: 12400000, fileExtension: 'PDF', 
        author: 'Wachleiter',
        content: {
            header: 'Jahresrückblick 2023 - Dienststelle 12',
            body: 'Im Kalenderjahr 2023 wurden insgesamt 4.291 Vorgänge bearbeitet. Ein Schwerpunkt lag in der Bekämpfung des Wohnungseinbruchsdiebstahls (+12% im Vgl. zum Vorjahr). Die personelle Auslastung betrug durchschnittlich 94%.',
            footer: 'Archiviert'
        }
    }
];
