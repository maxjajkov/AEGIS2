
import { MapBuilding } from '../../types';

// Re-export type so other components in this folder don't break immediately if they imported from here
export type { MapBuilding };

export const MAP_GRID_SIZE = 60; // px pro Einheit

export const INITIAL_BUILDINGS: MapBuilding[] = [
    { id: 'hq', x: 0, y: 0, h: 4, width: 1.5, depth: 1.5, type: 'POLICE', label: 'Polizeipräsidium', description: 'Zentrale Dienststelle für den Bereich Innenstadt. Sicherheitsstufe 1.', riskLevel: 'LOW' },
    { id: 'b1', x: -4, y: -5, h: 8, type: 'COMMERCIAL', label: 'Tech Tower', description: 'Bürokomplex Sektor A. Hauptsitz mehrerer IT-Firmen.', riskLevel: 'LOW' },
    { id: 'b2', x: 6, y: 7, h: 5, width: 2, depth: 1, type: 'INFRA', label: 'Kraftwerk Süd', description: 'Kritische Infrastruktur. Notstromversorgung für Bezirk 3.', riskLevel: 'HIGH' },
    { id: 'b3', x: 3, y: -7, h: 3, type: 'RESIDENTIAL', label: 'Wohnblock 44', description: 'Sozialbau, vermehrt Einsätze wegen Ruhestörung.', riskLevel: 'MEDIUM' },
    { id: 'b4', x: 8, y: 2, h: 2, width: 3, depth: 2, type: 'COMMERCIAL', label: 'Mall "Centrum"', description: 'Einkaufszentrum mit 120 Geschäften. Videoüberwachung aktiv.', riskLevel: 'MEDIUM' },
    { id: 'b5', x: -8, y: 5, h: 4, type: 'RESIDENTIAL', label: 'Hochhaus Nord', description: 'Wohngebiet mit hoher Dichte.', riskLevel: 'LOW' },
    { id: 'b6', x: 9, y: -4, h: 3, type: 'INFRA', label: 'Bahnhof', description: 'Verkehrsknotenpunkt. Brennpunkt für BTM-Delikte.', riskLevel: 'HIGH' },
    { id: 'b7', x: -2, y: 5, h: 1.5, type: 'RESIDENTIAL', label: 'Siedlung West', description: 'Einfamilienhäuser, ruhig.', riskLevel: 'LOW' },
    { id: 'b8', x: 5, y: -2, h: 9, type: 'COMMERCIAL', label: 'Finanzturm', description: 'Bankenzentrum. Eigener Werkschutz.', riskLevel: 'LOW' },
    { id: 'b9', x: -5, y: 2, h: 2.5, type: 'RESIDENTIAL', label: 'Altbauviertel', description: 'Sanierungsgebiet.', riskLevel: 'MEDIUM' },
    // Filler Buildings
    { id: 'f1', x: -6, y: -2, h: 2, type: 'RESIDENTIAL', label: 'Wohnhaus', description: 'Wohnhaus', riskLevel: 'LOW' },
    { id: 'f2', x: -7, y: -3, h: 2.5, type: 'RESIDENTIAL', label: 'Wohnhaus', description: 'Wohnhaus', riskLevel: 'LOW' },
    { id: 'f3', x: 2, y: 4, h: 3, type: 'COMMERCIAL', label: 'Büro', description: 'Bürogebäude', riskLevel: 'LOW' },
    { id: 'f4', x: 3, y: 5, h: 2, type: 'COMMERCIAL', label: 'Geschäfte', description: 'Ladenzeile', riskLevel: 'LOW' },
    { id: 'f5', x: -3, y: 8, h: 1.5, type: 'RESIDENTIAL', label: 'Haus', description: 'Einfamilienhaus', riskLevel: 'LOW' },
];
