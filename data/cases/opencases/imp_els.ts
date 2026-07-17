
import { OpenCase } from '../../../types';
import { DELICT_CATALOG } from '../../delictCatalog';

const delict = DELICT_CATALOG.find(e => e.code === 'KV')!;

export const impELS: OpenCase = {
    id: 'imp-001',
    source: 'ELS',
    sourceIcon: 'dns',
    sourceLabel: 'Einsatzleitstelle',
    sourceRef: 'E-20240414-0422',
    receivedAt: 'Vor 15 Min',
    delict: delict.name,
    priority: 'Sofort',
    locationString: 'Münsterstraße 44, 40477 Düsseldorf',
    origin: 'Leitstelle Düsseldorf',
    description: 'Einsatz abgeschlossen. Täter verwiesen. Strafanzeige vor Ort aufgenommen (mobil).',
    status: 'Importiert',
    data: {
        people: [
            { id: 'imp-p1', firstName: 'Monika', lastName: 'S.', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Verletzt', address: 'Münsterstraße 44', collectionMethod: 'offen' },
            { id: 'imp-p2', firstName: 'Torsten', lastName: 'S.', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Wohnungsverweis', address: 'Münsterstraße 44', description: 'Aggressiv, 1.2 Promille.', collectionMethod: 'offen' }
        ],
        locations: [
            { id: 'imp-l1', name: 'Wohnung Familie S.', captureMode: 'address', street: 'Münsterstraße', houseNumber: '44', zip: '40477', city: 'Düsseldorf' }
        ],
        events: [
            { id: 'imp-e1', type: 'Maßnahme', title: 'Wohnungsverweisung', date: '2024-04-14', time: '22:15', location: 'Vor Ort', description: 'Rückkehrverbot für 10 Tage ausgesprochen.' }
        ]
    }
};
