
import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';

// --- Types ---
type AccidentCategory = '1' | '2' | '3' | '4' | '5';
type RoadCondition = 'DRY' | 'WET' | 'ICE' | 'SNOW';
type LightCondition = 'DAY' | 'TWILIGHT' | 'NIGHT';

interface FilterState {
    dateFrom: string;
    dateTo: string;
    categories: AccidentCategory[];
    participants: {
        car: boolean;
        truck: boolean;
        bike: boolean;
        pedestrian: boolean;
        krad: boolean;
    };
    road: RoadCondition[];
    light: LightCondition[];
    showHotspots: boolean;
}

interface AccidentData {
    id: string;
    lat: number;
    lng: number;
    cat: AccidentCategory;
    date: string;
    time: string;
    type: string;
    road: RoadCondition;
    light: LightCondition;
    participants: string[];
    details: string;
}

// --- MOCK DATA GENERATOR ---
const generateAccidents = (count: number, centerLat: number, centerLng: number): AccidentData[] => {
    const accidents: AccidentData[] = [];
    const types = ['Einbiegen/Kreuzen', 'Auffahrunfall', 'Abkommen von Fahrbahn', 'Überschreiten', 'Ruhender Verkehr'];
    
    for (let i = 0; i < count; i++) {
        // Random scatter around center (approx 5-10km radius)
        const lat = centerLat + (Math.random() - 0.5) * 0.08;
        const lng = centerLng + (Math.random() - 0.5) * 0.12;
        
        // Random Category with weight on minor accidents
        const randCat = Math.random();
        let cat: AccidentCategory = '5';
        if (randCat > 0.98) cat = '1';      // 2% Fatal
        else if (randCat > 0.9) cat = '2';  // 8% Severe
        else if (randCat > 0.7) cat = '3';  // 20% Minor
        else if (randCat > 0.5) cat = '4';  // 20% Major Property

        const participants = [];
        if (Math.random() > 0.3) participants.push('PKW');
        if (Math.random() > 0.8) participants.push('LKW');
        if (Math.random() > 0.8) participants.push('RAD');
        if (Math.random() > 0.9) participants.push('FUSS');
        if (participants.length === 0) participants.push('PKW');

        accidents.push({
            id: `acc-${i}`,
            lat, lng, cat,
            date: '2023-11-' + Math.ceil(Math.random() * 28),
            time: `${Math.floor(Math.random()*24).toString().padStart(2,'0')}:${Math.floor(Math.random()*60).toString().padStart(2,'0')}`,
            type: types[Math.floor(Math.random() * types.length)],
            road: Math.random() > 0.8 ? 'WET' : 'DRY',
            light: Math.random() > 0.7 ? 'NIGHT' : 'DAY',
            participants,
            details: 'Unfallaufnahme durch Streife.'
        });
    }
    return accidents;
};

// Düsseldorf Center
const CENTER_LAT = 51.2277;
const CENTER_LNG = 6.7735;
const MOCK_DATA = generateAccidents(250, CENTER_LAT, CENTER_LNG);
// Add specific Hotspots
const HOTSPOTS = [
    { lat: 51.2254, lng: 6.7820, r: 300, label: 'Kö-Bogen' },
    { lat: 51.2190, lng: 6.7930, r: 450, label: 'Hauptbahnhof' }
];

