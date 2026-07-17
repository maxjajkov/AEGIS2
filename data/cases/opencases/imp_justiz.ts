
import { OpenCase } from '../../../types';

export const impJustiz: OpenCase = {
    id: 'imp-005',
    source: 'JUSTIZ',
    sourceIcon: 'gavel',
    sourceLabel: 'Staatsanwaltschaft',
    sourceRef: '120 Js 344/24',
    receivedAt: 'Gestern, 14:20',
    delict: 'Nachermittlung: Raub',
    priority: 'Hoch',
    locationString: '-',
    origin: 'StA Düsseldorf',
    description: 'Rückläufer zur Nachvernehmung des Zeugen Müller. Bitte Lichtbildvorlage durchführen.',
    status: 'Rückläufer',
    data: {
        people: [
            { id: 'imp-p5', firstName: 'Hans', lastName: 'Müller', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Vorzuladen', collectionMethod: 'offen' }
        ],
        events: [
            { id: 'imp-e3', type: 'Maßnahme', title: 'Verfügung StA', date: '2024-04-15', time: '10:00', description: 'Nachermittlung angeordnet.' }
        ]
    }
};
