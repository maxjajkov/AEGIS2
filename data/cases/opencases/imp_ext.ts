
import { OpenCase } from '../../../types';

export const impEXT: OpenCase = {
    id: 'imp-003',
    source: 'EXT',
    sourceIcon: 'account_balance',
    sourceLabel: 'Vorgangsabgabe',
    sourceRef: 'ST-2024-12345-K',
    receivedAt: 'Heute, 08:00',
    delict: 'Betrug (Warenkredit)',
    priority: 'Normal',
    locationString: 'Wohnort Beschuldigter: Düsseldorf',
    origin: 'PP Köln / KK 23',
    description: 'Abgabe gem. Tatortprinzip. Beschuldigter wohnt im hiesigen Zuständigkeitsbereich. Akte elektronisch anbei.',
    status: 'Übermittelt',
    data: {
        people: [
            { id: 'imp-p4', firstName: 'Mehmet', lastName: 'K.', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Verdächtig', address: 'Ellerstraße 10, Düsseldorf', collectionMethod: 'offen' }
        ],
        items: [],
        events: [
            { id: 'imp-e2', type: 'Straftat', title: 'Bestellung Zalando', date: '2024-03-01', time: '14:00', description: 'Warenwert 450 EUR. Nicht bezahlt.' }
        ]
    }
};
