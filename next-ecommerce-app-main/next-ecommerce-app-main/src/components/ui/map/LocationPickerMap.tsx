"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon issue with webpack/Next.js
const defaultIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const storeIcon = L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

interface LocationPickerMapProps {
    position: [number, number] | null;
    storePosition: [number, number];
    maxRadius: number;
    onPositionChange: (lat: number, lng: number) => void;
}

function MapClickHandler({ onPositionChange }: { onPositionChange: (lat: number, lng: number) => void }) {
    const map = useMap();

    useEffect(() => {
        const handleClick = (e: L.LeafletMouseEvent) => {
            onPositionChange(e.latlng.lat, e.latlng.lng);
        };
        map.on("click", handleClick);
        return () => {
            map.off("click", handleClick);
        };
    }, [map, onPositionChange]);

    return null;
}

function FlyToPosition({ position }: { position: [number, number] }) {
    const map = useMap();
    const prevPosition = useRef<[number, number] | null>(null);

    useEffect(() => {
        if (
            prevPosition.current &&
            prevPosition.current[0] === position[0] &&
            prevPosition.current[1] === position[1]
        ) {
            return;
        }
        prevPosition.current = position;
        map.flyTo(position, 15, { duration: 1 });
    }, [map, position]);

    return null;
}

export default function LocationPickerMap({
    position,
    storePosition,
    maxRadius,
    onPositionChange,
}: LocationPickerMapProps) {
    const center: [number, number] = position || storePosition;
    const radiusInMeters = maxRadius * 1000;

    return (
        <MapContainer
            center={center}
            zoom={14}
            style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
            scrollWheelZoom={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Store marker */}
            <Marker position={storePosition} icon={storeIcon} />

            {/* Delivery radius circle */}
            <Circle
                center={storePosition}
                radius={radiusInMeters}
                pathOptions={{
                    color: "#10b981",
                    fillColor: "#10b981",
                    fillOpacity: 0.08,
                    weight: 2,
                    dashArray: "5, 10",
                }}
            />

            {/* User selected position */}
            {position && (
                <>
                    <Marker
                        position={position}
                        icon={defaultIcon}
                        draggable={true}
                        eventHandlers={{
                            dragend: (e) => {
                                const marker = e.target;
                                const pos = marker.getLatLng();
                                onPositionChange(pos.lat, pos.lng);
                            },
                        }}
                    />
                    <FlyToPosition position={position} />
                </>
            )}

            <MapClickHandler onPositionChange={onPositionChange} />
        </MapContainer>
    );
}
