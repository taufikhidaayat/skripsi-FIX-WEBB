"use client";

import React, { useState, useRef, useEffect } from "react";
import { FiChevronDown, FiCheck } from "react-icons/fi";

type Option = {
    value: string | number;
    label: string;
};

type FormSelectProps = {
    label: string;
    id: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: Option[];
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    isLoading?: boolean;
};

export default function FormSelect({
    label,
    id,
    value,
    onChange,
    options,
    required = false,
    disabled = false,
    placeholder = "Select an option",
    isLoading = false,
}: FormSelectProps) {
    const [open, setOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selected = options.find((o) => String(o.value) === String(value));
    const isDisabled = disabled || isLoading;

    // Buka ke atas kalau ruang di bawah sempit (fleksibel atas/bawah).
    const handleToggle = () => {
        if (isDisabled) return;
        if (!open) {
            const rect = containerRef.current?.getBoundingClientRect();
            if (rect) {
                const spaceBelow = window.innerHeight - rect.bottom;
                const spaceAbove = rect.top;
                setDropUp(spaceBelow < 260 && spaceAbove > spaceBelow);
            }
        }
        setOpen((o) => !o);
    };

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        function handleEsc(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        if (open) {
            document.addEventListener("mousedown", handleClick);
            document.addEventListener("keydown", handleEsc);
            return () => {
                document.removeEventListener("mousedown", handleClick);
                document.removeEventListener("keydown", handleEsc);
            };
        }
    }, [open]);

    const handleSelect = (newValue: string) => {
        const syntheticEvent = {
            target: { value: newValue, name: id, id },
            currentTarget: { value: newValue, name: id, id },
        } as unknown as React.ChangeEvent<HTMLSelectElement>;
        onChange(syntheticEvent);
        setOpen(false);
    };

    return (
        <div ref={containerRef} className="relative">
            <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <button
                type="button"
                id={id}
                disabled={isDisabled}
                onClick={handleToggle}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border bg-gray-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 text-sm transition-all duration-200 ${
                    open ? "bg-white border-blue-500 ring-4 ring-blue-500/15" : "border-gray-200"
                } ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
            >
                <span className={`flex-1 text-left truncate ${selected ? "text-blue-700 font-medium" : "text-gray-400"}`}>
                    {isLoading ? "Loading..." : (selected?.label || placeholder)}
                </span>
                <FiChevronDown
                    className={`shrink-0 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    size={16}
                />
            </button>

            {open && !isDisabled && (
                <div className={`absolute left-0 right-0 max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-xl z-30 ${dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}>
                    {options.map((opt) => {
                        const isActive = String(opt.value) === String(value);
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleSelect(String(opt.value))}
                                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm text-left transition-colors ${
                                    isActive
                                        ? "bg-blue-50 text-blue-700 font-semibold"
                                        : "text-gray-700 hover:bg-gray-50"
                                }`}
                            >
                                <span className="truncate">{opt.label}</span>
                                {isActive && <FiCheck className="shrink-0 text-blue-600" size={16} />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
