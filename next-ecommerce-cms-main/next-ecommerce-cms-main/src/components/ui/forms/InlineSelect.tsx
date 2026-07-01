"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiCheck } from "react-icons/fi";

type Option = {
    value: string | number;
    label: string;
};

type Accent = "emerald" | "red" | "orange" | "blue";

/** Full Tailwind class strings per accent (must be literal so they aren't purged). */
const ACCENT_STYLES: Record<Accent, {
    button: string;
    ring: string;
    option: string;
    check: string;
}> = {
    emerald: {
        button: "border-emerald-400 bg-emerald-50 text-emerald-700 font-medium",
        ring: "ring-4 ring-emerald-500/15 border-emerald-500",
        option: "bg-emerald-50 text-emerald-700 font-semibold",
        check: "shrink-0 text-emerald-600",
    },
    red: {
        button: "border-red-400 bg-red-50 text-red-700 font-medium",
        ring: "ring-4 ring-red-500/15 border-red-500",
        option: "bg-red-50 text-red-700 font-semibold",
        check: "shrink-0 text-red-600",
    },
    orange: {
        button: "border-orange-400 bg-orange-50 text-orange-700 font-medium",
        ring: "ring-4 ring-orange-500/15 border-orange-500",
        option: "bg-orange-50 text-orange-700 font-semibold",
        check: "shrink-0 text-orange-600",
    },
    blue: {
        button: "border-blue-400 bg-blue-50 text-blue-700 font-medium",
        ring: "ring-4 ring-blue-500/15 border-blue-500",
        option: "bg-blue-50 text-blue-700 font-semibold",
        check: "shrink-0 text-blue-600",
    },
};

type InlineSelectProps = {
    value: string | number;
    onChange: (value: string) => void;
    options: Option[];
    placeholder?: string;
    /** When set, value matching this is treated as "all" / unset (highlight different) */
    allValue?: string;
    /** When false, the closed button stays neutral instead of turning green when a non-default value is selected. Default true. */
    highlightActive?: boolean;
    /** Accent color for active/selected states. Default "emerald". */
    accent?: Accent;
    disabled?: boolean;
    className?: string;
};

export default function InlineSelect({
    value,
    onChange,
    options,
    placeholder,
    allValue,
    highlightActive = true,
    accent = "emerald",
    disabled = false,
    className = "",
}: InlineSelectProps) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const accentStyles = ACCENT_STYLES[accent];

    const selected = options.find((o) => String(o.value) === String(value));
    // Treat first option as the neutral/default. Any other selection is "active" (changed from default).
    // Caller can override the neutral value via allValue prop (e.g. filters where "all" isn't first).
    const neutralValue = allValue !== undefined ? allValue : options[0]?.value;
    const isActive = highlightActive && neutralValue !== undefined && value !== "" && value !== undefined && String(value) !== String(neutralValue);

    useEffect(() => {
        if (!open) return;
        const handleClick = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", handleClick);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [open]);

    const handleSelect = (newValue: string) => {
        onChange(newValue);
        setOpen(false);
    };

    return (
        <div ref={wrapperRef} className={`relative inline-block ${className}`}>
            <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen((o) => !o)}
                className={`flex items-center justify-between gap-2 min-w-[140px] px-3 py-2 rounded-lg border text-sm transition-all duration-200 ${
                    isActive
                        ? accentStyles.button
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                } ${
                    open ? accentStyles.ring : ""
                } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            >
                <span className="truncate text-left flex-1">
                    {selected?.label || placeholder || "Select"}
                </span>
                <FiChevronDown
                    className={`shrink-0 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    size={14}
                />
            </button>

            {open && !disabled && (
                <div className="absolute top-full left-0 mt-1.5 min-w-full w-max max-w-[260px] max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-xl z-30">
                    {options.map((opt) => {
                        const isSelected = String(opt.value) === String(value);
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleSelect(String(opt.value))}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left transition-colors ${
                                    isSelected
                                        ? accentStyles.option
                                        : "text-gray-700 hover:bg-gray-50"
                                }`}
                            >
                                <span className="truncate">{opt.label}</span>
                                {isSelected && <FiCheck className={accentStyles.check} size={14} />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