export const GeopolisV: React.FC = () => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markersLayer = useRef<L.LayerGroup | null>(null);
    const hotspotsLayer = useRef<L.LayerGroup | null>(null);

    // Filter State
    const [filters, setFilters] = useState<FilterState>({
        dateFrom: '2023-01-01',
        dateTo: '2023-12-31',
        categories: ['1', '2', '3', '4', '5'],
        participants: { car: true, truck: true, bike: true, pedestrian: true, krad: true },
        road: ['DRY', 'WET', 'ICE', 'SNOW'],
        light: ['DAY', 'TWILIGHT', 'NIGHT'],
        showHotspots: true
    });

    const [filteredCount, setFilteredCount] = useState(0);

    // Initialize Map
    useEffect(() => {
        if (!mapRef.current || mapInstance.current) return;

        // Create Map
        const map = L.map(mapRef.current, {
            center: [CENTER_LAT, CENTER_LNG],
            zoom: 13,
            zoomControl: false,
            attributionControl: false
        });

        // Add Tile Layer - USING LIGHT THEME (Positron)
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19,
            subdomains: 'abcd',
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        }).addTo(map);

        // Add Zoom Control at bottom right
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        // Create Layer Groups
        markersLayer.current = L.layerGroup().addTo(map);
        hotspotsLayer.current = L.layerGroup().addTo(map);

        mapInstance.current = map;

        return () => {
            map.remove();
            mapInstance.current = null;
        };
    }, []);

    // Update Markers when Filters Change
    useEffect(() => {
        if (!mapInstance.current || !markersLayer.current || !hotspotsLayer.current) return;

        markersLayer.current.clearLayers();
        hotspotsLayer.current.clearLayers();

        let count = 0;

        // 1. Filter Data
        const visibleData = MOCK_DATA.filter(acc => {
            if (!filters.categories.includes(acc.cat)) return false;
            if (!filters.road.includes(acc.road)) return false;
            // Simple Participant Check (OR logic)
            let partMatch = false;
            if (filters.participants.car && acc.participants.includes('PKW')) partMatch = true;
            if (filters.participants.truck && acc.participants.includes('LKW')) partMatch = true;
            if (filters.participants.bike && acc.participants.includes('RAD')) partMatch = true;
            if (filters.participants.pedestrian && acc.participants.includes('FUSS')) partMatch = true;
            if (!partMatch) return false;

            return true;
        });

        setFilteredCount(visibleData.length);

        // 2. Add Accident Markers
        visibleData.forEach(acc => {
            const color = getCategoryColor(acc.cat);
            const radius = acc.cat === '1' ? 8 : acc.cat === '2' ? 6 : 4;
            
            const marker = L.circleMarker([acc.lat, acc.lng], {
                radius: radius,
                fillColor: color,
                color: '#fff',
                weight: 1, // White border for contrast
                opacity: 1,
                fillOpacity: 0.9
            });

            marker.bindPopup(`
                <div style="font-family: 'Public Sans', sans-serif; font-size: 13px; min-width: 180px; color: #1e293b;">
                    <div style="background: ${color}; color: #fff; padding: 6px 10px; font-weight: bold; border-radius: 4px 4px 0 0; text-transform: uppercase; font-size: 11px;">
                        Kategorie ${acc.cat}
                    </div>
                    <div style="padding: 10px; background: #fff; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 4px 4px;">
                        <div style="font-weight: 700; margin-bottom: 4px; color: #0f172a;">${acc.type}</div>
                        <div style="color: #64748b; font-size: 11px; margin-bottom: 8px;">${acc.date}, ${acc.time} Uhr</div>
                        <div style="margin-top: 6px; font-size: 12px;"><span style="font-weight: 600;">Beteiligt:</span> ${acc.participants.join(', ')}</div>
                        <div style="font-size: 11px; margin-top: 4px; color: #475569;">Fahrbahn: ${acc.road === 'DRY' ? 'Trocken' : 'Nass'}</div>
                    </div>
                </div>
            `, { closeButton: false });

            marker.addTo(markersLayer.current!);
            count++;
        });

        // 3. Add Hotspots (UHS) if enabled
        if (filters.showHotspots) {
            HOTSPOTS.forEach(hs => {
                const circle = L.circle([hs.lat, hs.lng], {
                    color: '#ef4444',
                    fillColor: '#ef4444',
                    fillOpacity: 0.15,
                    radius: hs.r,
                    weight: 2,
                    dashArray: '5, 5'
                }).addTo(hotspotsLayer.current!);
                
                circle.bindTooltip(`<b>UHS: ${hs.label}</b>`, { 
                    permanent: true, 
                    direction: 'center', 
                    className: 'bg-transparent border-none text-red-600 font-bold shadow-none text-xs drop-shadow-md' 
                });
            });
        }

    }, [filters]);

    const getCategoryColor = (cat: AccidentCategory) => {
        switch(cat) {
            case '1': return '#0f172a'; // Slate-900 (Fatal)
            case '2': return '#dc2626'; // Red-600 (Severe)
            case '3': return '#f59e0b'; // Amber-500 (Minor)
            case '4': return '#3b82f6'; // Blue-500 (Major Prop)
            default: return '#94a3b8';  // Gray-400 (Minor Prop)
        }
    };

    const toggleCat = (cat: AccidentCategory) => {
        setFilters(prev => ({
            ...prev,
            categories: prev.categories.includes(cat) 
                ? prev.categories.filter(c => c !== cat)
                : [...prev.categories, cat]
        }));
    };

    return (
        <div className="flex h-full w-full bg-gray-50 text-gray-900 relative font-sans">
            
            {/* MAP CONTAINER */}
            <div ref={mapRef} className="absolute inset-0 z-0 bg-gray-200" />

            {/* FLOATING PARAMETER PANEL (Left) - LIGHT THEME */}
            <div className="absolute top-4 left-4 z-[400] w-80 bg-white/95 backdrop-blur-md border border-gray-200 rounded-xl shadow-2xl flex flex-col max-h-[calc(100%-2rem)] animate-in slide-in-from-left-4 duration-300">
                
                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/80 rounded-t-xl">
                    <div className="flex items-center gap-3">
                        <div className="size-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20">
                            <span className="material-symbols-outlined text-white text-lg">tune</span>
                        </div>
                        <div>
                            <h2 className="text-sm font-black text-gray-900 uppercase tracking-wide leading-none">Lagebild</h2>
                            <p className="text-[10px] text-gray-500 mt-1 font-medium">Unfallanalyse & Parameter</p>
                        </div>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
                    
                    {/* 1. Category Filter */}
                    <div className="space-y-3">
                        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">category</span> Unfallkategorie
                        </h3>
                        <div className="space-y-1.5">
                            <button onClick={() => toggleCat('1')} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${filters.categories.includes('1') ? 'bg-gray-50 border-gray-300 shadow-sm' : 'bg-transparent border-transparent hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-2"><div className="size-3 rounded-full bg-slate-900 border border-slate-700"></div><span className="text-xs font-bold text-gray-700">1 - Getötete</span></div>
                                {filters.categories.includes('1') && <span className="material-symbols-outlined text-sm text-blue-600">check</span>}
                            </button>
                            <button onClick={() => toggleCat('2')} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${filters.categories.includes('2') ? 'bg-red-50 border-red-200 shadow-sm' : 'bg-transparent border-transparent hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-2"><div className="size-3 rounded-full bg-red-600"></div><span className="text-xs font-bold text-gray-700">2 - Schwerverletzte</span></div>
                                {filters.categories.includes('2') && <span className="material-symbols-outlined text-sm text-blue-600">check</span>}
                            </button>
                            <button onClick={() => toggleCat('3')} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${filters.categories.includes('3') ? 'bg-amber-50 border-amber-200 shadow-sm' : 'bg-transparent border-transparent hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-2"><div className="size-3 rounded-full bg-amber-500"></div><span className="text-xs font-bold text-gray-700">3 - Leichtverletzte</span></div>
                                {filters.categories.includes('3') && <span className="material-symbols-outlined text-sm text-blue-600">check</span>}
                            </button>
                            <button onClick={() => toggleCat('4')} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${filters.categories.includes('4') ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-transparent border-transparent hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-2"><div className="size-3 rounded-full bg-blue-500"></div><span className="text-xs font-bold text-gray-700">4 - Sachschaden (S)</span></div>
                                {filters.categories.includes('4') && <span className="material-symbols-outlined text-sm text-blue-600">check</span>}
                            </button>
                            <button onClick={() => toggleCat('5')} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${filters.categories.includes('5') ? 'bg-gray-100 border-gray-300 shadow-sm' : 'bg-transparent border-transparent hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-2"><div className="size-3 rounded-full bg-gray-400"></div><span className="text-xs font-bold text-gray-700">5 - Sachschaden (L)</span></div>
                                {filters.categories.includes('5') && <span className="material-symbols-outlined text-sm text-blue-600">check</span>}
                            </button>
                        </div>
                    </div>

                    <div className="h-px bg-gray-100 w-full"></div>

                    {/* 2. Participants */}
                    <div className="space-y-3">
                        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">group</span> Beteiligung
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                            {([
                                { k: 'car', l: 'PKW', i: 'directions_car' },
                                { k: 'truck', l: 'LKW', i: 'local_shipping' },
                                { k: 'bike', l: 'Rad', i: 'pedal_bike' },
                                { k: 'pedestrian', l: 'Fuß', i: 'directions_walk' }
                            ] as const).map(p => (
                                <button 
                                    key={p.k}
                                    onClick={() => setFilters(prev => ({ ...prev, participants: { ...prev.participants, [p.k]: !prev.participants[p.k] } }))}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-bold transition-all shadow-sm ${
                                        filters.participants[p.k] 
                                        ? 'bg-blue-50 border-blue-200 text-blue-700' 
                                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-sm">{p.i}</span> {p.l}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="h-px bg-gray-100 w-full"></div>

                    {/* 3. Conditions */}
                    <div className="space-y-3">
                         <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">weather_mix</span> Umstände
                        </h3>
                        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                            {['DRY', 'WET', 'ICE'].map(c => (
                                <button 
                                    key={c}
                                    onClick={() => setFilters(prev => ({ ...prev, road: prev.road.includes(c as any) ? prev.road.filter(x => x !== c) : [...prev.road, c as any] }))}
                                    className={`flex-1 py-1.5 text-[10px] font-bold rounded transition-all ${filters.road.includes(c as any) ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {c === 'DRY' ? 'Trocken' : c === 'WET' ? 'Nass' : 'Eis'}
                                </button>
                            ))}
                        </div>
                    </div>

                     <div className="h-px bg-gray-100 w-full"></div>

                     {/* 4. Special Layers */}
                     <div className="space-y-3">
                        <label className="flex items-center justify-between p-3 bg-red-50/50 rounded-lg cursor-pointer border border-red-100 hover:border-red-200 transition-all">
                            <span className="text-xs font-bold flex items-center gap-2 text-gray-700">
                                <span className="material-symbols-outlined text-red-500">crisis_alert</span>
                                Unfallhäufungsstellen (UHS)
                            </span>
                            <div className={`w-10 h-5 rounded-full relative transition-colors ${filters.showHotspots ? 'bg-red-500' : 'bg-gray-300'}`}>
                                <div className={`absolute top-1 size-3 bg-white rounded-full transition-all shadow-sm ${filters.showHotspots ? 'left-6' : 'left-1'}`}></div>
                            </div>
                            <input type="checkbox" className="hidden" checked={filters.showHotspots} onChange={e => setFilters({...filters, showHotspots: e.target.checked})} />
                        </label>
                     </div>

                </div>

                {/* Footer Stats */}
                <div className="p-4 border-t border-gray-100 bg-gray-50/50 rounded-b-xl">
                    <div className="flex justify-between items-end">
                        <div>
                            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ergebnis</span>
                            <span className="text-2xl font-black text-gray-900">{filteredCount}</span>
                            <span className="text-xs text-gray-500 ml-1">Vorfälle</span>
                        </div>
                        <button className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">print</span> PDF
                        </button>
                    </div>
                </div>
            </div>

            {/* Top Right: Time Range (Floating) - Light */}
            <div className="absolute top-4 right-4 z-[400] bg-white/90 backdrop-blur border border-gray-200 rounded-lg p-2 flex items-center gap-2 shadow-xl">
                <button className="p-2 hover:bg-gray-100 rounded text-gray-500 hover:text-gray-900"><span className="material-symbols-outlined text-lg">chevron_left</span></button>
                <div className="text-center px-2">
                    <span className="block text-[9px] font-bold text-gray-400 uppercase">Zeitraum</span>
                    <span className="text-sm font-bold text-gray-900">Gesamtjahr 2023</span>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded text-gray-500 hover:text-gray-900"><span className="material-symbols-outlined text-lg">chevron_right</span></button>
                <div className="w-px h-6 bg-gray-200 mx-1"></div>
                <button className="p-2 bg-blue-50 hover:bg-blue-100 rounded text-blue-600 border border-blue-100 transition-colors"><span className="material-symbols-outlined text-lg">calendar_month</span></button>
            </div>

            {/* Bottom Right: Legend (Floating) - Light */}
            <div className="absolute bottom-8 right-4 z-[400] bg-white/90 backdrop-blur border border-gray-200 rounded-lg p-4 shadow-xl min-w-[160px]">
                <div className="text-[9px] font-bold text-gray-400 uppercase mb-3">Legende</div>
                <div className="space-y-2">
                    <div className="flex items-center gap-2"><div className="size-2 rounded-full bg-slate-900 ring-2 ring-white shadow-sm"></div><span className="text-[10px] font-bold text-gray-700">1 - Getötet</span></div>
                    <div className="flex items-center gap-2"><div className="size-2 rounded-full bg-red-600 ring-2 ring-white shadow-sm"></div><span className="text-[10px] font-bold text-gray-700">2 - Schwer</span></div>
                    <div className="flex items-center gap-2"><div className="size-2 rounded-full bg-amber-500 ring-2 ring-white shadow-sm"></div><span className="text-[10px] font-bold text-gray-700">3 - Leicht</span></div>
                    <div className="flex items-center gap-2"><div className="size-2 rounded-full bg-blue-500 ring-2 ring-white shadow-sm"></div><span className="text-[10px] font-bold text-gray-700">4 - Sachschaden</span></div>
                    <div className="h-px bg-gray-100 my-2"></div>
                    <div className="flex items-center gap-2"><div className="size-3 rounded-full border-2 border-red-500 bg-red-500/20"></div><span className="text-[10px] font-bold text-red-600">UHS</span></div>
                </div>
            </div>

        </div>
    );
};
