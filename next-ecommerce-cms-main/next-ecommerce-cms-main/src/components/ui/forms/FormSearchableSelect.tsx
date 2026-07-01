"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiChevronDown, FiSearch, FiCheck } from "react-icons/fi";

type Option = {
    value: string | number;
    label: string;
};

type FormSearchableSelectProps = {
    label: string;
    id: string;
    value: string | number;
    onChange: (value: string) => void;
    options: Option[];
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    isLoading?: boolean;
    searchPlaceholder?: string;
    noResultsText?: string;
};

export default function FormSearchableSelect({
    label,
    id,
    value,
    onChange,
    options,
    required = false,
    disabled = false,
    placeholder = "Select an option",
    isLoading = false,
    searchPlaceholder = "Search...",
    noResultsText = "No results found",
}: FormSearchableSelectProps) {
    const [open, setOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const [query, setQuery] = useState("");
    const wrapperRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selectedLabel = useMemo(
        () => options.find((opt) => String(opt.value) === String(value))?.label,
        [options, value]
    );

    const filteredOptions = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter((opt) => opt.label.toLowerCase().includes(q));
    }, [options, query]);

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setOpen(false);
                setQuery("");
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [open]);

    useEffect(() => {
        if (open) {
            setTimeout(() => searchInputRef.current?.focus(), 50);
        }
    }, [open]);

    const isDisabled = disabled || isLoading;

    const handleToggle = () => {
        if (isDisabled) return;
        if (!open) {
            const rect = wrapperRef.current?.getBoundingClientRect();
            if (rect) {
                const spaceBelow = window.innerHeight - rect.bottom;
                const spaceAbove = rect.top;
                setDropUp(spaceBelow < 300 && spaceAbove > spaceBelow);
            }
        }
        setOpen((prev) => !prev);
        setQuery("");
    };

    const handleSelect = (optValue: string | number) => {
        onChange(String(optValue));
        setOpen(false);
        setQuery("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") {
            setOpen(false);
            setQuery("");
        }
    };

    return (
        <div ref={wrapperRef} onKeyDown={handleKeyDown}>
            <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <div className="relative">
                <button
                    type="button"
                    id={id}
                    onClick={handleToggle}
                    disabled={isDisabled}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border bg-gray-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 text-sm transition-all duration-200 ${
                        open ? "bg-white border-blue-500 ring-4 ring-blue-500/15" : "border-gray-200"
                    } ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                    <span className={`flex-1 text-left truncate ${selectedLabel ? "text-blue-700 font-medium" : "text-gray-400"}`}>
                        {isLoading ? "Loading..." : selectedLabel || placeholder}
                    </span>
                    <FiChevronDown
                        className={`shrink-0 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                        size={16}
                    />
                </button>

                {open && !isDisabled && (
                    <div className={`absolute z-50 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden ${dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}>
                        <div className="p-2 border-b border-gray-100">
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder={searchPlaceholder}
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm text-blue-700 placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 transition-all duration-200"
                                />
                            </div>
                        </div>

                        <ul className="max-h-56 overflow-y-auto py-1">
                            {filteredOptions.length === 0 ? (
                                <li className="px-4 py-3 text-sm text-gray-400 text-center">
                                    {noResultsText}
                                </li>
                            ) : (
                                filteredOptions.map((opt) => {
                                    const isSelected = String(opt.value) === String(value);
                                    return (
                                        <li key={opt.value}>
                                            <button
                                                type="button"
                                                onClick={() => handleSelect(opt.value)}
                                                className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between gap-2 transition-colors ${
                                                    isSelected
                                                        ? "bg-blue-50 text-blue-700 font-semibold"
                                                        : "text-gray-700 hover:bg-gray-50"
                                                }`}
                                            >
                                                <span>{opt.label}</span>
                                                {isSelected && <FiCheck className="shrink-0 text-blue-600" size={14} />}
                                            </button>
                                        </li>
                                    );
                                })
                            )}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
