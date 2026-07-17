
import { Case } from '../../types';

export const caseFraud: Case = {
    id: 'demo-fraud-2024',
    number: '2024-NRW-BETR-882-991-002',
    delict: 'Warenkreditbetrug (Internet)',
    delictCode: 'BTOH',
    delictIcon: 'shopping_cart',
    status: 'Offen',
    statusColor: 'gray',
    agent: 'PHK Müller',
    station: 'Dienststelle 12 (Innenstadt)',
    priority: 'Normal',
    lastUpdate: 'Gestern, 14:30',
    location: { street: 'Internet / eBay Kleinanzeigen', zip: '-', city: 'Online' },
    description: 'Geschädigter kaufte ein MacBook Pro über eBay Kleinanzeigen. Überweisung von 1.200 EUR an Bankkonto DE82... Ware wurde nie versendet. Verkäuferkonto mittlerweile gelöscht.',
    eventDateFrom: '2024-04-10T10:00',
    people: [
        { id: 'fp1', firstName: 'Sabine', lastName: 'Werner', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Vernehmung geplant', birthDate: '1980-09-15', address: 'Nordstraße 55, 40477 Düsseldorf', contact: 's.werner@email.de', collectionMethod: 'offen' },
        { id: 'fp2', firstName: 'Unbekannt', lastName: 'Unbekannt', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Ermittlung', description: 'Nutzername "MacBookVerkäufer24".', collectionMethod: 'teilverdeckt' }
    ],
    items: [
        { id: 'fi1', name: 'MacBook Pro M2', type: 'Laptop', category: 'Sonstiges', categoryShort: 'S', categoryColor: 'gray', description: 'Die gehandelte Ware. Seriennummer unbekannt.', status: 'Nicht vorhanden' }
    ],
    institutions: [
        { id: 'finst1', name: 'N26 Bank', type: 'Firma', role: 'Bank des Täters', description: 'Konto DE82 1001 1001 0000 0000 00' },
        { id: 'finst2', name: 'eBay Kleinanzeigen', type: 'Firma', role: 'Plattform', description: 'Anzeige-ID: 29910022' }
    ],
    connections: [
        { id: 'fc1', fromId: 'fp2', toId: 'finst1', type: 'Kontoinhaber' },
        { id: 'fc2', fromId: 'fp2', toId: 'finst2', type: 'Account-Inhaber' }
    ],
    events: [], locations: [], evidence: [], traces: [], documents: [], seizures: []
};
