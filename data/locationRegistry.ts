
export interface GeoLocation {
    street: string;
    houseNumber?: string;
    minHouseNumber?: number; // Start des Bereichs (nur bei STREET)
    maxHouseNumber?: number; // Ende des Bereichs (nur bei STREET)
    zip: string;
    city: string;
    district: string;
    lat: number;
    lng: number;
    type: 'STREET' | 'POI' | 'OFFICE';
    label: string; // Name des Objekts
}

export const LOCATION_REGISTRY: GeoLocation[] = [
    // --- OBJEKTE (Hinterlegt in den Straßen) ---
    { label: 'Polizeipräsidium Düsseldorf', street: 'Jürgensplatz', houseNumber: '1', zip: '40219', city: 'Düsseldorf', district: 'Unterbilk', lat: 51.2185, lng: 6.7686, type: 'OFFICE' },
    { label: 'Wache Stadtmitte', street: 'Heinrich-Heine-Allee', houseNumber: '1', zip: '40213', city: 'Düsseldorf', district: 'Altstadt', lat: 51.2271, lng: 6.7778, type: 'OFFICE' },
    { label: 'Kö-Bogen', street: 'Königsallee', houseNumber: '2', zip: '40212', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2258, lng: 6.7816, type: 'POI' },
    { label: 'Hauptbahnhof', street: 'Konrad-Adenauer-Platz', houseNumber: '1', zip: '40210', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2198, lng: 6.7944, type: 'POI' },
    { label: 'Landtag NRW', street: 'Platz des Landtags', houseNumber: '1', zip: '40221', city: 'Düsseldorf', district: 'Hafen', lat: 51.2189, lng: 6.7645, type: 'POI' },
    { label: 'Polizeipräsidium Düsseldorf', street: 'Jürgensplatz', houseNumber: '1', zip: '40219', city: 'Düsseldorf', district: 'Unterbilk', lat: 51.2185, lng: 6.7686, type: 'OFFICE' },
    { label: 'Wache Stadtmitte', street: 'Heinrich-Heine-Allee', houseNumber: '1', zip: '40213', city: 'Düsseldorf', district: 'Altstadt', lat: 51.2271, lng: 6.7778, type: 'OFFICE' },
    { label: 'Polizeiwache Bilk', street: 'Suitbertusstraße', houseNumber: '15', zip: '40223', city: 'Düsseldorf', district: 'Bilk', lat: 51.2101, lng: 6.7812, type: 'OFFICE' },
    { label: 'Polizeiwache Oberkassel', street: 'Luegallee', houseNumber: '65', zip: '40545', city: 'Düsseldorf', district: 'Oberkassel', lat: 51.2321, lng: 6.7425, type: 'OFFICE' },
    { label: 'Polizeiwache Eller', street: 'Gumbertstraße', houseNumber: '150', zip: '40229', city: 'Düsseldorf', district: 'Eller', lat: 51.2009, lng: 6.8423, type: 'OFFICE' },
    { label: 'Polizeiwache Rath', street: 'Westfalenstraße', houseNumber: '34', zip: '40472', city: 'Düsseldorf', district: 'Rath', lat: 51.2612, lng: 6.8214, type: 'OFFICE' },
    { label: 'Feuerwache Innenstadt', street: 'Hüttenstraße', houseNumber: '68', zip: '40215', city: 'Düsseldorf', district: 'Friedrichstadt', lat: 51.2138, lng: 6.7851, type: 'OFFICE' },
    { label: 'Feuerwache Wersten', street: 'Wernerstraße', houseNumber: '25', zip: '40591', city: 'Düsseldorf', district: 'Wersten', lat: 51.1902, lng: 6.8123, type: 'OFFICE' },
    { label: 'Universitätsklinikum Düsseldorf', street: 'Moorenstraße', houseNumber: '5', zip: '40225', city: 'Düsseldorf', district: 'Bilk', lat: 51.1976, lng: 6.7819, type: 'POI' },
    { label: 'Marien Hospital Düsseldorf', street: 'Rochusstraße', houseNumber: '2', zip: '40479', city: 'Düsseldorf', district: 'Pempelfort', lat: 51.2352, lng: 6.7823, type: 'POI' },
    { label: 'Hauptbahnhof Düsseldorf', street: 'Konrad-Adenauer-Platz', houseNumber: '1', zip: '40210', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2198, lng: 6.7944, type: 'POI' },
    { label: 'Flughafen Düsseldorf', street: 'Flughafenstraße', houseNumber: '105', zip: '40474', city: 'Düsseldorf', district: 'Lohausen', lat: 51.2800, lng: 6.7570, type: 'POI' },
    { label: 'Landtag NRW', street: 'Platz des Landtags', houseNumber: '1', zip: '40221', city: 'Düsseldorf', district: 'Hafen', lat: 51.2189, lng: 6.7645, type: 'POI' },
    { label: 'MedienHafen', street: 'Speditionstraße', houseNumber: '15', zip: '40221', city: 'Düsseldorf', district: 'Hafen', lat: 51.2167, lng: 6.7548, type: 'POI' },
    { label: 'ISS Dome', street: 'Theodorstraße', houseNumber: '281', zip: '40472', city: 'Düsseldorf', district: 'Rath', lat: 51.2764, lng: 6.8197, type: 'POI' },

    // --- STRASSEN-STAMM (Normaler Bereich) ---
    { label: '', street: 'Bolkerstraße', minHouseNumber: 1, maxHouseNumber: 60, zip: '40213', city: 'Düsseldorf', district: 'Altstadt', lat: 51.2263, lng: 6.7751, type: 'STREET' },
    { label: '', street: 'Königsallee', minHouseNumber: 1, maxHouseNumber: 106, zip: '40212', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2227, lng: 6.7791, type: 'STREET' },
    { label: '', street: 'Immermannstraße', minHouseNumber: 1, maxHouseNumber: 80, zip: '40210', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2241, lng: 6.7885, type: 'STREET' },
    { label: '', street: 'Berliner Allee', minHouseNumber: 1, maxHouseNumber: 120, zip: '40212', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2210, lng: 6.7825, type: 'STREET' },
    { label: '', street: 'Graf-Adolf-Straße', minHouseNumber: 1, maxHouseNumber: 150, zip: '40210', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2195, lng: 6.7844, type: 'STREET' },
    { label: '', street: 'Kaiserswerther Straße', minHouseNumber: 1, maxHouseNumber: 450, zip: '40476', city: 'Düsseldorf', district: 'Pempelfort', lat: 51.2425, lng: 6.7744, type: 'STREET' },
    { label: '', street: 'Ackerstraße', minHouseNumber: 1, maxHouseNumber: 220, zip: '40233', city: 'Düsseldorf', district: 'Flingern', lat: 51.2295, lng: 6.8044, type: 'STREET' },
    { label: '', street: 'Rethelstraße', minHouseNumber: 1, maxHouseNumber: 180, zip: '40237', city: 'Düsseldorf', district: 'Düsseltal', lat: 51.2335, lng: 6.7994, type: 'STREET' },
    { label: '', street: 'Jürgensplatz', minHouseNumber: 1, maxHouseNumber: 10, zip: '40219', city: 'Düsseldorf', district: 'Unterbilk', lat: 51.2185, lng: 6.7686, type: 'STREET' },
    { label: '', street: 'Heinrich-Heine-Allee', minHouseNumber: 1, maxHouseNumber: 50, zip: '40213', city: 'Düsseldorf', district: 'Altstadt', lat: 51.2271, lng: 6.7778, type: 'STREET' },
    { label: '', street: 'Königsallee', minHouseNumber: 1, maxHouseNumber: 106, zip: '40212', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2227, lng: 6.7791, type: 'STREET' },
    { label: '', street: 'Schadowstraße', minHouseNumber: 1, maxHouseNumber: 110, zip: '40212', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2251, lng: 6.7832, type: 'STREET' },
    { label: '', street: 'Berliner Allee', minHouseNumber: 1, maxHouseNumber: 120, zip: '40212', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2210, lng: 6.7825, type: 'STREET' },
    { label: '', street: 'Graf-Adolf-Straße', minHouseNumber: 1, maxHouseNumber: 150, zip: '40210', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2195, lng: 6.7844, type: 'STREET' },
    { label: '', street: 'Immermannstraße', minHouseNumber: 1, maxHouseNumber: 80, zip: '40210', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2241, lng: 6.7885, type: 'STREET' },
    { label: '', street: 'Oststraße', minHouseNumber: 1, maxHouseNumber: 140, zip: '40210', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2219, lng: 6.7912, type: 'STREET' },
    { label: '', street: 'Worringer Straße', minHouseNumber: 1, maxHouseNumber: 160, zip: '40211', city: 'Düsseldorf', district: 'Stadtmitte', lat: 51.2291, lng: 6.7961, type: 'STREET' },
    { label: '', street: 'Nordstraße', minHouseNumber: 1, maxHouseNumber: 120, zip: '40477', city: 'Düsseldorf', district: 'Pempelfort', lat: 51.2401, lng: 6.7814, type: 'STREET' },
    { label: '', street: 'Kaiserswerther Straße', minHouseNumber: 1, maxHouseNumber: 450, zip: '40476', city: 'Düsseldorf', district: 'Pempelfort', lat: 51.2425, lng: 6.7744, type: 'STREET' },
    { label: '', street: 'Friedrichstraße', minHouseNumber: 1, maxHouseNumber: 200, zip: '40217', city: 'Düsseldorf', district: 'Unterbilk', lat: 51.2131, lng: 6.7768, type: 'STREET' },
    { label: '', street: 'Volmerswerther Straße', minHouseNumber: 1, maxHouseNumber: 300, zip: '40221', city: 'Düsseldorf', district: 'Bilk', lat: 51.2042, lng: 6.7618, type: 'STREET' },
    { label: '', street: 'Luegallee', minHouseNumber: 1, maxHouseNumber: 200, zip: '40545', city: 'Düsseldorf', district: 'Oberkassel', lat: 51.2331, lng: 6.7396, type: 'STREET' },
    { label: '', street: 'Ackerstraße', minHouseNumber: 1, maxHouseNumber: 220, zip: '40233', city: 'Düsseldorf', district: 'Flingern', lat: 51.2295, lng: 6.8044, type: 'STREET' },
    { label: '', street: 'Rethelstraße', minHouseNumber: 1, maxHouseNumber: 180, zip: '40237', city: 'Düsseldorf', district: 'Düsseltal', lat: 51.2335, lng: 6.7994, type: 'STREET' },
    { label: '', street: 'Gumbertstraße', minHouseNumber: 1, maxHouseNumber: 260, zip: '40229', city: 'Düsseldorf', district: 'Eller', lat: 51.1998, lng: 6.8421, type: 'STREET' },
    { label: '', street: 'Benrather Schlossallee', minHouseNumber: 1, maxHouseNumber: 120, zip: '40597', city: 'Düsseldorf', district: 'Benrath', lat: 51.1639, lng: 6.8722, type: 'STREET' },
    { label: '', street: 'Urdenbacher Allee', minHouseNumber: 1, maxHouseNumber: 350, zip: '40593', city: 'Düsseldorf', district: 'Urdenbach', lat: 51.1467, lng: 6.8611, type: 'STREET' },
    { label: '', street: 'Westfalenstraße', minHouseNumber: 1, maxHouseNumber: 300, zip: '40472', city: 'Düsseldorf', district: 'Rath', lat: 51.2584, lng: 6.8211, type: 'STREET' }
];

