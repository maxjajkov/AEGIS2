
import { Case } from '../../types';

export const caseExtFraudSeries: Case = {
    id: 'ext-fraud-series-2024',
    number: '2024-NRW-BETR-551-229-112',
    delict: 'Bandbsmäßige Betrugsserie (Schockanrufe)',
    delictCode: 'BAND',
    delictIcon: 'groups',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'KHK Klein',
    station: 'LKA NRW (EG Senior)',
    priority: 'Hoch',
    priorityIcon: 'priority_high',
    lastUpdate: 'Heute, 10:00',
    location: {
        street: 'Stadtgebiet',
        zip: '40000',
        city: 'Düsseldorf'
    },
    description: 'Mehrere Anzeigen im Stadtgebiet. Anrufer geben sich als Polizeibeamte aus. Ein Abholer wurde in Oberkassel festgenommen.',
    eventDateFrom: '2024-04-14T08:00',
    people: [
        { id: 'fp1', firstName: 'Erna', lastName: 'Seniorin', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Vernommen', birthDate: '1938-02-01', description: 'Hat 20.000 EUR übergeben.', collectionMethod: 'offen' },
        { id: 'fp2', firstName: 'Marek', lastName: 'Läufer', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Festgenommen', description: 'Abholer. Wurde bei Übergabe observiert und gefasst.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'fi1', name: 'Bargeldumschlag', type: 'Geld', category: 'Diebesgut', categoryShort: 'D', categoryColor: 'gray', description: '20.000 EUR in bar.', status: 'Sichergestellt' },
        { id: 'fi2', name: 'Burner-Phone', type: 'Handy', category: 'Tatmittel', categoryShort: 'T', categoryColor: 'yellow', description: 'Handy des Abholers zur Kommunikation mit Hintermännern.', status: 'Sichergestellt' }
    ],
    locations: [], events: [], evidence: [], traces: [], documents: [], seizures: [], connections: []
};
