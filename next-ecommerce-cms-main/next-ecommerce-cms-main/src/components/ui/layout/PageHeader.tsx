interface PageHeaderProps {
    title: string;
    subtitle?: string;
    actionLabel?: string;
    onAction?: () => void;
    actionIcon?: React.ReactNode;
    actionProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
    actionElement?: React.ReactNode;
    /**
     * "default": judul polos di atas background.
     * "bar": kartu bar putih rapi (rounded, ada margin).
     * "full": bar putih full-width nempel tepi, flat (seperti top app bar).
     */
    variant?: "default" | "bar" | "full";
    className?: string;
}

export default function PageHeader({
    title,
    subtitle,
    actionLabel,
    onAction,
    actionIcon,
    actionProps,
    actionElement,
    variant = "default",
    className = "",
}: PageHeaderProps) {
    const actionNode = actionElement
        ? actionElement
        : actionLabel && onAction && (
              <button
                  onClick={onAction}
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-base group bg-white hover:bg-blue-50 border border-blue-300 hover:border-blue-400 px-6 py-3 rounded-lg transition-all duration-200"
                  {...actionProps}
              >
                  <span className="text-blue-400 group-hover:text-blue-600 transition-colors">{actionIcon}</span>
                  <span>{actionLabel}</span>
              </button>
          );

    if (variant === "bar" || variant === "full") {
        // "full": full-bleed bar. Negative margins membatalkan padding induk
        // (halaman p-8 = 2rem + <main> p-4 = 1rem = 3rem) supaya nempel ke tepi,
        // dan px-12 menyamakan inset judul dengan konten di bawahnya.
        const wrapper =
            variant === "full"
                ? `-mx-12 -mt-12 bg-white px-12 py-7 shadow-[0_4px_16px_-8px_rgba(0,0,0,0.15)] ${className}`
                : `rounded-2xl border border-gray-100 bg-white px-6 py-5 shadow-sm ${className}`;

        return (
            <div className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${wrapper}`}>
                <div>
                    <h1 className="text-3xl font-bold text-gray-700">{title}</h1>
                    {subtitle && <p className="text-gray-600 text-sm mt-2">{subtitle}</p>}
                </div>
                {actionNode}
            </div>
        );
    }

    return (
        <div className={`flex justify-between items-center ${className}`}>
            <div>
                <h1 className="text-3xl font-bold text-gray-700">{title}</h1>
                {subtitle && (
                    <p className="text-gray-600 text-sm mt-2">{subtitle}</p>
                )}
            </div>
            {actionNode}
        </div>
    );
}
