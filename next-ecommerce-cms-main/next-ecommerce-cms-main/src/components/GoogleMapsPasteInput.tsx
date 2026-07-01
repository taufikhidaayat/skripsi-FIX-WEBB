"use client";

import { useState } from "react";
import { FaPaste, FaCheck, FaSpinner, FaTimes } from "react-icons/fa";
import { useTranslations } from "next-intl";

// Extract coordinates from a pasted Google Maps URL or raw "lat, lng" string.
function parseCoordinates(input: string): { lat: number; lng: number } | null {
    const trimmed = input.trim();

    // Direct coordinates: "-7.123, 110.456"
    const directMatch = trimmed.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
    if (directMatch) {
        const lat = parseFloat(directMatch[1]);
        const lng = parseFloat(directMatch[2]);
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) return { lat, lng };
    }

    // !3d-7.123!4d110.456 — the location pin (most precise)
    const dMatch = trimmed.match(/!3d(-?\d+\.?\d+)!4d(-?\d+\.?\d+)/);
    if (dMatch) return { lat: parseFloat(dMatch[1]), lng: parseFloat(dMatch[2]) };

    // ?q=-7.123,110.456
    const qMatch = trimmed.match(/[?&]q=(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (qMatch) return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };

    // /place/-7.123,110.456
    const placeMatch = trimmed.match(/\/place\/(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (placeMatch) return { lat: parseFloat(placeMatch[1]), lng: parseFloat(placeMatch[2]) };

    // /@-7.123,110.456 — viewport center (fallback)
    const atMatch = trimmed.match(/@(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (atMatch) return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };

    return null;
}

function isGoogleMapsShortLink(input: string): boolean {
    const trimmed = input.trim();
    return trimmed.includes("maps.app.goo.gl") || trimmed.includes("goo.gl/maps");
}

interface GoogleMapsPasteInputProps {
    onResolved: (lat: number, lng: number) => void;
}

export default function GoogleMapsPasteInput({ onResolved }: GoogleMapsPasteInputProps) {
    const t = useTranslations("pages.storeSettings");
    const [value, setValue] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [isResolving, setIsResolving] = useState(false);

    const apply = (r: { lat: number; lng: number }) => {
        onResolved(r.lat, r.lng);
        setError("");
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
    };

    const handleApply = async () => {
        const input = value.trim();
        if (!input) {
            setError(t("pasteEmpty"));
            return;
        }

        const direct = parseCoordinates(input);
        if (direct) {
            apply(direct);
            return;
        }

        if (isGoogleMapsShortLink(input)) {
            setIsResolving(true);
            setError("");
            try {
                const res = await fetch("/api/resolve-url", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url: input }),
                });
                if (!res.ok) {
                    setError(t("pasteResolveFailed"));
                    return;
                }
                const data = await res.json();
                const resolved = parseCoordinates(data.resolvedUrl);
                if (resolved) apply(resolved);
                else setError(t("pasteNotFound"));
            } catch {
                setError(t("pasteResolveFailed"));
            } finally {
                setIsResolving(false);
            }
            return;
        }

        setError(t("pasteUnrecognized"));
    };

    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-500">{t("pasteLabel")}</label>
            <div className="flex gap-2">
                <input
                    type="text"
                    value={value}
                    onChange={(e) => {
                        setValue(e.target.value);
                        setError("");
                        setSuccess(false);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleApply()}
                    disabled={isResolving}
                    placeholder={t("pastePlaceholder")}
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300 disabled:bg-gray-100"
                />
                <button
                    type="button"
                    onClick={handleApply}
                    disabled={isResolving}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-60 ${
                        success ? "bg-green-600" : "bg-gray-800 hover:bg-gray-900"
                    }`}
                >
                    {isResolving ? (
                        <>
                            <FaSpinner size={12} className="animate-spin" /> {t("pasteResolving")}
                        </>
                    ) : success ? (
                        <>
                            <FaCheck size={12} /> {t("pasteSuccess")}
                        </>
                    ) : (
                        <>
                            <FaPaste size={12} /> {t("pasteApply")}
                        </>
                    )}
                </button>
            </div>
            {error && (
                <p className="flex items-start gap-1.5 text-xs text-red-500">
                    <FaTimes size={10} className="mt-0.5 shrink-0" /> <span>{error}</span>
                </p>
            )}
        </div>
    );
}
