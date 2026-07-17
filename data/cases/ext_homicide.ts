
import { Case } from '../../types';

export const caseExtHomicide: Case = {
    id: 'ext-hom-2024',
    number: '2024-NRW-KAP-991-001-001',
    delict: 'Verdacht Tötungsdelikt',
    delictCode: 'MORD',
    delictIcon: 'person_off',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'KHK Zander',
    station: 'KK 11 (Leib/Leben)',
    priority: 'Sofort',
    priorityIcon: 'notification_important',
    lastUpdate: 'Vor 20 Min',
    location: {
        street: 'Rheinpromenade',
        zip: '40213',
        city: 'Düsseldorf'
    },
    description: 'Leichenfund am Rheinufer. Person weist Stichverletzungen auf. Spurensicherung und Rechtsmedizin vor Ort. Identifizierung läuft.',
    eventDateFrom: '2024-04-16T06:15',
    people: [
        { id: 'hp1', firstName: 'Unbekannt (Männlich)', lastName: 'Unbekannt', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Verstorben', description: 'Ca. 30-40 Jahre, südländisches Erscheinungsbild. Keine Ausweispapiere.', collectionMethod: 'offen' },
        { id: 'hp2', firstName: 'Michael', lastName: 'Jogger', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Vor Ort', description: 'Hat die Person beim Laufen gefunden.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'hi1', name: 'Taschenmesser', type: 'Waffe', category: 'Tatmittel', categoryShort: 'T', categoryColor: 'yellow', description: 'In Gebüsch in Tatortnähe gefunden. Blutantragungen.', status: 'Sichergestellt', location: 'KTU' },
        { id: 'hi2', name: 'Smartphone (Opfer)', type: 'Mobiltelefon', category: 'Sonstiges', categoryShort: 'S', categoryColor: 'gray', description: 'Lag neben dem Opfer. Display gesprungen.', status: 'Sichergestellt' }
    ],
    locations: [
        { id: 'hl1', name: 'Fundort Leiche', captureMode: 'coordinate', xCoord: '51.2254', yCoord: '6.7712', description: 'Unterhalb der Rheinkniebrücke.' }
    ],
    evidence: [
        { id: 'hev1', number: 'ASS-KAP-001', name: 'Messer', description: 'Tatwaffe?', storageLocation: 'KTU', securedAt: '2024-04-16 07:00', securedBy: 'KK 11', status: 'Untersuchung' },
        { id: 'hev2', number: 'ASS-KAP-002', name: 'Kleidung Opfer', description: 'Blutverschmiert', storageLocation: 'Rechtsmedizin', securedAt: '2024-04-16 07:30', securedBy: 'Rechtsmedizin', status: 'Untersuchung' }
    ],
    traces: [], documents: [], seizures: [], connections: [], events: []
};
