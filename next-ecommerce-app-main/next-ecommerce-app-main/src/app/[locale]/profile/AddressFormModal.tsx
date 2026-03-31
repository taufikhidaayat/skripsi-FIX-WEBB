"use client";

import { useState, useCallback, useEffect } from "react";
import { FiMapPin, FiNavigation, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { FaSpinner, FaExternalLinkAlt, FaPaste, FaCheck, FaTimes } from "react-icons/fa";
import { useTranslations } from "next-intl";
import { UserAddress, UserAddressInput } from "@/types/user/userAddress";
import { calculateEuclideanDistance } from "@/utils/distance";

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

    // !3d-6.123!4d106.456
    const dMatch = trimmed.match(/!3d(-?\d+\.?\d+)!4d(-?\d+\.?\d+)/);
    if (dMatch) return { lat: parseFloat(dMatch[1]), lng: parseFloat(dMatch[2]) };

    // ?q=-6.123,106.456
    const qMatch = trimmed.match(/[?&]q=(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (qMatch) return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };

    // /place/-6.123,106.456
    const placeMatch = trimmed.match(/\/place\/(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (placeMatch) return { lat: parseFloat(placeMatch[1]), lng: parseFloat(placeMatch[2]) };

    // /@-6.123,106.456
    const atMatch = trimmed.match(/@(-?\d+\.?\d+),(-?\d+\.?\d+)/);
    if (atMatch) return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };

    return null;
}

function isGoogleMapsShortLink(input: string): boolean {
    const trimmed = input.trim();
    return trimmed.includes("maps.app.goo.gl") || trimmed.includes("goo.gl/maps");
}

interface AddressFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: UserAddressInput) => void;
    editingAddress?: UserAddress | null;
    isPending: boolean;
}