/**
 * Findet einen Ort im Register anhand des Namens oder der Adresse.
 */
export const findLocationByAddress = (address: string): GeoLocation | undefined => {
    if (!address) return undefined;
    const search = address.toLowerCase().trim();
    
    // 1. Suche nach exaktem Objekt-Label (z.B. "Polizeipräsidium")
    const labelMatch = LOCATION_REGISTRY.find(loc => loc.label && search.includes(loc.label.toLowerCase()));
    if (labelMatch) return labelMatch;

    // 2. Suche nach Straße und Hausnummer
    // Extrahiere Straße und Nummer (z.B. "Bolkerstraße 5")
    const match = search.match(/^([a-zA-ZäöüÄÖÜß.\-\s]+)\s*(\d*[a-zA-Z]?)/);
    if (match) {
        const streetPart = match[1].trim().toLowerCase();
        const numPart = match[2].trim().toLowerCase();
        
        // Suche zuerst nach Objekten an dieser Adresse
        const objectAtAddress = LOCATION_REGISTRY.find(loc => 
            loc.type !== 'STREET' && 
            loc.street.toLowerCase() === streetPart && 
            loc.houseNumber?.toLowerCase() === numPart
        );
        if (objectAtAddress) return objectAtAddress;

        // Sonst normale Straße finden
        return LOCATION_REGISTRY.find(loc => 
            loc.type === 'STREET' && 
            loc.street.toLowerCase() === streetPart
        );
    }

    return undefined;
};
