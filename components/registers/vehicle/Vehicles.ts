
export interface LogEntry {
    id: string;
    date: string;
    timestamp: number;
    action: 'Übernahme' | 'Abgabe' | 'Tanken' | 'Wäsche' | 'Mangel' | 'Wartung';
    driver: string;
    detail: string;
    mileageSnapshot?: number;
}

export interface Defect {
    id: string;
    date: string;
    description: string;
    reportedBy: string;
    status: 'OPEN' | 'RESOLVED';
    priority: 'LOW' | 'HIGH' | 'CRITICAL';
}

export interface Vehicle {
    id: string;
    plateNumber: string;
    plateFull: string;
    name: string;
    type: string; // Model
    status: 'Einsatzbereit' | 'Unterwegs' | 'Werkstatt' | 'Sperre';
    mileage: number;
    
    // Fuel & Engine
    fuelLevel: number; // % (0-100)
    tankVolume: number; // Liters
    avgConsumption: number; // Liters per 100km
    fuelType: 'Diesel' | 'Benzin' | 'Elektro' | 'Hybrid';
    power: number; // PS
    
    // Maintenance & Tires
    tireType: 'Sommer' | 'Winter' | 'Allwetter';
    tireCondition: 'Gut' | 'OK' | 'Wechseln';
    lastInspection: string; // Date string
    nextInspection: string; // Date string or 'Überfällig'
    brakeStatus: 'Gut' | 'Verschlissen';
    
    currentDriver?: string;
    location?: string;
    isExternal?: boolean;
    since?: string; // Time of takeover string
    sinceTimestamp?: number; // For calculations
    history: LogEntry[];
    defects: Defect[];
}

export const INITIAL_VEHICLES: Vehicle[] = [
    { 
        id: '1', plateNumber: '1234', plateFull: 'NRW 4-1234', name: 'Peter 12/2', type: 'VW Passat B8', 
        status: 'Einsatzbereit', mileage: 142500, 
        fuelLevel: 85, tankVolume: 66, avgConsumption: 6.5, fuelType: 'Diesel', power: 190,
        tireType: 'Winter', tireCondition: 'Gut', lastInspection: '12.2023', nextInspection: '12.2024', brakeStatus: 'Gut',
        location: 'Hof - Carport 1', 
        history: [
            { id: 'h1-1', date: '14.04.2024, 16:30', timestamp: 0, action: 'Abgabe', driver: 'PK Hansen', detail: 'Fahrtende (+45 km). Tank: 85%.', mileageSnapshot: 142500 },
            { id: 'h1-2', date: '14.04.2024, 14:00', timestamp: 0, action: 'Übernahme', driver: 'PK Hansen', detail: 'Streifenfahrt', mileageSnapshot: 142455 },
            { id: 'h1-3', date: '13.04.2024, 22:00', timestamp: 0, action: 'Tanken', driver: 'POM Meier', detail: '55 Liter getankt. Wartung: OEL', mileageSnapshot: 142400 }
        ], 
        defects: []
    },
    { 
        id: '2', plateNumber: '5566', plateFull: 'NRW 4-5566', name: 'Peter 12/3', type: 'Ford S-Max', 
        status: 'Unterwegs', mileage: 89200, 
        fuelLevel: 60, tankVolume: 70, avgConsumption: 7.8, fuelType: 'Diesel', power: 150,
        tireType: 'Allwetter', tireCondition: 'OK', lastInspection: '01.2024', nextInspection: '01.2025', brakeStatus: 'Gut',
        currentDriver: 'PK Hansen', since: '06:15 Uhr', sinceTimestamp: Date.now() - 14400000, 
        history: [
            { id: 'h2-1', date: 'Heute, 06:15', timestamp: Date.now() - 14400000, action: 'Übernahme', driver: 'PK Hansen', detail: 'Frühdienst', mileageSnapshot: 89200 },
            { id: 'h2-2', date: 'Gestern, 20:00', timestamp: 0, action: 'Abgabe', driver: 'PHK Müller', detail: 'Fahrtende.', mileageSnapshot: 89150 }
        ], 
        defects: []
    },
    { 
        id: '3', plateNumber: '9988', plateFull: 'NRW 4-9988', name: 'Peter 12/4', type: 'Mercedes Vito', 
        status: 'Werkstatt', mileage: 210100, 
        fuelLevel: 10, tankVolume: 70, avgConsumption: 8.5, fuelType: 'Diesel', power: 163,
        tireType: 'Winter', tireCondition: 'Wechseln', lastInspection: '06.2023', nextInspection: 'Überfällig', brakeStatus: 'Verschlissen',
        location: 'Werkstatt LZA', 
        history: [
             { id: 'h3-1', date: '12.04.2024, 10:00', timestamp: 0, action: 'Mangel', driver: 'POM Meier', detail: 'Fahrzeug in Werkstatt verbracht', mileageSnapshot: 210100 },
             { id: 'h3-2', date: '12.04.2024, 09:45', timestamp: 0, action: 'Übernahme', driver: 'POM Meier', detail: 'Mit Mangel übernommen: Motorkontrollleuchte', mileageSnapshot: 210100 }
        ], 
        defects: [
            { id: 'd1', date: '12.04.2024', description: 'Motorkontrollleuchte an', reportedBy: 'POM Meier', status: 'OPEN', priority: 'CRITICAL' }
        ]
    },
    { 
        id: '4', plateNumber: '1122', plateFull: 'NRW 4-1122', name: 'Zivil 1', type: 'Audi A4', 
        status: 'Einsatzbereit', mileage: 45300, 
        fuelLevel: 92, tankVolume: 54, avgConsumption: 7.2, fuelType: 'Benzin', power: 245,
        tireType: 'Sommer', tireCondition: 'Gut', lastInspection: '06.2023', nextInspection: '06.2025', brakeStatus: 'Gut',
        location: 'Tiefgarage', 
        history: [
            { id: 'h4-1', date: '10.04.2024, 14:00', timestamp: 0, action: 'Abgabe', driver: 'KHK Lohmann', detail: 'Fahrtende.', mileageSnapshot: 45300 },
            { id: 'h4-2', date: '10.04.2024, 08:00', timestamp: 0, action: 'Übernahme', driver: 'KHK Lohmann', detail: 'Ermittlungsfahrt', mileageSnapshot: 45120 }
        ], 
        defects: []
    },
    { 
        id: '5', plateNumber: '3344', plateFull: 'NRW 4-3344', name: 'Leo 1', type: 'BMW 530d', 
        status: 'Sperre', mileage: 12000, 
        fuelLevel: 45, tankVolume: 66, avgConsumption: 6.8, fuelType: 'Diesel', power: 286,
        tireType: 'Sommer', tireCondition: 'Gut', lastInspection: '08.2023', nextInspection: '08.2025', brakeStatus: 'Gut',
        location: 'Tiefgarage', 
        history: [
             { id: 'h5-1', date: 'Heute, 07:00', timestamp: 0, action: 'Mangel', driver: 'PHK Müller', detail: 'Reifen platt. ADAC informiert.', mileageSnapshot: 12000 }
        ], 
        defects: [
            { id: 'd2', date: 'Heute', description: 'Reifen hinten rechts platt', reportedBy: 'PHK Müller', status: 'OPEN', priority: 'HIGH' }
        ]
    },
];
