import FormField from "@/components/ui/forms/FormField";
import FormSelect from "@/components/ui/forms/FormSelect";
import { SectionDivider } from "@/components/ui/layout/SectionDivider";
import { Gender } from "@/enum/gender";
import { FaSpinner } from "react-icons/fa";
import { useTranslations } from "next-intl";

type PersonalSectionProps = {
    userEmail?: string;
    formData: {
        name: string;
        phone: string;
        address: string;
        birthDate: string;
        gender: Gender;
    };
    handleChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    handleSubmit: (event: React.FormEvent) => void;
    isPendingUpdateUser?: boolean;
    isFormChanged?: boolean;
    children?: React.ReactNode;
};

export default function PersonalSection({
    userEmail,
    formData,
    handleChange,
    handleSubmit,
    isPendingUpdateUser = false,
    isFormChanged = false,
    children,
}: PersonalSectionProps) {
    const t = useTranslations("profile.form");
    const tBtn = useTranslations("profile.button");

    return (
        <div className="w-full bg-white rounded-2xl shadow-md px-8 py-10 space-y-8 border border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-8">
                <SectionDivider label={t("personal")} className="mt-[-16px]" />

                <div className="space-y-6">
                    <FormField
                        label={t("name")}
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t("namePlaceholder")}
                        required
                        disabled={isPendingUpdateUser}
                    />

                    <FormField
                        label={t("email")}
                        id="email"
                        type="email"
                        value={userEmail || ""}
                        onChange={handleChange}
                        className="placeholder:text-gray-400 cursor-not-allowed"
                        placeholder={t("emailPlaceholder")}
                        disabled
                    />

                    <FormField
                        label={t("phone")}
                        id="phone"
                        type="tel"
                        pattern="[0-9]{9,13}"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder={t("phonePlaceholder")}
                        required
                        prefix="+62"
                        disabled={isPendingUpdateUser}
                    />

                    <FormField
                        label={t("birthDate")}
                        id="birthDate"
                        type="date"
                        value={formData.birthDate}
                        onChange={handleChange}
                        disabled={isPendingUpdateUser}
                    />

                    <FormSelect
                        label={t("gender")}
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        options={Object.values(Gender).map((genderOption) => ({
                            value: genderOption,
                            label: t(`gender_${genderOption.toLowerCase()}`),
                        }))}
                        required
                        placeholder={t("genderPlaceholder")}
                        disabled={isPendingUpdateUser}
                    />
                </div>

                <div className="pt-6 flex justify-end">
                    <button
                        type="submit"
                        disabled={!isFormChanged || isPendingUpdateUser}
                        className={`px-6 py-2 rounded-lg font-semibold shadow transition duration-150 focus:ring-2 focus:outline-none ${isFormChanged && !isPendingUpdateUser
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500"
                            : "bg-gray-200 text-gray-400 cursor-not-allowed"
                            }`}
                    >
                        {isPendingUpdateUser ? (
                            <div className="flex items-center gap-2">
                                <FaSpinner className="animate-spin text-gray-500" />
                                <span>{tBtn("saving")}</span>
                            </div>
                        ) : (
                            tBtn("save")
                        )}
                    </button>
                </div>
            </form>

            {/* Address Section (rendered below the form, inside same card) */}
            {children}
        </div>
    );
}
