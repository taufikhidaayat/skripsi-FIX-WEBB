import React from "react";

type SwitchToggleProps<T extends string> = {
    value: T;
    options: { value: T; label: string }[];
    onChange: (val: T) => void;
    className?: string;
    disabled?: boolean;
    isMini?: boolean;
};

export default function SwitchToggle<T extends string>({
    value,
    options,
    onChange,
    className,
    disabled = false,
    isMini = false,
}: SwitchToggleProps<T>) {
    const activeIndex = options.findIndex((opt) => opt.value === value);
    const isOn = activeIndex === 1;

    if (isMini) {
        return (
            <button
                type="button"
                role="switch"
                aria-checked={isOn}
                disabled={disabled}
                onClick={() => {
                    if (!disabled) {
                        const nextIndex = isOn ? 0 : 1;
                        onChange(options[nextIndex].value);
                    }
                }}
                className={`
                    relative inline-flex h-[22px] w-[42px] shrink-0 cursor-pointer items-center rounded-full
                    transition-colors duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2
                    ${isOn ? "bg-emerald-500" : "bg-gray-300"}
                    ${disabled ? "opacity-50 cursor-not-allowed" : ""}
                    ${className || ""}
                `}
            >
                <span
                    className={`
                        pointer-events-none inline-block h-[18px] w-[18px] rounded-full bg-white shadow-md ring-0
                        transition-transform duration-300 ease-in-out
                        ${isOn ? "translate-x-[22px]" : "translate-x-[2px]"}
                    `}
                />
            </button>
        );
    }

    // Dua opsi → seluruh kontrol jadi satu toggle: klik di mana saja langsung berganti.
    if (options.length === 2) {
        return (
            <button
                type="button"
                role="switch"
                aria-checked={isOn}
                disabled={disabled}
                onClick={() => !disabled && onChange(options[isOn ? 0 : 1].value)}
                className={`relative flex rounded-full bg-gray-100 border border-gray-200 p-1 w-fit cursor-pointer ${className || ""} ${disabled ? "opacity-50 pointer-events-none" : ""}`}
                style={{ minWidth: `${options.length * 110}px` }}
            >
                <span
                    className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-blue-600 shadow-sm transition-all duration-300 ease-out"
                    style={{
                        width: `calc(50% - 4px)`,
                        left: `calc(${activeIndex} * 50% + 2px)`,
                    }}
                />
                {options.map((opt) => (
                    <span
                        key={opt.value}
                        className={`relative z-10 flex flex-1 items-center justify-center px-4 py-2 text-sm font-semibold text-center rounded-full transition-colors duration-300 ${
                            value === opt.value ? "text-white" : "text-gray-500"
                        }`}
                        style={{ minWidth: "100px" }}
                    >
                        {opt.label}
                    </span>
                ))}
            </button>
        );
    }

    return (
        <div
            className={`relative flex rounded-full bg-gray-100 border border-gray-200 p-1 w-fit ${className || ""} ${disabled ? "opacity-50 pointer-events-none" : ""}`}
            style={{ minWidth: `${options.length * 110}px` }}
        >
            <div
                className="absolute top-1 bottom-1 rounded-full bg-blue-600 shadow-sm transition-all duration-300 ease-out"
                style={{
                    width: `calc(100% / ${options.length} - 4px)`,
                    left: `calc(${activeIndex} * 100% / ${options.length} + 2px)`,
                }}
            />

            {options.map((opt) => (
                <button
                    key={opt.value}
                    className={`relative z-10 flex-1 px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-300 ${
                        value === opt.value ? "text-white" : "text-gray-500 hover:text-gray-700"
                    }`}
                    onClick={() => !disabled && onChange(opt.value)}
                    style={{ minWidth: "100px", border: "none", outline: "none" }}
                    disabled={disabled}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}
