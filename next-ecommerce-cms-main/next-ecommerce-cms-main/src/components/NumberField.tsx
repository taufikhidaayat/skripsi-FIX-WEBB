"use client";

import { FiMinus, FiPlus } from "react-icons/fi";

interface NumberFieldProps {
    value: string;
    onChange: (value: string) => void;
    step?: number;
    min?: number;
    max?: number;
    placeholder?: string;
    accent?: "green" | "amber" | "blue";
    /** Extra classes for the outer wrapper (e.g. width). */
    className?: string;
}

export default function NumberField({
    value,
    onChange,
    step = 1,
    min,
    max,
    placeholder,
    accent = "green",
    className = "",
}: NumberFieldProps) {
    const ring =
        accent === "amber"
            ? "focus-within:border-amber-500 focus-within:ring-amber-500/15"
            : accent === "blue"
                ? "focus-within:border-blue-500 focus-within:ring-blue-500/15"
                : "focus-within:border-green-500 focus-within:ring-green-500/15";
    const btnHover =
        accent === "amber" ? "hover:text-amber-600" : accent === "blue" ? "hover:text-blue-600" : "hover:text-green-600";

    const clamp = (n: number) => {
        if (min !== undefined) n = Math.max(min, n);
        if (max !== undefined) n = Math.min(max, n);
        return n;
    };

    const bump = (dir: 1 | -1) => {
        const cur = parseFloat(value);
        const base = isNaN(cur) ? min ?? 0 : cur;
        const next = clamp(base + dir * step);
        const decimals = (step.toString().split(".")[1] || "").length;
        onChange(decimals ? next.toFixed(decimals) : String(next));
    };

    const atMin = min !== undefined && parseFloat(value || String(min)) <= min;
    const atMax = max !== undefined && parseFloat(value || "0") >= max;

    // Steppers stay collapsed until the field is hovered or focused.
    const stepperBase =
        "flex shrink-0 items-center justify-center overflow-hidden border-transparent text-gray-500 opacity-0 w-0 transition-all duration-200 " +
        "group-hover:w-10 group-hover:border-gray-200 group-hover:opacity-100 " +
        "group-focus-within:w-10 group-focus-within:border-gray-200 group-focus-within:opacity-100 " +
        `${btnHover} disabled:cursor-not-allowed disabled:text-gray-300`;

    return (
        <div
            className={`group flex items-stretch overflow-hidden rounded-xl border border-gray-200 bg-gray-50 transition focus-within:bg-white focus-within:ring-4 ${ring} ${className}`}
        >
            <button
                type="button"
                tabIndex={-1}
                onClick={() => bump(-1)}
                disabled={atMin}
                className={`${stepperBase} border-r`}
                aria-label="Decrease"
            >
                <FiMinus size={15} />
            </button>
            <input
                type="text"
                inputMode="decimal"
                value={value}
                onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
                placeholder={placeholder}
                className="w-full min-w-0 bg-transparent px-2 py-2.5 text-center text-sm font-medium text-gray-900 placeholder:font-normal placeholder:text-gray-400 focus:outline-none"
            />
            <button
                type="button"
                tabIndex={-1}
                onClick={() => bump(1)}
                disabled={atMax}
                className={`${stepperBase} border-l`}
                aria-label="Increase"
            >
                <FiPlus size={15} />
            </button>
        </div>
    );
}
