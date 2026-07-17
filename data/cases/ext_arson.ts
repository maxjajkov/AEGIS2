
import { Case } from '../../types';

export const caseExtArson: Case = {
    id: 'ext-fir-2024',
    number: '2024-NRW-BRAND-772-119-221',
    delict: 'Schwere Brandstiftung',
    delictCode: 'BRND',
    delictIcon: 'local_fire_department',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'KHK Richter',
    station: 'KK 13 (Brand)',
    priority: 'Hoch',
    lastUpdate: 'Heute, 04:00',
    location: {
        street: 'Industriegebiet Süd',
        zip: '40599',
        city: 'Düsseldorf'
    },
    description: 'Brand in Lagerhalle. Brandbeschleuniger gefunden. Zeugen sahen PKW wegfahren.',
    eventDateFrom: '2024-04-16T01:15',
    people: [
        { id: 'fp1', firstName: 'Klaus', lastName: 'Inhaber', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Vernommen', description: 'Eigentümer der Halle. Versicherungsschaden ca. 500.000 EUR.', collectionMethod: 'offen' },
        { id: 'fp2', firstName: 'Ali', lastName: 'Zeuge', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Vernommen', description: 'LKW-Fahrer, der im LKW schlief. Sah dunklen Kombi flüchten.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'fi1', name: 'Benzinkanister (Rest)', type: 'Behälter', category: 'Tatmittel', categoryShort: 'T', categoryColor: 'yellow', description: 'Verschmolzener Kunststoffkanister im Brandherd.', status: 'Sichergestellt' }
    ],
    evidence: [
        { id: 'fev1', number: 'ASS-BRAND-01', name: 'Brandschutt', description: 'Probe aus Brandnest.', storageLocation: 'LKA Labor', securedAt: '2024-04-16 02:30', securedBy: 'KHK Richter', status: 'Untersuchung' }
    ],
    locations: [], traces: [], documents: [], seizures: [], connections: [], events: []
};
