type SectionDividerProps = {
    label: string;
    className?: string;
};

export function SectionDivider({ label, className = "" }: SectionDividerProps) {
    return (
        <div className={`flex items-center gap-4 ${className}`}>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-gray-300" />
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                {label}
            </span>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-gray-300 to-gray-300" />
        </div>
    );
}
