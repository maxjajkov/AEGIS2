
import { Case } from '../../types';

export const caseExtBurglary: Case = {
    id: 'ext-wed-2024',
    number: '2024-NRW-WED-882-110-001',
    delict: 'Wohnungseinbruchsdiebstahl (Serie)',
    delictCode: 'WED',
    delictIcon: 'home_work',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'KHK Lohmann',
    station: 'KK 14 (Einbruch)',
    priority: 'Hoch',
    priorityIcon: 'priority_high',
    lastUpdate: 'Heute, 07:30',
    location: {
        street: 'Waldstraße 12',
        zip: '40468',
        city: 'Düsseldorf-Unterrath'
    },
    description: 'Einbruch in Einfamilienhaus über Terrassentür. Hebelspuren gesichert. Zusammenhang mit Serie "Nord" wahrscheinlich. Täter haben Schmuck und Bargeld entwendet.',
    eventDateFrom: '2024-04-16T02:00',
    people: [
        { id: 'p1', firstName: 'Renate', lastName: 'K.', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Vernehmung erfolgt', address: 'Waldstraße 12, 40468 Düsseldorf', collectionMethod: 'offen' },
        { id: 'p2', firstName: 'Unbekannt', lastName: 'Unbekannt', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Flüchtig', description: 'Männlich, ca. 180cm, dunkler Hoodie (laut Ring-Kamera Nachbar).', collectionMethod: 'teilverdeckt' }
    ],
    items: [
        { id: 'i1', name: 'Schmuckkassette (Mahagoni)', type: 'Behälter', category: 'Diebesgut', categoryShort: 'D', categoryColor: 'gray', description: 'Inhalt: Diverse Goldketten, Eheringe.', status: 'Gestohlen', value: '15.000 EUR' },
        { id: 'i2', name: 'Kuhfuß / Brecheisen', type: 'Werkzeug', category: 'Tatmittel', categoryShort: 'T', categoryColor: 'yellow', description: 'Am Tatort zurückgelassen. Spuren gesichert.', status: 'Sichergestellt' }
    ],
    locations: [
        { id: 'l1', name: 'Tatort EFH', captureMode: 'address', street: 'Waldstraße', houseNumber: '12', zip: '40468', city: 'Düsseldorf' }
    ],
    evidence: [
        { id: 'ev1', number: 'ASS-WED-001', name: 'Brecheisen', description: 'Rot lackiert, ca. 60cm.', storageLocation: 'KTU Labor', securedAt: '2024-04-16 03:00', securedBy: 'KK 14', status: 'Untersuchung' }
    ],
    traces: [
        { id: 't1', number: 'SP-01', type: 'DNA', description: 'Abrieb Griffstück Brecheisen', securedAt: '2024-04-16 03:10', securedBy: 'KK 14', evidenceId: 'ev1', result: 'Ausstehend' },
        { id: 't2', number: 'SP-02', type: 'Schuhspur', description: 'Profilspur im Blumenbeet (Adidas?)', securedAt: '2024-04-16 02:45', securedBy: 'Streife', evidenceId: '', result: 'Gesichert (Gips)' }
    ],
    documents: [], seizures: [], connections: [], events: []
};
