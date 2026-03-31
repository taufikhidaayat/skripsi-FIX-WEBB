import React, { useState, ChangeEvent, ForwardedRef } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

type FormFieldProps = {
    label?: string;
    id: string;
    name?: string;
    value: string | number;
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    type?: "text" | "number" | "textarea" | "email" | "tel" | "password" | "date";
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    min?: number;
    rows?: number;
    refProp?: ForwardedRef<HTMLInputElement>;
    prefix?: string;
    prefixDisabled?: boolean;
    pattern?: string;
    className?: string;
};

export default function FormField({
    label,
    id,
    name,
    value,
    onChange,
    type = "text",
    placeholder = "",
    required = false,
    disabled = false,
    min,
    rows,
    refProp,
    prefix,
    prefixDisabled = true,
    pattern,
    className,
}: FormFieldProps) {
    const [showPassword, setShowPassword] = useState(false);

    if (type === "password") {
        return (
            <div>
                {label && (
                    <label htmlFor={id} className="block text-xs sm:text-sm font-bold text-gray-700 pl-1">
                        {label} {required && <span className="text-red-500">*</span>}
                    </label>
                )}
                <div className="relative mt-2">
                    <input
                        type={showPassword ? "text" : "password"}
                        id={id}
                        name={name ?? id}
                        value={value}
                        onChange={onChange}
                        className={`w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-emerald-300 text-gray-900 pr-12 ${className ?? ""}`}
                        placeholder={placeholder}
                        required={required}
                        disabled={disabled}
                        ref={refProp}
                        pattern={pattern}
                        min={min}
                    />
                    <button
                        type="button"
                        tabIndex={-1}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-emerald-600 text-lg"
                        onClick={() => setShowPassword((prev) => !prev)}
                    >
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            {label && (
                <label
                    htmlFor={id}
                    className="block text-xs sm:text-sm font-bold text-gray-700 pl-1"
                >
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            {type === "textarea" ? (
                <textarea
                    id={id}
                    name={name ?? id}
                    value={value}
                    onChange={onChange}
                    className="w-full mt-2 p-2 sm:p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-emerald-300 text-gray-900"
                    placeholder={placeholder}
                    rows={rows || 4}
                    required={required}
                    disabled={disabled}
                />
            ) : prefix ? (
                <div className="flex gap-2 mt-2 min-w-0">
                    <input
                        type="text"
                        value={prefix}
                        disabled={prefixDisabled}
                        className="max-w-[70px] w-full rounded-lg border border-gray-300 px-3 py-2 text-xs sm:text-sm text-gray-900 bg-gray-100 cursor-not-allowed opacity-80 focus:outline-none"
                    />
                    <input
                        type={type}
                        id={id}
                        name={name ?? id}
                        value={value}
                        onChange={onChange}
                        className={`flex-1 min-w-0 p-2 sm:p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-emerald-300 text-gray-900 ${className ?? ""}`}
                        placeholder={placeholder}
                        required={required}
                        disabled={disabled}
                        pattern={pattern}
                        min={min}
                        ref={refProp}
                        onWheel={type === "number" ? (e) => e.currentTarget.blur() : undefined}
                    />
                </div>
            ) : (
                <input
                    type={type}
                    id={id}
                    name={name ?? id}
                    value={value}
                    onChange={onChange}
                    className={`w-full mt-2 p-2 sm:p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-emerald-300 text-gray-900 ${className ?? ""}`}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    pattern={pattern}
                    min={min}
                    ref={refProp}
                    onWheel={type === "number" ? (e) => e.currentTarget.blur() : undefined}
                />
            )}
        </div>
    );
}