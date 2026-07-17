
import { Case } from '../../types';

export const caseExtMissing: Case = {
    id: 'ext-mis-2024',
    number: '2024-NRW-VERM-299-112-005',
    delict: 'Vermisstensache (Jugendlich)',
    delictCode: 'VERM',
    delictIcon: 'person_search',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'POM Schneider',
    station: 'KK 12 (Vermisste)',
    priority: 'Hoch',
    priorityIcon: 'priority_high',
    lastUpdate: 'Vor 1 Stunde',
    location: {
        street: 'Ellerstraße',
        zip: '40227',
        city: 'Düsseldorf'
    },
    description: '15-jährige Lisa M. nach Streit nicht nach Hause gekehrt. Handy geortet im Bereich Hauptbahnhof. Streifen sind informiert.',
    eventDateFrom: '2024-04-15T20:00',
    people: [
        { id: 'mp1', firstName: 'Lisa', lastName: 'Müller', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Vermisst', birthDate: '2008-05-12', address: 'Ellerstraße 4, 40227 Düsseldorf', description: '165cm, blondes langes Haar, blaue Jeans, schwarze Nike-Schuhe.', collectionMethod: 'offen' },
        { id: 'mp2', firstName: 'Claudia', lastName: 'Müller', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Meldender', description: 'Mutter der Vermissten.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'mi1', name: 'iPhone 11 (Lisa)', type: 'Mobiltelefon', category: 'Sonstiges', categoryShort: 'S', categoryColor: 'gray', description: 'Handy der Vermissten. Zuletzt geortet Hbf.', status: 'Bei Person' }
    ],
    locations: [
        { id: 'ml1', name: 'Wohnort (Eltern)', captureMode: 'address', street: 'Ellerstraße', houseNumber: '4', zip: '40227', city: 'Düsseldorf' },
        { id: 'ml2', name: 'Letzte Ortung', captureMode: 'address', street: 'Konrad-Adenauer-Platz', zip: '40210', city: 'Düsseldorf', description: 'Bereich Hauptbahnhof / Kino.' }
    ],
    events: [], evidence: [], traces: [], documents: [], seizures: [], connections: []
};
