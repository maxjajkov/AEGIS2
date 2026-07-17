
import { Case } from '../../types';

export const caseExtRobbery: Case = {
    id: 'ext-rob-2024',
    number: '2024-NRW-RAUB-112-998-771',
    delict: 'Raub auf Straße',
    delictCode: 'RAUB',
    delictIcon: 'local_police',
    status: 'Offen',
    statusColor: 'gray',
    agent: 'KA Fischer',
    station: 'PW Mitte',
    priority: 'Normal',
    lastUpdate: 'Gestern, 23:00',
    location: {
        street: 'Hofgarten',
        zip: '40479',
        city: 'Düsseldorf'
    },
    description: 'Geschädigter wurde unter Vorhalt eines Messers zur Herausgabe des Handys gezwungen. Täterbeschreibung liegt vor.',
    eventDateFrom: '2024-04-15T22:30',
    people: [
        { id: 'rp1', firstName: 'Tim', lastName: 'Student', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Leicht verletzt', description: 'Schnittwunde an Hand (Abwehr).', collectionMethod: 'offen' },
        { id: 'rp2', firstName: 'Unbekannt', lastName: 'Unbekannt', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Flüchtig', description: 'Männlich, ca. 20 Jahre, Akzent, North-Face Jacke.', collectionMethod: 'teilverdeckt' }
    ],
    items: [
        { id: 'ri1', name: 'Samsung Galaxy S23', type: 'Smartphone', category: 'Diebesgut', categoryShort: 'D', categoryColor: 'gray', description: 'Schwarz, Hülle mit Sticker.', status: 'Geraubt' },
        { id: 'ri2', name: 'Klappmesser', type: 'Waffe', category: 'Tatmittel', categoryShort: 'T', categoryColor: 'yellow', description: 'Täterwaffe (Beschreibung durch Opfer).', status: 'Beim Täter' }
    ],
    locations: [
        { id: 'rl1', name: 'Tatort Parkbank', captureMode: 'address', street: 'Hofgarten', zip: '40479', city: 'Düsseldorf', description: 'Bereich Opernhaus.' }
    ],
    events: [], evidence: [], traces: [], documents: [], seizures: [], connections: []
};
