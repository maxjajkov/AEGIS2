
import { Case } from '../../types';
import { DELICT_CATALOG } from '../delictCatalog';

const delict = DELICT_CATALOG.find(e => e.code === 'KV')!;

export const caseAssault: Case = {
    id: 'demo-kp-2024',
    number: '2024-NRW-KP-192-884-111',
    delict: delict.name,
    delictCode: delict.code,
    delictIcon: delict.icon,
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'PHK Müller',
    station: 'Dienststelle 12 (Innenstadt)',
    priority: 'Hoch',
    priorityIcon: 'priority_high',
    lastUpdate: 'Vorgestern, 22:15',
    location: { street: 'Bolkerstraße', zip: '40213', city: 'Düsseldorf' },
    description: 'Auseinandersetzung vor einer Gaststätte.',
    eventDateFrom: '2024-04-13T23:00',
    people: [
        { id: 'kp1', firstName: 'Lukas', lastName: 'Podolski', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Im Krankenhaus', birthDate: '1995-07-10', address: 'Erkrather Str. 44, 40233 Düsseldorf', collectionMethod: 'offen' }
    ],
    items: [], connections: [], events: [], locations: [], institutions: [], evidence: [], traces: [], documents: [], seizures: []
};
