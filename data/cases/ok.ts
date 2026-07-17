
import { Case } from '../../types';
import { DELICT_CATALOG } from '../delictCatalog';

const delict = DELICT_CATALOG.find(e => e.code === 'RAUB')!;

export const caseOK: Case = {
    id: 'demo-ok-2024',
    number: '2024-NRW-OK-992-110-001',
    delict: delict.name,
    delictCode: delict.code,
    delictIcon: delict.icon,
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'PHK Müller',
    station: 'Dienststelle 12 (Innenstadt)',
    priority: 'Hoch',
    priorityIcon: 'priority_high',
    lastUpdate: 'Gerade eben',
    location: {
        street: 'Industriestraße 40-42',
        zip: '50996',
        city: 'Köln-Rodenkirchen'
    },
    description: `Umfangreiches Ermittlungsverfahren gegen eine Tätergruppierung, die sich auf den Diebstahl und den Export hochwertiger Kraftfahrzeuge (SUV) spezialisiert hat.`,
    eventDateFrom: '2024-04-14T03:00',
    eventDateTo: '2024-04-14T06:30',
    people: [
        { id: 'p1', firstName: 'Dimitri', lastName: 'Volkov', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Festgenommen', birthDate: '1985-04-12', birthPlace: 'St. Petersburg', nationality: 'Russisch', address: 'Unbekannt / Ohne festen Wohnsitz', description: 'Wurde in der Lagerhalle beim Zerlegen eines BMW X5 angetroffen. Leistete Widerstand.', collectionMethod: 'verdeckt' },
        { id: 'p2', firstName: 'Goran', lastName: 'Baric', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Festgenommen', birthDate: '1992-11-23', birthPlace: 'Zagreb', nationality: 'Kroatisch', address: 'Kalk-Mülheimer Str. 12, 51103 Köln', description: 'Fahrer des Transporters. Hatte Schlüsselgewalt über das Objekt.', collectionMethod: 'offen' },
        { id: 'p3', firstName: 'Peter', lastName: 'Schulze', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Vernommen', birthDate: '1965-02-10', address: 'Industriestraße 38, 50996 Köln', description: 'Wachmann des Nachbargeländes. Hat nächtliche Lieferungen beobachtet.', contact: '0171-1234567', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'i1', name: 'BMW X5 (M-Paket)', type: 'SUV', category: 'Fahrzeug', categoryShort: 'F', categoryColor: 'blue', serialNumber: 'WBA-X5-99283-112', description: 'Schwarz, ohne Kennzeichen. In Einzelteile zerlegt. Motorblock bereits verpackt.', status: 'Sichergestellt', value: '85.000 EUR', location: 'Sicherstellungshalle PP' },
        { id: 'i2', name: 'Range Rover Sport', type: 'SUV', category: 'Fahrzeug', categoryShort: 'F', categoryColor: 'blue', serialNumber: 'SAL-RR-29102-991', description: 'Weiß, intakt. Stand zur Verladung bereit. Falsche Kennzeichen (K-XY 99) montiert.', status: 'Sichergestellt', value: '110.000 EUR', location: 'Sicherstellungshalle PP' },
        { id: 'i3', name: 'Schlagschrauber Makita', type: 'Werkzeug', category: 'Tatmittel', categoryShort: 'T', categoryColor: 'yellow', description: 'Lag neben dem BMW X5. Vermutlich zum Zerlegen genutzt.', status: 'Asserviert' },
        { id: 'i4', name: 'Bargeld', type: 'Bündel', category: 'Sonstiges', categoryShort: 'S', categoryColor: 'gray', value: '12.500 EUR', description: 'Gefunden in Jackentasche von Volkov. 50er und 100er Noten.', status: 'Sichergestellt' }
    ],
    locations: [
        { id: 'l1', name: 'Lagerhalle 3 (Tatort)', captureMode: 'address', street: 'Industriestraße', houseNumber: '40-42', zip: '50996', city: 'Köln', description: 'Große Industriehalle, Rolltor defekt. Videoüberwachung am Eingang.' },
        { id: 'l2', name: 'Meldeanschrift Baric', captureMode: 'address', street: 'Kalk-Mülheimer Str.', houseNumber: '12', zip: '51103', city: 'Köln', description: 'Wohnung im 3. OG. Durchsuchungsbeschluss beantragt.' }
    ],
    institutions: [
        { id: 'inst1', name: 'Logistik GmbH & Co KG', type: 'Firma', role: 'Vermieter', address: 'Hafenstraße 1, Köln', contactPerson: 'Hr. Müller (GF)', email: 'info@logistik-hafen.de' },
        { id: 'inst2', name: 'Sixt Autovermietung', type: 'Firma', role: 'Geschädigter', address: 'Flughafen Düsseldorf', description: 'Eigentümer des Range Rover.' }
    ],
    events: [
        { id: 'e1', type: 'Maßnahme', title: 'Zugriff / Durchsuchung', date: '2024-04-14', time: '03:15', location: 'Lagerhalle 3', description: 'Zugriff durch MEK. Halle wurde gesichert. Zwei Personen widerstandslos festgenommen.', legalBasis: '§ 102 StPO' },
        { id: 'e2', type: 'Straftat', title: 'Diebstahl Range Rover', date: '2024-04-13', time: '22:00', location: 'Düsseldorf Flughafen', description: 'Fahrzeug wurde vom Mietwagenparkplatz entwendet. GPS-Tracker wurde deaktiviert.' }
    ],
    evidence: [
        { id: 'ev1', number: 'ASS-2024-001-A', name: 'DNA-Abrieb Lenkrad X5', description: 'Watteträger, luftgetrocknet.', storageLocation: 'Kühlschrank Labor', securedAt: '2024-04-14 04:30', securedBy: 'KTU Bauer', status: 'Untersuchung', originItemId: 'i1' },
        { id: 'ev2', number: 'ASS-2024-001-B', name: 'Mobiltelefon iPhone 14', description: 'Handy des Beschuldigten Baric. PIN unbekannt.', storageLocation: 'IT-Forensik', securedAt: '2024-04-14 03:20', securedBy: 'PHK Müller', status: 'Asserviert' }
    ],
    traces: [
        { id: 't1', number: 'SP-01', type: 'DNA', description: 'Abrieb am Lenkrad des BMW X5.', securedAt: '2024-04-14 04:30', securedBy: 'KTU Bauer', evidenceId: 'ev1', result: 'Ausstehend' }
    ],
    documents: [
        { id: 'doc1', type: 'Strafanzeige', number: '2024-NRW-OK-992-DOC-001', status: 'Entwurf', createdAt: new Date().toISOString(), sachverhalt: '<b>Sachverhalt:</b><br>Im Rahmen eines umfangreichen Ermittlungsverfahrens wurde eine Tätergruppierung identifiziert, die auf den Diebstahl und den Export hochwertiger Kraftfahrzeuge, insbesondere SUVs, spezialisiert ist. Seit Dezember 2025 wurden in mehreren Städten der Region luxuriöse Fahrzeuge entwendet, vor allem Modelle von BMW, Audi und Mercedes-Benz. Die Täter konzentrieren sich dabei auf die Entwendung aus privaten Garagen und Tiefgaragen, wobei moderne Werkzeuge zum Umgehen von Alarmanlagen und Wegfahrsperren eingesetzt werden. Erste Ermittlungen führten zur Festnahme eines 34-jährigen Mannes, der in einem Tatzeitraum mehrere Fahrzeuge gestohlen haben soll. Bei der Durchsuchung seiner Wohnung wurden Kommunikationsdaten mit einem internationalen Kontakt aus Serbien gefunden, der vermutlich den Export der Fahrzeuge organisiert. Zudem wurden bei ihm Dokumente sichergestellt, die weitere geplante Taten und Fahrzeugtypen dokumentierten. Die Täter arbeiten in einem organisierten Netzwerk, das Fahrzeuge über nicht gemeldete Exportkanäle, insbesondere Seehäfen, in den Nahen Osten verschickt. Erste Fahndungsmaßnahmen zur Verhinderung weiterer Exporte laufen bereits, während die Ermittler auch den internationalen Kontaktkreisen nachgehen. Weitere Festnahmen und Durchsuchungen sind in Planung.', references: [] }
    ],
    seizures: [
        { 
            id: 'sz1', 
            az: 'SIC-2024-001', 
            date: '2024-04-14', 
            time: '03:45', 
            location: 'Lagerhalle 3', 
            legalBasis: '§ 94 StPO', 
            reason: 'Beweismittel', 
            official: 'PHK Müller', 
            status: 'Durchgeführt', 
            judicialStatus: 'Bestätigt', 
            witness: 'Peter Schulze (Wachdienst)', 
            ownerId: 'p2', 
            description: 'Sicherstellung von Tatmitteln und Diebesgut vor Ort (KFZ-Teile, Werkzeug).' 
        }
    ],
    caseFiles: [],
    dispatches: [], // New
    connections: [
        { id: 'c1', fromId: 'p1', toId: 'l1', type: 'Festnahmeort' },
        { id: 'c2', fromId: 'p2', toId: 'l1', type: 'Festnahmeort' },
        { id: 'c3', fromId: 'p1', toId: 'i1', type: 'Arbeitete an' },
        { id: 'c4', fromId: 'p2', toId: 'i2', type: 'Schlüsselbesitzer' },
        { id: 'c5', fromId: 'i2', toId: 'inst2', type: 'Eigentum' }
    ],
    history: [
        {
            id: 'h1',
            timestamp: new Date().toISOString(), // Jetzt
            type: 'UPDATE',
            title: 'Sicherstellungsbericht ergänzt',
            description: 'Asservatenverzeichnis wurde aktualisiert (Werkzeuge hinzugefügt).',
            user: 'PHK Müller'
        },
        {
            id: 'h2',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // vor 2h
            type: 'TASK',
            title: 'Wiedervorlage erstellt',
            description: 'Frist für KTU-Bericht auf den 20.04.2024 gesetzt.',
            user: 'PHK Müller'
        },
        {
            id: 'h3',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // gestern
            type: 'OUTBOX',
            title: 'Postausgang an StA',
            description: 'Antrag auf Durchsuchungsbeschluss (Wohnung Baric) via XJustiz versendet.',
            user: 'PHK Müller'
        },
        {
            id: 'h4',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), 
            type: 'ACCESS',
            title: 'Zusatzsachbearbeiter hinzugefügt',
            description: 'KK 14 (Einbruch) wurde lesender Zugriff gewährt.',
            user: 'DGL (Dienststelle 12)'
        },
        {
            id: 'h5',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // vorgestern
            type: 'CREATION',
            title: 'Vorgang angelegt',
            description: 'Vorgang initial erstellt nach Zugriff Lagerhalle 3.',
            user: 'PHK Müller'
        }
    ]
};
