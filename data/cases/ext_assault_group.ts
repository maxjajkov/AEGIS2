
import { Case } from '../../types';

export const caseExtAssaultGroup: Case = {
    id: 'ext-kp-2024',
    number: '2024-NRW-KÖPV-881-229-331',
    delict: 'Gef. Körperverletzung (Gruppendelikt)',
    delictCode: 'GFKV',
    delictIcon: 'sports_martial_arts',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'POK Lange',
    station: 'PW Nord',
    priority: 'Normal',
    lastUpdate: 'Gestern, 15:45',
    location: {
        street: 'Kaiserswerther Markt',
        zip: '40489',
        city: 'Düsseldorf'
    },
    description: 'Auseinandersetzung zwischen zwei Jugendgruppen. Mehrere Leichtverletzte. Personalienfeststellung vor Ort durchgeführt.',
    eventDateFrom: '2024-04-15T15:00',
    people: [
        { id: 'ap1', firstName: 'Dennis', lastName: 'Gruppe A', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Identifiziert', description: 'Rädelsführer Gruppe A.', collectionMethod: 'offen' },
        { id: 'ap2', firstName: 'Mehmet', lastName: 'Gruppe B', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Identifiziert', description: 'Rädelsführer Gruppe B.', collectionMethod: 'offen' },
        { id: 'ap3', firstName: 'Justin', lastName: 'Opfer', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Verletzt', description: 'Nasenbeinbruch.', collectionMethod: 'offen' }
    ],
    items: [], locations: [], events: [], evidence: [], traces: [], documents: [], seizures: [], connections: []
};
