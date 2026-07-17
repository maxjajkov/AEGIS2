
import { OpenCase } from '../../../types';
import { DELICT_CATALOG } from '../../delictCatalog';

const delict = DELICT_CATALOG.find(e => e.code === 'LADI')!;

export const impOWI: OpenCase = {
    id: 'imp-002',
    source: 'OWI',
    sourceIcon: 'public',
    sourceLabel: 'Online-Wache',
    sourceRef: 'OW-NRW-992834',
    receivedAt: 'Vor 2 Std',
    delict: delict.name,
    priority: 'Normal',
    locationString: 'Hauptbahnhof, 40210 Düsseldorf',
    origin: 'Bürgermeldung',
    description: 'Fahrrad aus Fahrradständer entwendet. Geschädigter hat Anzeige online erstattet.',
    status: 'Neu',
    data: {
        people: [
            { id: 'imp-p3', firstName: 'Lara', lastName: 'Kraft', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Anzeigeerstatter', contact: 'lara.k@web.de', collectionMethod: 'offen' }
        ],
        items: [
            { id: 'imp-i1', name: 'Damenrad Gazelle', type: 'Fahrrad', category: 'Diebesgut', categoryShort: 'D', categoryColor: 'gray', serialNumber: 'GAZ-99283-11', description: 'Schwarz, Korb hinten.', status: 'Gestohlen' }
        ],
        locations: [
            { id: 'imp-l2', name: 'Fahrradständer Hbf', captureMode: 'address', street: 'Konrad-Adenauer-Platz', zip: '40210', city: 'Düsseldorf' }
        ]
    }
};
