import Image from "next/image";
import { useTranslations } from "next-intl";

type AvatarSectionProps = {
    previewUrl?: string | null;
    isPendingUpdateAvatar?: boolean;
    handleUploadAvatar: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function AvatarSection({
    previewUrl,
    isPendingUpdateAvatar = false,
    handleUploadAvatar,
}: AvatarSectionProps) {
    const t = useTranslations("profile.avatar");

    return (
        <div className="md:w-1/4 w-full space-y-6">
            {/* Avatar Card */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex flex-col items-center shadow hover:shadow-lg transition-shadow duration-300 relative">
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-emerald-500 shadow-md">
                    <Image
                        src={previewUrl || "/images/default-profile.png"}
                        alt={t("alt")}
                        fill
                        sizes="(max-width: 1280px) 100vw, 1280px"
                        className="object-cover"
                        priority
                    />
                    {isPendingUpdateAvatar && (
                        <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10">
                            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-600"></div>
                        </div>
                    )}
                </div>

                {/* Upload File */}
                <label
                    className={`mt-4 cursor-pointer px-4 py-1 rounded text-sm transition ${isPendingUpdateAvatar
                        ? "bg-emerald-300 text-white cursor-not-allowed"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                        }`}
                >
                    {isPendingUpdateAvatar ? t("updating") : t("upload")}
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadAvatar}
                        disabled={isPendingUpdateAvatar}
                        className="hidden"
                    />
                </label>
            </div>
        </div>
    )
}