export default function AddressFormModal({
    isOpen,
    onClose,
    onSubmit,
    editingAddress,
    isPending,
}: AddressFormModalProps) {
    const t = useTranslations("profile.address");

    const [label, setLabel] = useState("");
    const [recipientName, setRecipientName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [isDefault, setIsDefault] = useState(false);

    // Google Maps paste
    const [pasteInput, setPasteInput] = useState("");
    const [parseError, setParseError] = useState("");
    const [parseSuccess, setParseSuccess] = useState(false);
    const [isResolving, setIsResolving] = useState(false);

    // GPS verify
    const [isLocating, setIsLocating] = useState(false);
    const [verifyStatus, setVerifyStatus] = useState<"idle" | "match" | "mismatch">("idle");
    const [verifyDistance, setVerifyDistance] = useState<number | null>(null);

    useEffect(() => {
        if (editingAddress) {
            setLabel(editingAddress.label);
            setRecipientName(editingAddress.recipientName);
            setPhone(editingAddress.phone);
            setAddress(editingAddress.address);
            setLatitude(editingAddress.latitude);
            setLongitude(editingAddress.longitude);
            setIsDefault(editingAddress.isDefault);
        } else {
            setLabel("");
            setRecipientName("");
            setPhone("");
            setAddress("");
            setLatitude(null);
            setLongitude(null);
            setIsDefault(false);
        }
        setPasteInput("");
        setParseError("");
        setParseSuccess(false);
        setVerifyStatus("idle");
        setVerifyDistance(null);
    }, [editingAddress, isOpen]);

    const applyCoordinates = (result: { lat: number; lng: number }) => {
        setLatitude(result.lat);
        setLongitude(result.lng);
        setParseError("");
        setParseSuccess(true);
        setVerifyStatus("idle");
        setTimeout(() => setParseSuccess(false), 3000);
    };

    const handlePaste = async () => {
        const input = pasteInput.trim();
        if (!input) {
            setParseError("Silakan paste link Google Maps atau koordinat terlebih dahulu.");
            setParseSuccess(false);
            return;
        }

        const directResult = parseCoordinates(input);
        if (directResult) {
            applyCoordinates(directResult);
            return;
        }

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

    const handleUseMyLocation = useCallback(() => {
        if (!navigator.geolocation) return;
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLatitude(position.coords.latitude);
                setLongitude(position.coords.longitude);
                setIsLocating(false);
                setVerifyStatus("idle");
                setParseSuccess(true);
                setTimeout(() => setParseSuccess(false), 3000);
            },
            () => {
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, []);

    const handleVerifyLocation = useCallback(() => {
        if (!navigator.geolocation || latitude === null || longitude === null) return;
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const dist = calculateEuclideanDistance(
                    latitude,
                    longitude,
                    position.coords.latitude,
                    position.coords.longitude
                );
                setVerifyDistance(dist);
                setVerifyStatus(dist <= 0.5 ? "match" : "mismatch");
                setIsLocating(false);
            },
            () => {
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, [latitude, longitude]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (latitude === null || longitude === null) {
            alert(t("locationRequired"));
            return;
        }
        onSubmit({
            label,
            recipientName,
            phone,
            address,
            latitude,
            longitude,
            isDefault,
        });
    };

    if (!isOpen) return null;

    const hasLocation = latitude !== null && longitude !== null;

    const googleMapsSearchUrl = hasLocation
        ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
        : "https://www.google.com/maps";

    const googleMapsEmbedUrl = hasLocation
        ? `https://www.google.com/maps?q=${latitude},${longitude}&z=17&output=embed`
        : null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-green-700">
                        {editingAddress ? t("editTitle") : t("addTitle")}
                    </h3>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
                    {/* Label */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">{t("label")}</label>
                        <input
                            type="text"
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            placeholder={t("labelPlaceholder")}
                            required
                            className="w-full p-2.5 border rounded-xl text-sm text-gray-700 placeholder-gray-400 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    {/* Recipient Name */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">{t("recipientName")}</label>
                        <input
                            type="text"
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            placeholder={t("recipientNamePlaceholder")}
                            required
                            className="w-full p-2.5 border rounded-xl text-sm text-gray-700 placeholder-gray-400 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">{t("phone")}</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder={t("phonePlaceholder")}
                            required
                            className="w-full p-2.5 border rounded-xl text-sm text-gray-700 placeholder-gray-400 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    {/* Address */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">{t("address")}</label>
                        <textarea
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder={t("addressPlaceholder")}
                            required
                            rows={2}
                            className="w-full p-2.5 border rounded-xl text-sm text-gray-700 placeholder-gray-400 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                        />
                    </div>

                    {/* Location - Google Maps style */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700 block">{t("selectLocation")}</label>

                        {/* Use My Location button */}
                        <button
                            type="button"
                            onClick={handleUseMyLocation}
                            disabled={isLocating}
                            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-700 font-medium text-sm hover:bg-emerald-100 transition disabled:opacity-50"
                        >
                            <FiNavigation className={isLocating ? "animate-spin" : ""} />
                            {isLocating ? t("verifying") : t("verifyLocation")}
                        </button>

                        {/* Instructions */}
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-2">
                            <p className="text-xs font-medium text-blue-800">Atau paste dari Google Maps:</p>
                            <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
                                <li>Buka Google Maps, cari lokasi Anda</li>
                                <li>Copy link (Bagikan &rarr; Salin link, atau copy URL)</li>
                                <li>Paste di kolom bawah, klik &quot;Terapkan&quot;</li>
                            </ol>
                            <a
                                href={googleMapsSearchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition text-xs font-medium"
                            >
                                <FaExternalLinkAlt size={10} />
                                Buka Google Maps
                            </a>
                        </div>

                        {/* Paste URL input */}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={pasteInput}
                                onChange={(e) => {
                                    setPasteInput(e.target.value);
                                    setParseError("");
                                    setParseSuccess(false);
                                }}
                                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handlePaste())}
                                disabled={isResolving}
                                placeholder="https://maps.app.goo.gl/... atau -6.123, 106.456"
                                className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 disabled:bg-gray-100"
                            />
                            <button
                                type="button"
                                onClick={handlePaste}
                                disabled={isResolving}
                                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition whitespace-nowrap disabled:opacity-60 ${
                                    parseSuccess
                                        ? "bg-green-600 text-white"
                                        : "bg-gray-800 text-white hover:bg-gray-900"
                                }`}
                            >
                                {isResolving ? (
                                    <><FaSpinner size={12} className="animate-spin" /> Memproses...</>
                                ) : parseSuccess ? (
                                    <><FaCheck size={12} /> Berhasil!</>
                                ) : (
                                    <><FaPaste size={12} /> Terapkan</>
                                )}
                            </button>
                        </div>

                        {parseError && (
                            <p className="flex items-start gap-1.5 text-xs text-red-500">
                                <FaTimes size={10} className="mt-0.5 shrink-0" />
                                <span>{parseError}</span>
                            </p>
                        )}

                        {/* Map Preview */}
                        {hasLocation && googleMapsEmbedUrl && (
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                    <FiMapPin className="text-red-500" size={12} />
                                    <span>Preview lokasi: {latitude?.toFixed(6)}, {longitude?.toFixed(6)}</span>
                                </div>
                                <div className="w-full h-48 rounded-xl border border-gray-200 overflow-hidden">
                                    <iframe
                                        key={`${latitude}-${longitude}`}
                                        src={googleMapsEmbedUrl}
                                        width="100%"
                                        height="100%"
                                        style={{ border: 0 }}
                                        allowFullScreen
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        title="Location Preview"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Verify with GPS */}
                        {hasLocation && (
                            <button
                                type="button"
                                onClick={handleVerifyLocation}
                                disabled={isLocating}
                                className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-blue-50 border border-blue-300 rounded-xl text-blue-700 font-medium text-sm hover:bg-blue-100 transition disabled:opacity-50"
                            >
                                <FiNavigation className={isLocating ? "animate-spin" : ""} size={14} />
                                {isLocating ? t("verifying") : t("verifyLocation")}
                            </button>
                        )}

                        {/* Verify status */}
                        {verifyStatus === "match" && (
                            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-sm">
                                <FiCheckCircle size={16} />
                                {t("locationMatch")}
                            </div>
                        )}
                        {verifyStatus === "mismatch" && verifyDistance !== null && (
                            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 text-amber-700 text-sm">
                                <FiAlertCircle size={16} />
                                {t("locationMismatch", { distance: verifyDistance.toFixed(2) })}
                            </div>
                        )}

                        {!hasLocation && (
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                <FiMapPin size={12} />
                                {t("locationRequired")}
                            </p>
                        )}
                    </div>

                    {/* Set as default checkbox */}
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isDefault}
                            onChange={(e) => setIsDefault(e.target.checked)}
                            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                        />
                        <span className="text-sm text-gray-700">{t("setDefault")}</span>
                    </label>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isPending ? (
                                <>
                                    <FaSpinner className="animate-spin" />
                                    {t("saving")}
                                </>
                            ) : (
                                t("saveAddress")
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
