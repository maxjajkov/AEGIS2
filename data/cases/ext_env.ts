
import { Case } from '../../types';

export const caseExtEnv: Case = {
    id: 'ext-env-2024',
    number: '2024-NRW-UMW-112-992-881',
    delict: 'Illegale Abfallbeseitigung',
    delictCode: 'UMWD',
    delictIcon: 'recycling',
    status: 'Offen',
    statusColor: 'gray',
    agent: 'Unverteilt',
    station: 'PW Süd',
    priority: 'Normal',
    lastUpdate: 'Vorgestern, 09:00',
    location: {
        street: 'Waldweg am See',
        zip: '40599',
        city: 'Düsseldorf-Hassels'
    },
    description: 'Ablagerung von Bauschutt und Chemiekanistern im Naturschutzgebiet. Zeugenhinweis auf weißen Transporter.',
    eventDateFrom: '2024-04-14T08:00',
    people: [
        { id: 'ep1', firstName: 'Gerda', lastName: 'Spaziergängerin', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Meldender', description: 'Hat den Haufen entdeckt.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'ei1', name: 'Kanister (Unbekannte Flüssigkeit)', type: 'Müll', category: 'Sonstiges', categoryShort: 'S', categoryColor: 'gray', description: 'Aufschrift "Ätzend". Feuerwehr informiert.', status: 'Vor Ort' }
    ],
    locations: [
        { id: 'el1', name: 'Waldparkplatz', captureMode: 'address', street: 'Am Schönenkamp', zip: '40599', city: 'Düsseldorf' }
    ],
    events: [], evidence: [], traces: [], documents: [], seizures: [], connections: []
};
