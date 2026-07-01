import React, { ChangeEvent, ForwardedRef } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";

type FormFieldProps = {
    label: string;
    id: string;
    value: string | number;
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    type?: "text" | "number" | "textarea";
    placeholder?: string;
    required?: boolean;
    optionalText?: string;
    disabled?: boolean;
    min?: number;
    rows?: number;
    refProp?: ForwardedRef<HTMLInputElement>;
};

export default function FormField({
    label,
    id,
    value,
    onChange,
    type = "text",
    placeholder = "",
    required = false,
    optionalText,
    disabled = false,
    min,
    rows,
    refProp,
}: FormFieldProps) {
    // For number inputs: show empty when 0 so user can type fresh.
    const displayValue = type === "number" && value === 0 ? "" : value;

    const fieldClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition disabled:opacity-60";

    // Emit a synthetic change event so callers keep using e.target.value.
    const emitValue = (v: string) => {
        onChange({ target: { value: v } } as ChangeEvent<HTMLInputElement>);
    };

    const bump = (dir: 1 | -1) => {
        const cur = parseFloat(String(value));
        let next = (isNaN(cur) ? (min ?? 0) : cur) + dir;
        if (min !== undefined) next = Math.max(min, next);
        emitValue(String(next));
    };

    // Custom +/- steppers that stay collapsed until hover/focus (like the store settings field).
    const stepperBase =
        "flex shrink-0 items-center justify-center overflow-hidden border-transparent text-gray-500 opacity-0 w-0 transition-all duration-200 " +
        "group-hover:w-10 group-hover:border-gray-200 group-hover:opacity-100 " +
        "group-focus-within:w-10 group-focus-within:border-gray-200 group-focus-within:opacity-100 " +
        "hover:text-blue-600 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:text-gray-300";

    const atMin = min !== undefined && parseFloat(String(value || min)) <= min;

    return (
        <div>
            <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
                {label} {required && <span className="text-red-500">*</span>}
                {optionalText && (
                    <span className="font-normal text-gray-400 opacity-60 ml-1">{optionalText}</span>
                )}
            </label>
            {type === "textarea" ? (
                <textarea
                    id={id}
                    value={value}
                    onChange={onChange}
                    className={`${fieldClass} resize-none`}
                    placeholder={placeholder}
                    rows={rows || 4}
                    required={required}
                    disabled={disabled}
                />
            ) : type === "number" ? (
                <div
                    className={`group flex items-stretch overflow-hidden rounded-xl border border-gray-200 bg-gray-50 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/15 ${disabled ? "opacity-60" : ""}`}
                >
                    <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => bump(-1)}
                        disabled={disabled || atMin}
                        className={`${stepperBase} border-r`}
                        aria-label="Decrease"
                    >
                        <FiMinus size={15} />
                    </button>
                    <input
                        type="text"
                        inputMode="decimal"
                        id={id}
                        value={displayValue}
                        onChange={(e) => emitValue(e.target.value.replace(/[^0-9.]/g, ""))}
                        placeholder={placeholder}
                        required={required}
                        disabled={disabled}
                        ref={refProp}
                        className="w-full min-w-0 bg-transparent px-2 py-2.5 text-center text-sm font-medium text-gray-900 placeholder:font-normal placeholder:text-gray-400 focus:outline-none disabled:cursor-not-allowed"
                    />
                    <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => bump(1)}
                        disabled={disabled}
                        className={`${stepperBase} border-l`}
                        aria-label="Increase"
                    >
                        <FiPlus size={15} />
                    </button>
                </div>
            ) : (
                <input
                    type={type}
                    id={id}
                    value={value}
                    onChange={onChange}
                    className={fieldClass}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    ref={refProp}
                />
            )}
        </div>
    );
}
