"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Circle, useMap, useMapEvents } from "react-leaflet";
import { IoLocationSharp } from "react-icons/io5";
import { FiCrosshair } from "react-icons/fi";
import { FaSpinner } from "react-icons/fa";
import { useTranslations } from "next-intl";
import "leaflet/dist/leaflet.css";

// Fallback center: Yogyakarta (used before any location is set).
const DEFAULT_CENTER: [number, number] = [-7.7956, 110.3695];

interface StoreLocationMapProps {
    latitude: number | null;
    longitude: number | null;
    /** Delivery radius in kilometers (maxDeliveryRadius). */
    radiusKm: number;
    onLocationSelect: (lat: number, lng: number) => void;
}

// Shopee-style: the pin is a fixed overlay at the center of the map (rendered
// below) and the map pans underneath. The chosen point = the map center.
//
// IMPORTANT: we only COMMIT a new coordinate when the user actually moved the
// map (drag or zoom — incl. pinch-zoom). A bare "moveend" also fires when the
// container is merely resized (e.g. the sidebar expanding on hover triggers
// invalidateSize), and Leaflet's pixel-rounded recentering would otherwise
// drift lat/lng on every resize frame — the "shaking" bug. Gating on
// dragstart/zoomstart ignores those layout-induced moves.
function MoveHandler({
    onMove,
    onLiveCenter,
    onInteractingChange,
}: {
    onMove: (lat: number, lng: number) => void;
    onLiveCenter: (lat: number, lng: number) => void;
    onInteractingChange: (interacting: boolean) => void;
}) {
    const interactingRef = useRef(false);

    const begin = () => {
        if (!interactingRef.current) {
            interactingRef.current = true;
            onInteractingChange(true);
        }
    };

    useMapEvents({
        dragstart: begin,
        zoomstart: begin,
        move(e) {
            // Keep the radius circle glued under the pin while the user pans.
            if (interactingRef.current) {
                const c = e.target.getCenter();
                onLiveCenter(c.lat, c.lng);
            }
        },
        moveend(e) {
            if (!interactingRef.current) return; // layout/resize move — ignore
            const c = e.target.getCenter();
            onMove(c.lat, c.lng);
            onLiveCenter(c.lat, c.lng);
            interactingRef.current = false;
            onInteractingChange(false);
        },
    });
    return null;
}

// Leaflet renders tiles for the container size at init; if the container grows
// afterwards a gray strip appears. Recalculate on mount + whenever it resizes.
function InvalidateSize() {
    const map = useMap();
    useEffect(() => {
        let raf = 0;
        const fix = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => map.invalidateSize());
        };
        const t1 = setTimeout(fix, 0);
        const observer = new ResizeObserver(fix);
        observer.observe(map.getContainer());
        window.addEventListener("resize", fix);
        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(t1);
            observer.disconnect();
            window.removeEventListener("resize", fix);
        };
    }, [map]);
    return null;
}

// Flies the map when the point changes from *outside* (search box, pasted link,
// GPS, initial load, save). Skips when the map is already at that spot so the
// self-induced "moveend" updates don't fight the pan gesture.
function FlyController({ lat, lng }: { lat: number | null; lng: number | null }) {
    const map = useMap();
    useEffect(() => {
        if (lat == null || lng == null) return;
        const c = map.getCenter();
        const sameSpot = Math.abs(c.lat - lat) < 1e-6 && Math.abs(c.lng - lng) < 1e-6;
        if (sameSpot) return;
        map.flyTo([lat, lng], Math.max(map.getZoom(), 16), { duration: 0.6 });
    }, [lat, lng, map]);
    return null;
}

