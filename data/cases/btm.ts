
import { Case } from '../../types';
import { DELICT_CATALOG } from '../delictCatalog';

const delict = DELICT_CATALOG.find(e => e.code === 'BTMG')!;

export const caseBTM: Case = {
    id: 'demo-btm-2024',
    number: '2024-NRW-BTM-112-883-044',
    delict: delict.name,
    delictCode: delict.code,
    delictIcon: delict.icon,
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'PHK Müller',
    station: 'Dienststelle 12 (Innenstadt)',
    priority: 'Normal',
    priorityIcon: 'priority_high',
    lastUpdate: 'Heute, 09:15',
    location: { street: 'Worringer Platz', zip: '40210', city: 'Düsseldorf' },
    description: 'Zivile Streife beobachtete BtM-Übergabe. Käufer und Verkäufer gestellt.',
    eventDateFrom: '2024-04-15T09:00',
    people: [
        { id: 'bp1', firstName: 'Murat', lastName: 'Yilmaz', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Vorläufig Festgenommen', birthDate: '1998-05-12', address: 'Ohne festen Wohnsitz', description: 'Führte BTM in Bauchtasche mit.', collectionMethod: 'offen' },
        { id: 'bp2', firstName: 'Kevin', lastName: 'Klein', role: 'Zeuge', roleShort: 'Z', roleColor: 'green', status: 'Entlassen', birthDate: '2004-02-01', address: 'Ackerstraße 12, 40233 Düsseldorf', description: 'Käufer. Hatte 1g Cannabis erworben.', collectionMethod: 'offen' }
    ],
    items: [
        { id: 'bi1', name: 'Cannabisblüten (Marihuana)', type: 'BTM', category: 'Diebesgut', categoryShort: 'D', categoryColor: 'gray', description: 'Ca. 50g in Druckverschlusstüten.', status: 'Sichergestellt', location: 'Asservatenstelle' },
        { id: 'bi2', name: 'Kokain (Bubbles)', type: 'BTM', category: 'Diebesgut', categoryShort: 'D', categoryColor: 'gray', description: '12 Bubbles à 0.5g, weißes Pulver.', status: 'Sichergestellt', location: 'Asservatenstelle' }
    ],
    connections: [], events: [], locations: [], institutions: [], evidence: [], traces: [], documents: [], 
    seizures: [
        { 
            id: 'sz-btm-1', 
            az: 'SIC-BTM-991', 
            date: '2024-04-15', 
            time: '09:10', 
            location: 'Worringer Platz', 
            legalBasis: '§ 94 StPO', 
            reason: 'Einziehung', 
            official: 'PHK Müller', 
            status: 'Durchgeführt', 
            judicialStatus: 'Ausstehend', // Status for "Open Measure"
            ownerId: 'bp1', 
            description: 'BTM in Bauchtasche aufgefunden (Verdacht auf Handel).' 
        }
    ]
};
