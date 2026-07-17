
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

interface MiniMapProps {
    lat: number;
    lng: number;
    zoom?: number;
    label?: string;
    className?: string;
    interactive?: boolean;
}

export const MiniMap: React.FC<MiniMapProps> = ({ 
    lat, 
    lng, 
    zoom = 15, 
    label, 
    className = "",
    interactive = false
}) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    useEffect(() => {
        if (!mapRef.current) return;

        // Init Map
        const map = L.map(mapRef.current, {
            center: [lat, lng],
            zoom: zoom,
            zoomControl: interactive,
            attributionControl: false,
            dragging: interactive,
            scrollWheelZoom: interactive,
            doubleClickZoom: interactive,
            boxZoom: interactive
        });

        // Tiles (CartoDB Light for professional look)
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19
        }).addTo(map);

        // Marker
        const marker = L.marker([lat, lng]).addTo(map);
        if (label) marker.bindTooltip(label, { permanent: false, direction: 'top' });

        mapInstance.current = map;
        markerRef.current = marker;

        return () => {
            map.remove();
            mapInstance.current = null;
        };
    }, []);

    // Update position if props change
    useEffect(() => {
        if (mapInstance.current && markerRef.current) {
            const newPos = L.latLng(lat, lng);
            mapInstance.current.setView(newPos, zoom, { animate: true });
            markerRef.current.setLatLng(newPos);
            if (label) markerRef.current.setTooltipContent(label);
        }
    }, [lat, lng, zoom, label]);

    return (
        <div className={`relative overflow-hidden w-full h-full ${className}`}>
            <div ref={mapRef} className="absolute inset-0 z-0" />
            {!interactive && <div className="absolute inset-0 z-10 bg-transparent" />}
        </div>
    );
};
