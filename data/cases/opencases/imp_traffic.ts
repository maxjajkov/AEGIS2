
import { OpenCase } from '../../../types';

export const impTraffic: OpenCase = {
    id: 'imp-004',
    source: 'ELS',
    sourceIcon: 'dns',
    sourceLabel: 'Einsatzleitstelle',
    sourceRef: 'E-20240413-2201',
    receivedAt: 'Gestern, 23:45',
    delict: 'Sachbeschädigung an KFZ',
    priority: 'Hoch',
    locationString: 'Königsallee 1, 40212 Düsseldorf',
    origin: 'Leitstelle Düsseldorf',
    description: 'Täter vor Ort nicht angetroffen. Halter informiert. Vorgang zur Ermittlung angelegt. Spiegel abgetreten.',
    status: 'Importiert',
    data: {
        items: [
            { id: 'imp-i2', name: 'Porsche 911', type: 'PKW', category: 'Fahrzeug', categoryShort: 'F', categoryColor: 'blue', description: 'Silber, linker Außenspiegel abgetreten.', status: 'Beschädigt' }
        ],
        locations: [
            { id: 'imp-l3', name: 'Parkplatz Kö', captureMode: 'address', street: 'Königsallee', houseNumber: '1', zip: '40212', city: 'Düsseldorf' }
        ]
    }
};
