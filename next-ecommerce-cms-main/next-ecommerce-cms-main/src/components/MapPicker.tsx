"use client";

import { useState } from "react";
import { FaMapMarkerAlt, FaExternalLinkAlt, FaPaste, FaCheck, FaTimes, FaSpinner } from "react-icons/fa";

type MapPickerProps = {
    latitude: number | null;
    longitude: number | null;
    onLocationSelect: (lat: number, lng: number) => void;
};

function parseCoordinates(input: string): { lat: number; lng: number } | null {
    const trimmed = input.trim();

    // Direct coordinates: "-6.123, 106.456"
    const directMatch = trimmed.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
    if (directMatch) {
        const lat = parseFloat(directMatch[1]);
        const lng = parseFloat(directMatch[2]);
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            return { lat, lng };
        }
    }

    // !3d-6.123!4d106.456 — koordinat pin lokasi (paling presisi, prioritas utama)
    const dMatch = trimmed.match(/!3d(-?\d+\.?\d+)!4d(-?\d+\.?\d+)/);
    if (dMatch) return { lat: parseFloat(dMatch[1]), lng: parseFloat(dMatch[2]) };

    // ?q=-6.123,106.456
    const qMatch = trimmed.match(/[?&]q=(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (qMatch) return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };

    // /place/-6.123,106.456
    const placeMatch = trimmed.match(/\/place\/(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (placeMatch) return { lat: parseFloat(placeMatch[1]), lng: parseFloat(placeMatch[2]) };

    // /@-6.123,106.456 — pusat viewport peta (fallback, kurang presisi)
    const atMatch = trimmed.match(/@(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (atMatch) return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };

    return null;
}

function isGoogleMapsShortLink(input: string): boolean {
    const trimmed = input.trim();
    return trimmed.includes("maps.app.goo.gl") || trimmed.includes("goo.gl/maps");
}

export default function MapPicker({ latitude, longitude, onLocationSelect }: MapPickerProps) {
    const [pasteInput, setPasteInput] = useState("");
    const [parseError, setParseError] = useState("");
    const [parseSuccess, setParseSuccess] = useState(false);
    const [isResolving, setIsResolving] = useState(false);

    const hasLocation = latitude !== null && longitude !== null && latitude !== 0 && longitude !== 0;

    const applyCoordinates = (result: { lat: number; lng: number }) => {
        onLocationSelect(result.lat, result.lng);
        setParseError("");
        setParseSuccess(true);
        setTimeout(() => setParseSuccess(false), 3000);
    };

    const handlePaste = async () => {
        const input = pasteInput.trim();
        if (!input) {
            setParseError("Silakan paste link Google Maps atau koordinat terlebih dahulu.");
            setParseSuccess(false);
            return;
        }

        // Try parsing directly
        const directResult = parseCoordinates(input);
        if (directResult) {
            applyCoordinates(directResult);
            return;
        }

        // Short link (maps.app.goo.gl) — resolve via server
        if (isGoogleMapsShortLink(input)) {
            setIsResolving(true);
            setParseError("");
            try {
                const res = await fetch("/api/resolve-url", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url: input }),
                });

                if (!res.ok) {
                    setParseError("Gagal memproses link. Coba copy link dari address bar browser.");
                    return;
                }

                const data = await res.json();
                const resolved = parseCoordinates(data.resolvedUrl);

                if (resolved) {
                    applyCoordinates(resolved);
                } else {
                    setParseError("Koordinat tidak ditemukan. Coba copy link dari address bar browser.");
                }
            } catch {
                setParseError("Gagal memproses link. Periksa koneksi internet.");
            } finally {
                setIsResolving(false);
            }
            return;
        }

        setParseError(
            "Format tidak dikenali. Paste link Google Maps atau koordinat (contoh: -6.200000, 106.816666)"
        );
        setParseSuccess(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handlePaste();
        }
    };

    const googleMapsSearchUrl = hasLocation
        ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
        : "https://www.google.com/maps";

    const googleMapsEmbedUrl = hasLocation
        ? `https://www.google.com/maps?q=${latitude},${longitude}&z=17&output=embed`
        : null;

    return (
        <div className="space-y-4">
            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <p className="text-sm font-medium text-blue-800">Cara memilih lokasi:</p>
                <ol className="text-sm text-blue-700 space-y-1.5 list-decimal list-inside">
                    <li>Klik tombol di bawah untuk membuka Google Maps</li>
                    <li>Cari lokasi toko kamu di Google Maps</li>
                    <li>
                        Copy link — bisa dengan cara:
                        <ul className="ml-6 mt-1 space-y-0.5 list-disc text-blue-600">
                            <li>Klik <strong>Bagikan</strong> &rarr; <strong>Salin link</strong>, atau</li>
                            <li>Copy URL dari <strong>address bar</strong> browser</li>
                        </ul>
                    </li>
                    <li>Paste link tersebut di kolom bawah, lalu klik &quot;Terapkan&quot;</li>
                </ol>
                <a
                    href={googleMapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                >
                    <FaExternalLinkAlt size={12} />
                    Buka Google Maps
                </a>
            </div>

            {/* Paste URL */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                    Paste Link Google Maps atau Koordinat
                </label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={pasteInput}
                        onChange={(e) => {
                            setPasteInput(e.target.value);
                            setParseError("");
                            setParseSuccess(false);
                        }}
                        onKeyDown={handleKeyDown}
                        disabled={isResolving}
                        placeholder="https://maps.app.goo.gl/... atau https://www.google.com/maps/place/.../@-6.123,106.789..."
                        className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-100"
                    />
                    <button
                        onClick={handlePaste}
                        disabled={isResolving}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition whitespace-nowrap disabled:opacity-60 ${
                            parseSuccess
                                ? "bg-green-600 text-white"
                                : "bg-gray-800 text-white hover:bg-gray-900"
                        }`}
                    >
                        {isResolving ? (
                            <>
                                <FaSpinner size={12} className="animate-spin" />
                                Memproses...
                            </>
                        ) : parseSuccess ? (
                            <>
                                <FaCheck size={12} />
                                Berhasil!
                            </>
                        ) : (
                            <>
                                <FaPaste size={12} />
                                Terapkan
                            </>
                        )}
                    </button>
                </div>
                {parseError && (
                    <p className="flex items-start gap-1.5 text-sm text-red-500">
                        <FaTimes size={10} className="mt-1 shrink-0" />
                        <span>{parseError}</span>
                    </p>
                )}
            </div>

            {/* Map Preview */}
            {hasLocation && (
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FaMapMarkerAlt className="text-red-500" size={12} />
                        <span>Preview lokasi terpilih:</span>
                    </div>
                    <div className="w-full h-[350px] rounded-lg border border-gray-300 overflow-hidden">
                        <iframe
                            key={`${latitude}-${longitude}`}
                            src={googleMapsEmbedUrl!}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Store Location Preview"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
