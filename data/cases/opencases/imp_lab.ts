
import { OpenCase } from '../../../types';
import { DELICT_CATALOG } from '../../delictCatalog';

const delict = DELICT_CATALOG.find(e => e.code === 'BTMG')!;

export const impLab: OpenCase = {
    id: 'imp-007',
    source: 'EXT',
    sourceIcon: 'science',
    sourceLabel: 'Forensik / LIMS',
    sourceRef: 'TOX-24-00991',
    receivedAt: 'Gerade eben',
    delict: 'Gutachten: Toxikologie',
    priority: 'Hoch',
    locationString: '-',
    origin: 'Institut für Rechtsmedizin',
    description: 'Untersuchungsergebnis der Blutprobe gem. § 81a StPO liegt vor. Positiver Nachweis von Betäubungsmitteln.',
    status: 'Übermittelt',
    data: {
        people: [
            { id: 'imp-p7-1', firstName: 'Dennis', lastName: 'R.', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Proband', collectionMethod: 'offen' }
        ],
        events: [
            { id: 'imp-e7-1', type: 'Maßnahme', title: 'Eingang Gutachten', date: '2024-04-16', time: '11:00', description: 'Befund: THC 12ng/ml (aktiv), Kokain 50ng/ml.' }
        ]
    }
};
