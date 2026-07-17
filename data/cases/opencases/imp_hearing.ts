
import { OpenCase } from '../../../types';
import { DELICT_CATALOG } from '../../delictCatalog';

// Nutzung des Katalogs für den zugrundeliegenden Verstoß
const delict = DELICT_CATALOG.find(e => e.code === 'VOWF')!; // Verkehrs Owi

export const impHearing: OpenCase = {
    id: 'imp-006',
    source: 'OWI',
    sourceIcon: 'forum',
    sourceLabel: 'Online-Anhörung',
    sourceRef: 'AH-77281-22',
    receivedAt: 'Heute, 10:15',
    delict: 'Rücklauf: Anhörungsbogen',
    priority: 'Normal',
    locationString: 'Online-Eingang',
    origin: 'Bürgerportal',
    description: 'Betroffener hat sich zur Sache eingelassen. Der Verstoß wird NICHT zugegeben. Ein anderer Fahrer wurde benannt.',
    status: 'Neu',
    data: {
        people: [
            { id: 'imp-p6-1', firstName: 'Klaus', lastName: 'Mustermann', role: 'Betroffener', roleShort: 'B', roleColor: 'red', status: 'Halter (Bestreitet)', address: 'Dorfstraße 5, Düsseldorf', collectionMethod: 'offen' },
            { id: 'imp-p6-2', firstName: 'Kevin', lastName: 'Mustermann', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Benannter Fahrer', address: 'Gleiche Anschrift', collectionMethod: 'offen' }
        ],
        items: [
            { id: 'imp-i6-1', name: 'VW Golf', type: 'PKW', category: 'Fahrzeug', categoryShort: 'F', categoryColor: 'blue', serialNumber: 'D-KM 2020', description: 'Tatfahrzeug', status: 'Erfasst' }
        ],
        events: [
            // Fix: Changed invalid EventType 'Anlass' to 'Allgemeines Ereignis'
            { id: 'imp-e6-1', type: 'Allgemeines Ereignis', title: 'Einlassung Betroffener', date: '2024-04-16', time: '10:10', description: 'Aussage: "Ich war im Urlaub, mein Sohn ist gefahren."' }
        ]
    }
};
