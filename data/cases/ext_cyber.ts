
import { Case } from '../../types';

export const caseExtCyber: Case = {
    id: 'ext-cyber-2024',
    number: '2024-NRW-CYB-192-220-441',
    delict: 'Computerbetrug (CEO-Fraud)',
    delictCode: 'BTOH',
    delictIcon: 'computer',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'KOK Weber',
    station: 'KK 21 (Cybercrime)',
    priority: 'Sofort',
    priorityIcon: 'notification_important',
    lastUpdate: 'Gerade eben',
    location: {
        street: 'Media-Hafen-Straße 1',
        zip: '40221',
        city: 'Düsseldorf'
    },
    description: 'Angriff auf Firmennetzwerk der TechSolutions GmbH. Gefälschte Überweisungsanweisung der Geschäftsführung über 250.000 EUR. Finanzermittlungen laufen.',
    eventDateFrom: '2024-04-16T09:00',
    people: [
        { id: 'cp1', firstName: 'Dr. Thomas', lastName: 'W.', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Vernehmung erfolgt', description: 'CEO TechSolutions GmbH. Identität wurde missbraucht.', collectionMethod: 'offen' },
        { id: 'cp2', firstName: 'Sabine', lastName: 'Buchhalterin', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Vernehmung erfolgt', description: 'Hat die Überweisung getätigt.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'ci1', name: 'Server-Logfiles', type: 'Daten', category: 'Sonstiges', categoryShort: 'S', categoryColor: 'gray', description: 'Mail-Header und Firewall-Logs vom Tattag.', status: 'Gesichert (Digital)' }
    ],
    locations: [
        { id: 'cl1', name: 'Firmensitz TechSolutions', captureMode: 'address', street: 'Media-Hafen-Straße', houseNumber: '1', zip: '40221', city: 'Düsseldorf' },
        { id: 'cl2', name: 'Zielkonto Bank', captureMode: 'internet', url: 'IBAN: LT82 991...', description: 'Konto in Litauen.' }
    ],
    institutions: [
        { id: 'cinst1', name: 'TechSolutions GmbH', type: 'Firma', role: 'Geschädigte Jur. Person', address: 'Media-Hafen-Straße 1' }
    ],
    events: [], evidence: [], traces: [], documents: [], seizures: [], connections: []
};
