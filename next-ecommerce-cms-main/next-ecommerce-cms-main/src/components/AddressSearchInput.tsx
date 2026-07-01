"use client";

import { useEffect, useRef, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { FaSpinner } from "react-icons/fa";
import { useTranslations } from "next-intl";

type SearchResult = { lat: string; lon: string; display_name: string };

interface AddressSearchInputProps {
    onSelect: (lat: number, lng: number) => void;
    /**
     * Push text into the box from outside (e.g. the reverse-geocoded address of
     * the pin after clicking/dragging on the map). Change `nonce` to apply.
     */
    pushValue?: { text: string; nonce: number };
}

export default function AddressSearchInput({ onSelect, pushValue }: AddressSearchInputProps) {
    const t = useTranslations("pages.storeSettings");

    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [open, setOpen] = useState(false);
    // Skip the next search when the query was set programmatically (after selecting).
    const justSelectedRef = useRef(false);

    // Debounced address autocomplete via Nominatim (biased to Indonesia).
    useEffect(() => {
        if (justSelectedRef.current) {
            justSelectedRef.current = false;
            return;
        }
        const q = query.trim();
        if (q.length < 3) {
            setResults([]);
            setIsSearching(false);
            return;
        }
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=id&q=${encodeURIComponent(q)}`,
                    { headers: { "Accept-Language": "id" }, signal: controller.signal }
                );
                const data = await res.json();
                setResults(Array.isArray(data) ? data : []);
                setOpen(true);
            } catch {
                /* aborted or network error — ignore */
            } finally {
                setIsSearching(false);
            }
        }, 450);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    // Fill the box with text pushed from the parent (reverse-geocoded pin address
    // after clicking/dragging the map, or after pasting a Google link). Skip mount.
    const mountedRef = useRef(false);
    useEffect(() => {
        if (!mountedRef.current) {
            mountedRef.current = true;
            return;
        }
        if (!pushValue) return;
        justSelectedRef.current = true; // don't re-search the value we just set
        setQuery(pushValue.text);
        setResults([]);
        setOpen(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pushValue?.nonce]);

    const handleSelect = (r: SearchResult) => {
        justSelectedRef.current = true;
        onSelect(parseFloat(r.lat), parseFloat(r.lon));
        setQuery(r.display_name.split(",").slice(0, 3).join(", "));
        setResults([]);
        setOpen(false);
    };

    return (
        <div className="relative">
            <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => results.length > 0 && setOpen(true)}
                    onKeyDown={(e) => {
                        // Enter picks the top recommendation.
                        if (e.key === "Enter" && results.length > 0) {
                            e.preventDefault();
                            handleSelect(results[0]);
                        }
                    }}
                    placeholder={t("mapSearchPlaceholder")}
                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-9 text-sm text-gray-800 placeholder:text-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-200"
                />
                {query && (
                    <button
                        type="button"
                        onClick={() => {
                            setQuery("");
                            setResults([]);
                            setOpen(false);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                        <FiX size={16} />
                    </button>
                )}
            </div>

            {open && query.trim().length >= 3 && (
                <div className="absolute left-0 right-0 z-[1000] mt-1 max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                    {isSearching ? (
                        <div className="flex items-center justify-center gap-2 py-4 text-sm text-gray-500">
                            <FaSpinner className="animate-spin" /> {t("mapSearching")}
                        </div>
                    ) : results.length === 0 ? (
                        <p className="px-3 py-4 text-center text-sm text-gray-400">{t("mapNoResults")}</p>
                    ) : (
                        <ul>
                            {results.map((r, i) => {
                                const parts = r.display_name.split(",");
                                const head = parts[0]?.trim();
                                const rest = parts.slice(1, 4).join(",").trim();
                                return (
                                    <li key={`${r.lat}-${r.lon}-${i}`}>
                                        <button
                                            type="button"
                                            onClick={() => handleSelect(r)}
                                            className="flex w-full items-start gap-2 px-3 py-2.5 text-left transition hover:bg-gray-50"
                                        >
                                            <FiSearch className="mt-0.5 shrink-0 text-gray-300" size={14} />
                                            <span className="text-sm leading-snug text-gray-700">
                                                <span className="font-medium text-gray-900">{head}</span>
                                                {rest && <span className="text-gray-500">, {rest}</span>}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
