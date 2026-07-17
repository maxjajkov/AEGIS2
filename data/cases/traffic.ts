
import { Case } from '../../types';
import { DELICT_CATALOG } from '../delictCatalog';

const delict = DELICT_CATALOG.find(e => e.code === 'VUFL')!;

export const caseTraffic: Case = {
    id: 'demo-vu-2024',
    number: '2024-NRW-VU-299-100-552',
    delict: delict.name,
    delictCode: delict.code,
    delictIcon: delict.icon,
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'PHK Müller',
    station: 'Dienststelle 12 (Innenstadt)',
    priority: 'Normal',
    lastUpdate: 'Gestern, 08:00',
    location: { street: 'Königsallee 22', zip: '40212', city: 'Düsseldorf' },
    description: 'Unbekannter PKW beschädigte beim Ausparken den geparkten PKW des Geschädigten.',
    eventDateFrom: '2024-04-14T14:00',
    eventDateTo: '2024-04-14T16:00',
    people: [
        { id: 'vp1', firstName: 'Markus', lastName: 'Degen', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Vernommen', birthDate: '1975-03-22', address: 'Rheinufer 1, 40213 Düsseldorf', description: 'Halter des beschädigten PKW.', collectionMethod: 'offen' }
    ],
    items: [], connections: [], traces: [], events: [], locations: [], institutions: [], evidence: [], documents: [], seizures: []
};
