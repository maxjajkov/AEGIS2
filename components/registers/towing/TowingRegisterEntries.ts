
export interface TowingEntry {
    id: string; // Sequential ID like ABS-2024-001
    caseId?: string;
    caseNumber?: string;
    plate: string;
    vehicleModel: string;
    subjectName: string;
    subjectRole: string;
    officerSite: string;
    officerStation: string;
    isSovereign: boolean;
    date: string;
    time: string;
    location: string;
    company: string;
    reason: string;
    status: 'Verwahrt' | 'Abgeholt' | 'Sichergestellt';
    timestamp: number; // Unix timestamp for 1-hour rule
}

export const INITIAL_TOWING_ENTRIES: TowingEntry[] = [
    { 
        id: 'ABS-2024-002', 
        caseNumber: '2024-NRW-DE-1234-567-001', 
        date: '15.04.2024', 
        time: '09:30', 
        location: 'Hauptstraße 45', 
        plate: 'D-XY 123', 
        vehicleModel: 'VW Golf, schwarz', 
        subjectName: 'Mustermann, Max',
        subjectRole: 'Halter',
        officerSite: 'POM Schmidt',
        officerStation: 'PHK Müller',
        isSovereign: true,
        reason: 'Parkverstoß (Feuerwehrzufahrt)', 
        company: 'Abschleppdienst Müller', 
        status: 'Verwahrt',
        timestamp: Date.now() - 7200000 // 2 hours ago (Read-Only)
    },
    { 
        id: 'ABS-2024-001', 
        caseNumber: '2024-NRW-DE-1234-567-003',
        date: '14.04.2024', 
        time: '23:15', 
        location: 'A46, km 22.5', 
        plate: 'K-AB 999', 
        vehicleModel: 'BMW 3er, silber', 
        subjectName: 'Schmidt, Kevin',
        subjectRole: 'Fahrer',
        officerSite: 'PK Weber',
        officerStation: 'PHK Müller',
        isSovereign: false,
        reason: 'Verkehrsunfall / Nicht fahrbereit', 
        company: 'ADAC Partner', 
        status: 'Abgeholt',
        timestamp: Date.now() - 86400000 // 1 day ago (Read-Only)
    }
];
