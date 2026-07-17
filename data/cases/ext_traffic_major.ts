
import { Case } from '../../types';

export const caseExtTrafficMajor: Case = {
    id: 'ext-vu-2024',
    number: '2024-NRW-VU-110-332-991',
    delict: 'VU mit Personenschaden (Verkehrstod)',
    delictCode: 'VUPS',
    delictIcon: 'no_crash',
    status: 'Abgeschlossen',
    statusColor: 'green',
    agent: 'PHK Schulz',
    station: 'VDI 1 (Unfallaufnahme)',
    priority: 'Hoch',
    priorityIcon: 'priority_high',
    lastUpdate: 'Gestern, 18:00',
    location: {
        street: 'Bundesstraße 8',
        zip: '40489',
        city: 'Düsseldorf-Kalkum'
    },
    description: 'Frontalzusammenstoß zweier PKW. Ein Beteiligter verstorben. VU-Aufnahmeteam war vor Ort. Gutachter beauftragt.',
    eventDateFrom: '2024-04-15T16:30',
    people: [
        { id: 'vp1', firstName: 'Herbert', lastName: 'F.', role: 'Geschädigter', roleShort: 'G', roleColor: 'blue', status: 'Verstorben', birthDate: '1955-03-10', description: 'Fahrer PKW 02. Noch an der Unfallstelle verstorben.', collectionMethod: 'offen' },
        { id: 'vp2', firstName: 'Kevin', lastName: 'R.', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Schwerverletzt', birthDate: '2001-11-20', description: 'Fahrer PKW 01. Geriet in den Gegenverkehr. Verdacht auf Handynutzung.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'vi1', name: 'VW Golf GTI', type: 'PKW', category: 'Fahrzeug', categoryShort: 'F', categoryColor: 'blue', serialNumber: 'D-KR 2001', description: 'Fahrzeug des Verursachers. Totalschaden. Sichergestellt für Gutachter.', status: 'Sichergestellt' },
        { id: 'vi2', name: 'Opel Corsa', type: 'PKW', category: 'Fahrzeug', categoryShort: 'F', categoryColor: 'blue', serialNumber: 'D-HF 1955', description: 'Fahrzeug des Geschädigten. Totalschaden.', status: 'Sichergestellt' },
        { id: 'vi3', name: 'Smartphone iPhone 14', type: 'Mobiltelefon', category: 'Tatmittel', categoryShort: 'T', categoryColor: 'yellow', description: 'Handy des Verursachers. Zur Auswertung beschlagnahmt (Ablenkung?).', status: 'Sichergestellt' }
    ],
    locations: [
        { id: 'vl1', name: 'Unfallstelle B8', captureMode: 'network', roadType: 'B', roadNumber: '8', kilometer: '12,5', description: 'Kurvenbereich, unübersichtlich.' }
    ],
    events: [], evidence: [], traces: [], documents: [], seizures: [], connections: []
};