export default function StoreLocationMap({
    latitude,
    longitude,
    radiusKm,
    onLocationSelect,
}: StoreLocationMapProps) {
    const t = useTranslations("pages.storeSettings");

    const hasPoint = latitude != null && longitude != null;
    const center: [number, number] = hasPoint ? [latitude, longitude] : DEFAULT_CENTER;
    const radiusMeters = Math.max(radiusKm, 0) * 1000;

    // Live map center — drives the radius circle so it tracks the pin during a pan.
    const [liveCenter, setLiveCenter] = useState<[number, number]>(center);
    const [isPinMoving, setIsPinMoving] = useState(false);
    // Setelah pin pernah digeser, sembunyikan sub-hint "geser untuk menyesuaikan".
    const [pinMovedOnce, setPinMovedOnce] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    const handleGps = () => {
        if (!navigator.geolocation) return;
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                onLocationSelect(pos.coords.latitude, pos.coords.longitude);
                setIsLocating(false);
            },
            () => setIsLocating(false),
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    // Keep the circle in sync when the point is set from outside (search/paste/GPS).
    useEffect(() => {
        if (hasPoint) setLiveCenter([latitude, longitude]);
    }, [hasPoint, latitude, longitude]);

    return (
        <div className="relative h-full w-full">
            <MapContainer
                center={center}
                zoom={hasPoint ? 16 : 12}
                maxZoom={20}
                scrollWheelZoom
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maxZoom={20}
                    maxNativeZoom={19}
                />
                <InvalidateSize />
                <MoveHandler
                    onMove={onLocationSelect}
                    onLiveCenter={(lat, lng) => setLiveCenter([lat, lng])}
                    onInteractingChange={(interacting) => {
                        setIsPinMoving(interacting);
                        if (!interacting) setPinMovedOnce(true);
                    }}
                />
                <FlyController lat={latitude} lng={longitude} />

                {/* Delivery coverage circle (mirrors the Euclidean radius check),
                    centered under the pin as the map pans. */}
                {hasPoint && radiusMeters > 0 && (
                    <Circle
                        center={liveCenter}
                        radius={radiusMeters}
                        pathOptions={{ color: "#2563eb", weight: 2, fillColor: "#2563eb", fillOpacity: 0.12 }}
                    />
                )}
            </MapContainer>

            {/* Bayangan di tanah (titik tengah) — tetap di tempat walau ikon terangkat */}
            <span
                className={`pointer-events-none absolute left-1/2 top-1/2 z-[999] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/40 blur-[2px] transition-all duration-200 ease-out ${
                    isPinMoving ? "h-1.5 w-3.5 opacity-30" : "h-2 w-5 opacity-45"
                }`}
            />

            {/* Pin tetap di tengah — terangkat saat peta digeser, turun lagi saat berhenti */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-[1000] flex -translate-x-1/2 -translate-y-full flex-col items-center">
                {/* Label dengan ekor menunjuk ke pin — disembunyikan saat peta digeser */}
                {!isPinMoving && (
                    <div className="relative mb-2 rounded-2xl bg-red-600/95 px-3.5 py-2 text-center shadow-lg shadow-red-900/25 ring-1 ring-red-700/30">
                        <p className="text-xs font-bold leading-tight text-white whitespace-nowrap">{t("pinHere")}</p>
                        {!pinMovedOnce && (
                            <p className="mt-0.5 text-[11px] leading-tight text-white/85 whitespace-nowrap">{t("pinCheck")}</p>
                        )}
                        <span className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-x-[6px] border-t-[7px] border-x-transparent border-t-red-600/95" />
                    </div>
                )}
                <IoLocationSharp
                    size={40}
                    className={`text-red-600 drop-shadow-[0_3px_4px_rgba(0,0,0,0.25)] transition-transform duration-200 ease-out ${
                        isPinMoving ? "-translate-y-2.5" : "translate-y-0"
                    }`}
                />
            </div>

            {/* GPS — pakai lokasi saya saat ini */}
            <button
                type="button"
                onClick={handleGps}
                disabled={isLocating}
                title={t("useMyLocation")}
                aria-label={t("useMyLocation")}
                className="absolute bottom-4 right-4 z-[1000] flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-700 shadow-lg transition hover:bg-gray-50 disabled:opacity-60"
            >
                {isLocating ? <FaSpinner size={18} className="animate-spin" /> : <FiCrosshair size={20} />}
            </button>
        </div>
    );
}
